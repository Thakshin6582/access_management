# Access — MERN Role-Based Access Control

Access is a local learning project using React (Vite), Node.js, Express, MongoDB and Mongoose. The home page has three role options; each role has separate login and signup pages.

## Run on Windows (PowerShell)

1. Extract the ZIP and open the **access** folder in VS Code.
2. Install a supported Node.js LTS version (20.19+ or 22.12+) and make sure MongoDB Community Server is running. MongoDB Compass is optional for inspecting records.
3. Check server/.env. The default settings include:

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/role_signup_db
   ```

   A development JWT secret is included. Keep the remaining .env settings. Replace the development secret before deploying elsewhere. If you use Atlas, substitute your valid MongoDB connection URI.

4. In the terminal at the access folder:

   ```powershell
   npm install
   npm run dev
   ```

   Both the frontend and backend run together. If PowerShell blocks npm.ps1, use npm.cmd install and npm.cmd run dev instead.

5. Open http://localhost:5173. Choose Admin, Employee or Student, and then select the Login or Sign Up tab.

## Pages and roles

| Role | Login page | Signup page | Dashboard |
| --- | --- | --- | --- |
| Admin | /admin/login | /admin/signup | /admin |
| Employee | /employee/login | /employee/signup | /employee |
| Student | /student/login | /student/signup | /student |

Registration creates an account but does not log in automatically. After signup, the selected role's login page opens and the user must sign in. The selected role must match the database role. All signups collect full name, Gmail address, password and confirm password.

- **Admin**: Register the first admin or log in with an existing admin account. The Admin dashboard has Employee Details and Student Details tabs. Admin can create, view, search, and edit every employee and student profile, including accounts from self-registration and student accounts created by employees.
- **Employee**: Self-register, or log in to an employee account created by the admin. The Employee dashboard allows creating, viewing, searching and editing student profiles. An employee sees only students that employee created.
- **Student**: Self-register, or log in to a student account created by an employee. The dashboard welcomes the student and displays their own saved profile; no directory or account-creation access.

One admin per database is retained from the earlier version. Admin signup is closed once the first administrator registers. The employee and student signup tabs remain available. If an existing admin is registered, use the Admin Login page. If you want a new first admin in a separate practice database, stop the server, change the database name in MONGO_URI (for example, access_practice_db), restart, and register. Existing databases and accounts are not deleted.

Employee/student self-registration is intentionally open for this local demo. Self-registered accounts have createdBy=null. An independently registered student is not automatically assigned to any employee; employee lists remain scoped to students they created. In a real organization, open employee signup should be replaced by invitation or approval before exposure to the public. Complete first-admin enrollment locally before exposing the app.

## Employee and student details

Admin can switch between **Employee Details** and **Student Details**. Employee sees the **Student Details** directory. Add an account and profile from the form, or click Edit on a registered record to complete its details. Editing updates the profile and full name; it does not change login credentials, role, or account creator.

| Directory | Fields |
| --- | --- |
| Employee | Name, Gmail address, employee ID, phone number, department, designation |
| Student | Name, Gmail address, student / registration ID, phone number, department, course, year / semester |

The additional profile fields are optional so existing and self-registered accounts continue working. The original users collection now has an optional nested details object. New and edited values are persisted by the API in MongoDB. Student details created by an employee appear in both that employee's directory and the Admin Student Details directory; admin edits to the same record are visible when the employee refreshes. Students can see their own saved details after login or refresh. An admin-created or self-registered student is visible to the admin but not automatically assigned to any employee.

## Credential validation

- Valid Gmail format ending in @gmail.com; uniqueness enforced across all roles.
- Minimum 8 password characters.
- First character must be an uppercase A–Z letter.
- At least one special character such as @, # or !.
- Maximum 72 UTF-8 bytes due to bcrypt's input limit.
- Matching password and confirmation on all self-signups.

Actual password validation and confirmation matching are performed on the server at submission. React displays the password requirements fetched from the API and provides the show/hide input, but does not validate password rules. The confirm password field is removed after validation and never saved. Gmail syntax is checked; mailbox ownership is not verified with OTP.

## Folder structure

```text
access/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── PasswordInput.jsx
│   │   │   └── PasswordRequirements.jsx
│   │   ├── context/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   │   ├── DashboardLayout.jsx
│   │   │   └── RoleAuthLayout.jsx
│   │   ├── pages/
│   │   │   ├── RoleSelection.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Admin.jsx
│   │   │   ├── Employee.jsx
│   │   │   └── Student.jsx
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── adminSignupService.js
│   │   │   ├── roleSignupService.js
│   │   │   └── accountService.js
│   │   ├── utils/
│   │   ├── validators/
│   │   │   ├── passwordRules.js
│   │   │   ├── passwordValidator.js
│   │   │   └── authValidators.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env
│   ├── .env.example
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

