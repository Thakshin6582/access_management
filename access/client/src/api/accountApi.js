import { http } from './http.js';

export const accountApi = {
  list: async target => (await http.get('/accounts/' + target)).data.users,
  create: async (target, account) => (await http.post('/accounts/' + target, account)).data.user,
  updateDetails: async (target, id, details) => (
    await http.patch('/accounts/' + target + '/' + encodeURIComponent(id), details)
  ).data.user,
};
