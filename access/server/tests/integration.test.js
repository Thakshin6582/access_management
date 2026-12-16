import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';

// Use a uniquely named test database, not the application database.
process.env.MONGO_URI = process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017';
process.env.JWT_SECRET = 'integration-test-secret-' + randomUUID();
const adminData = {
  name: 'Test Administrator',
  email: 'test.admin.role@gmail.com',
  password: 'TestAdminPassword@123',
};
process.env.COOKIE_SECURE = 'false';

test('complete role-based login and account creation flow', async t => {
  const { default: mongoose } = await import('mongoose');
  const { default: app } = await import('../src/app.js');
  const { User } = await import('../src/models/User.js');
  const dbName = 'role_test_' + randomUUID().replaceAll('-', '');
  await mongoose.connect(process.env.MONGO_URI, {
    dbName,
    serverSelectionTimeoutMS: 5000,
  });
  t.after(async () => {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) {
      await mongoose.connection.dropDatabase();
    }
    await mongoose.disconnect();
  });
  await User.init();
  assert.equal(await User.countDocuments({ role: 'admin' }), 0);

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const baseUrl = 'http://127.0.0.1:' + server.address().port + '/api';

  async function request(path, { method = 'GET', cookie, body, headers = {} } = {}) {
    const response = await fetch(baseUrl + path, {
      method,
      headers: {
        ...headers,
        ...(cookie ? { Cookie: cookie } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return {
      status: response.status,
      body: await response.json(),
      cookie: response.headers.get('set-cookie')?.split(';')[0],
      cookieHeader: response.headers.get('set-cookie'),
    };
  }

  const signIn = (email, password, role = 'admin') => request('/auth/' + role + '/login', {
    method: 'POST', body: { email, password },
  });

  const create = (cookie, body) => request('/accounts', { method: 'POST', cookie, body });

  assert.equal((await request('/accounts')).status, 401);
  assert.equal((await request('/auth/admin/signup-status')).body.available, true);
  assert.equal((await signIn(adminData.email, adminData.password)).status, 401);
  const signup = (body, role = 'admin') => request('/auth/' + role + '/signup', {
    method: 'POST',
    body: { confirmPassword: body.password, ...body },
  });
  const requirements = await request('/auth/password-requirements');
  assert.equal(requirements.status, 200);
  assert.equal(requirements.body.requirements.length, 4);
  assert.equal((await signup({ ...adminData, confirmPassword: 'Mismatch@123' })).status, 400);
  assert.equal((await request('/auth/admin/signup', { method: 'POST', body: adminData })).status, 400);
  assert.equal((await signup({ ...adminData, email: 'admin@yahoo.com' })).status, 400);
  assert.equal((await signup({ ...adminData, password: 'lowercase@123' })).status, 400);
  assert.equal((await signup({ ...adminData, role: 'student' })).status, 400);
  const signups = await Promise.all([signup(adminData), signup(adminData)]);
  assert.deepEqual(signups.map(result => result.status).sort(), [201, 409]);
  assert.equal(signups.find(result => result.status === 201).cookieHeader, null);
  assert.equal(await User.countDocuments({ role: 'admin' }), 1);
  assert.equal((await request('/auth/admin/signup-status')).body.available, false);
  assert.equal((await signup({ ...adminData, email: 'another.admin.demo@gmail.com' })).status, 409);
  assert.equal((await request('/auth/me')).status, 401);
  assert.equal((await request('/auth/employee/signup-status')).body.available, true);
  assert.equal((await request('/auth/student/signup-status')).body.available, true);
  assert.equal((await signup(adminData, 'invalid-role')).status, 400);
  assert.equal((await signIn(adminData.email, adminData.password, 'student')).status, 401);
  assert.equal((await signIn('invalid@yahoo.com', 'ValidPass@123')).status, 400);
  assert.equal((await signIn(adminData.email, 'lowercase@123')).status, 400);
  assert.equal((await signIn(adminData.email, 'WrongPassword@123')).status, 401);
  assert.equal((await request('/auth/admin/login', {
    method: 'POST',
    headers: { Origin: 'https://untrusted.example' },
    body: { email: adminData.email, password: adminData.password },
  })).status, 403);

  const admin = await signIn(adminData.email, adminData.password);
  assert.equal(admin.status, 200);
  assert.equal(admin.body.user.role, 'admin');
  assert.match(admin.cookieHeader, /HttpOnly/i);
  assert.match(admin.cookieHeader, /SameSite=Strict/i);
  assert.ok(!('passwordHash' in admin.body.user));
  assert.equal((await request('/auth/me', { cookie: admin.cookie })).body.user.role, 'admin');

  const employeeData = {
    name: 'Example Employee', email: 'employee.role.demo@gmail.com', password: 'EmployeePassword@123',
    details: { employeeId: 'EMP-001', phone: '9876543210', department: 'IT', designation: 'Developer' },
  };
  assert.equal((await create(admin.cookie, { ...employeeData, role: 'admin' })).status, 400);
  assert.equal((await create(admin.cookie, { ...employeeData, email: 'employee@yahoo.com' })).status, 400);
  for (const password of ['Abc@1', 'employee@123', 'NoSpecial123']) {
    assert.equal((await create(admin.cookie, { ...employeeData, password })).status, 400);
  }
  const employee = await create(admin.cookie, employeeData);
  assert.equal(employee.status, 201);
  assert.equal(employee.body.user.role, 'employee');
  assert.equal(employee.body.user.details.employeeId, 'EMP-001');
  assert.equal((await User.findOne({ email: employeeData.email })).details.department, 'IT');
  const updatedEmployee = await request('/accounts/employee/' + employee.body.user.id, {
    method: 'PATCH', cookie: admin.cookie,
    body: { name: 'Updated Employee', details: { employeeId: 'EMP-001', designation: 'Senior Developer' } },
  });
  assert.equal(updatedEmployee.status, 200);
  assert.equal(updatedEmployee.body.user.details.designation, 'Senior Developer');
  assert.equal(updatedEmployee.body.user.email, employeeData.email);
  assert.equal((await request('/accounts/employee/' + employee.body.user.id, {
    method: 'PATCH', cookie: admin.cookie,
    body: { name: 'Updated Employee', details: {}, role: 'admin' },
  })).status, 400);
  assert.equal((await create(admin.cookie, employeeData)).status, 409);
  const second = { name: 'Second Employee', email: 'second.role.demo@gmail.com', password: 'EmployeePassword@456' };
  assert.equal((await create(admin.cookie, second)).status, 201);
  assert.equal((await request('/accounts', { cookie: admin.cookie })).body.users.length, 2);

  const selfEmployee = { name: 'Self Employee', email: 'self.employee@gmail.com', password: 'SelfEmployee@123' };
  const selfStudent = { name: 'Self Student', email: 'self.student@gmail.com', password: 'SelfStudent@123' };
  assert.equal((await signup({ ...selfEmployee, role: 'admin' }, 'employee')).status, 400);
  const employeeRegistered = await signup(selfEmployee, 'employee');
  assert.equal(employeeRegistered.status, 201);
  assert.equal(employeeRegistered.cookieHeader, null);
  const studentRegistered = await signup(selfStudent, 'student');
  assert.equal(studentRegistered.status, 201);
  assert.equal(studentRegistered.cookieHeader, null);
  assert.equal((await signup(selfEmployee, 'student')).status, 409);
  assert.equal((await signIn(selfEmployee.email, selfEmployee.password, 'admin')).status, 401);
  const selfEmployeeLogin = await signIn(selfEmployee.email, selfEmployee.password, 'employee');
  assert.equal(selfEmployeeLogin.body.user.role, 'employee');
  const selfStudentLogin = await signIn(selfStudent.email, selfStudent.password, 'student');
  assert.equal(selfStudentLogin.body.user.role, 'student');
  assert.equal((await request('/accounts', { cookie: selfStudentLogin.cookie })).status, 403);
  assert.equal((await request('/accounts', { cookie: admin.cookie })).body.users.length, 3);
  assert.equal((await User.findOne({ email: selfStudent.email })).createdBy, null);

  const employeeLogin = await signIn(employeeData.email, employeeData.password, 'employee');
  const secondLogin = await signIn(second.email, second.password, 'employee');
  assert.equal(employeeLogin.body.user.role, 'employee');
  const studentData = {
    name: 'Example Student', email: 'student.role.demo@gmail.com', password: 'StudentPassword@123',
    details: { studentId: 'STU-001', phone: '9876543210', department: 'Computer Science', course: 'B.Tech', year: 'Year 1' },
  };
  assert.equal((await create(employeeLogin.cookie, { ...studentData, role: 'employee' })).status, 400);
  assert.equal((await create(employeeLogin.cookie, { ...studentData, email: 'student@gmail.com.evil' })).status, 400);
  assert.equal((await create(employeeLogin.cookie, { ...studentData, password: 'Invalid123' })).status, 400);
  const student = await create(employeeLogin.cookie, studentData);
  assert.equal(student.status, 201);
  assert.equal(student.body.user.role, 'student');
  assert.equal(student.body.user.details.studentId, 'STU-001');
  assert.equal((await request('/accounts/employee', { cookie: employeeLogin.cookie })).status, 403);
  const editedStudent = await request('/accounts/student/' + student.body.user.id, {
    method: 'PATCH', cookie: employeeLogin.cookie,
    body: { name: 'Updated Student', details: { studentId: 'STU-001', course: 'B.Tech', year: 'Year 2' } },
  });
  assert.equal(editedStudent.status, 200);
  assert.equal(editedStudent.body.user.details.year, 'Year 2');
  assert.equal((await request('/accounts/student/' + student.body.user.id, {
    method: 'PATCH', cookie: secondLogin.cookie,
    body: { name: 'Forbidden edit', details: {} },
  })).status, 404);
  const directStudent = await request('/accounts/student', {
    method: 'POST', cookie: admin.cookie,
    body: { name: 'Admin Student', email: 'admin.created.student@gmail.com', password: 'Student@123', details: { studentId: 'STU-002' } },
  });
  assert.equal(directStudent.status, 201);
  assert.equal(directStudent.body.user.role, 'student');
  assert.equal((await request('/accounts/student', { cookie: admin.cookie })).body.users.length, 3);
  assert.equal((await request('/accounts/student', { cookie: employeeLogin.cookie })).body.users.length, 1);
  const adminEdited = await request('/accounts/student/' + student.body.user.id, {
    method: 'PATCH', cookie: admin.cookie,
    body: { name: 'Admin Updated Student', details: { studentId: 'STU-001', course: 'B.Tech', year: 'Year 3' } },
  });
  assert.equal(adminEdited.status, 200);
  assert.equal((await User.findById(student.body.user.id)).details.year, 'Year 3');
  assert.equal((await request('/accounts/student/' + directStudent.body.user.id, {
    method: 'PATCH', cookie: employeeLogin.cookie,
    body: { name: 'Unauthorized', details: {} },
  })).status, 404);

  assert.equal((await request('/accounts', { cookie: employeeLogin.cookie })).body.users.length, 1);
  assert.equal((await request('/accounts', { cookie: secondLogin.cookie })).body.users.length, 0);

  const studentLogin = await signIn(studentData.email, studentData.password, 'student');
  assert.equal(studentLogin.body.user.role, 'student');
  assert.equal(studentLogin.body.user.details.year, 'Year 3');
  assert.equal((await request('/accounts/student/' + student.body.user.id, {
    method: 'PATCH', cookie: studentLogin.cookie,
    body: { name: 'Forbidden', details: {} },
  })).status, 403);
  assert.equal((await request('/accounts', { cookie: studentLogin.cookie })).status, 403);
  assert.equal((await create(studentLogin.cookie, {
    name: 'Unauthorized', email: 'forbidden.role.demo@gmail.com', password: 'ForbiddenPassword@123',
  })).status, 403);
  const stored = await User.findOne({ email: studentData.email }).select('+passwordHash');
  assert.notEqual(stored.passwordHash, studentData.password);
  assert.equal((await request('/auth/me', { cookie: 'role_session=invalid' })).status, 401);

  const logout = await request('/auth/logout', { method: 'POST', cookie: studentLogin.cookie });
  assert.equal(logout.status, 200);
  assert.match(logout.cookieHeader, /Expires=/i);
  assert.equal((await request('/auth/me')).status, 401);
});
