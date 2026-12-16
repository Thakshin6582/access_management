import { http } from './http.js';

export const authApi = {
  passwordRequirements: async () => (await http.get('/auth/password-requirements')).data.requirements,
  signupStatus: async role => (await http.get('/auth/' + role + '/signup-status')).data.available,
  signup: async (role, credentials) => (await http.post('/auth/' + role + '/signup', credentials)).data,
  login: async (role, credentials) => (await http.post('/auth/' + role + '/login', credentials)).data.user,
  me: async () => (await http.get('/auth/me')).data.user,
  logout: async () => (await http.post('/auth/logout')).data,
};
