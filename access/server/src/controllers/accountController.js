import { createAccount, listAccounts, updateAccountDetails } from '../services/accountService.js';

export async function create(req, res) {
  const user = await createAccount(req.user, req.validated, req.accountTarget);
  res.status(201).json({ user });
}

export async function list(req, res) {
  const users = await listAccounts(req.user, req.accountTarget);
  res.json({ users });
}

export async function updateDetails(req, res) {
  const user = await updateAccountDetails(req.user, req.accountTarget, req.params.id, req.validated);
  res.json({ user });
}