## API endpoints

The client sends /api requests through Vite's local proxy. The role path parameter must be admin, employee or student.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/health | API health check |
| GET | /api/auth/:role/signup-status | Signup availability for selected role |
| GET | /api/auth/password-requirements | Descriptions of backend password rules |
| POST | /api/auth/:role/signup | Register selected role, without logging in |
| POST | /api/auth/:role/login | Authenticate and verify selected role |
| GET | /api/auth/me | Authenticated account |
| POST | /api/auth/logout | Clear session cookie |
| GET | /api/accounts/:target | List target directory (employee or student) within your permissions |
| POST | /api/accounts/:target | Create account plus details in the target directory |
| PATCH | /api/accounts/:target/:id | Update the name and details of an accessible account |
| GET / POST | /api/accounts | Legacy default: admin -> employee, employee -> student |

Example self-signup request to POST /api/auth/employee/signup:
```json
{
  "name": "Example Employee",
  "email": "example.employee@gmail.com",
  "password": "Employee@2026",
  "confirmPassword": "Employee@2026"
}
```

Example login request to POST /api/auth/employee/login:
```json
{
  "email": "example.employee@gmail.com",
  "password": "Employee@2026"
}
```

Dashboard creation requests take name, email, password and an optional details object. For example, an admin can POST /api/accounts/employee with details: { employeeId: "EMP-001", phone: "9876543210", department: "IT", designation: "Developer" }. Students use studentId, phone, department, course and year. PATCH takes name and details only. Do not send role, createdBy or passwordHash in bodies. The server authorizes the target and scopes employee reads and updates to students they created.

## MongoDB and security

Connect MongoDB Compass to mongodb://127.0.0.1:27017, then open role_signup_db > users. Documents include _id, name, email, passwordHash, role, createdBy, details, createdAt and updatedAt. Passwords are bcrypt-hashed and not returned in account API responses. The database connection URI remains unchanged from the previous version to preserve accounts.

JWT sessions use HttpOnly, SameSite=Strict cookies with eight-hour expiry. The backend checks the current user and stored role from MongoDB on protected requests. React Router also protects dashboards. Input validation, rate limiting, cross-origin write checks and security headers are included. Logout clears the cookie; stateless copied tokens can remain valid until expiry. For actual deployment, add stronger enrollment controls, session revocation, audit logging, recovery and HTTPS, and set COOKIE_SECURE=true.

## Separate terminals and testing

After npm install:

- Terminal 1: npm run dev:server
- Terminal 2: npm run dev:client
- npm test — dependency-free unit tests for role policies, directory access scopes, signup logic, route selection and credentials.
- npm run test:integration — live API tests; requires installed dependencies and running MongoDB. Creates and drops only a uniquely named temporary test database. Optionally set MONGO_TEST_URI for dedicated test infrastructure.

To build and serve locally with Express: npm run build, then npm start. Open http://localhost:5000.

## Troubleshooting

- **Connection failed:** verify MongoDB Server is running and the MONGO_URI is correct. Check http://localhost:5000/api/health.
- **No role selection:** use http://localhost:5173/ and ensure the terminal is running the newest access folder, not a prior project.
- **Admin signup is closed:** that database already has an admin. Log in with the existing credentials or select a fresh practice DB; do not delete data to reopen signup.
- **Invalid login:** use the matching role's login page, correct Gmail and case-sensitive password. Signup does not automatically sign in.
- **Duplicate email:** choose a unique account email across all roles.
- **Port in use:** stop previous project terminals first. The default ports are 5173 (frontend) and 5000 (backend).
