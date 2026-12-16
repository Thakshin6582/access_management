const sharedFields = [
  { key: 'phone', label: 'Phone number', type: 'tel', maxLength: 20, placeholder: 'Phone number' },
  { key: 'department', label: 'Department', maxLength: 80, placeholder: 'Department' },
];

export const detailFields = {
  employee: [
    { key: 'employeeId', label: 'Employee ID', maxLength: 40, placeholder: 'EMP-001' },
    ...sharedFields,
    { key: 'designation', label: 'Designation', maxLength: 80, placeholder: 'Job title' },
  ],
  student: [
    { key: 'studentId', label: 'Student / registration ID', maxLength: 40, placeholder: 'STU-001' },
    ...sharedFields,
    { key: 'course', label: 'Course', maxLength: 80, placeholder: 'Course name' },
    { key: 'year', label: 'Year / semester', maxLength: 30, placeholder: 'Year or semester' },
  ],
};

export function initialDetails(target, details = {}) {
  return Object.fromEntries(detailFields[target].map(field => [
    field.key, details?.[field.key] || '',
  ]));
}
