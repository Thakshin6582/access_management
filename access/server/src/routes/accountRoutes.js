import { Router } from 'express';
import { create, list, updateDetails } from '../controllers/accountController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { dashboardCreateSchema, dashboardUpdateSchema } from '../validators/accountValidators.js';
import { accountScope } from '../utils/accountPermissions.js';
import { ROLES } from '../utils/roles.js';

const router = Router();
router.use(requireAuth, requireRole(ROLES.ADMIN, ROLES.EMPLOYEE));

// Resolve the requested directory before validating or accessing documents.
function resolveTarget(req, res, next) {
  req.accountTarget = accountScope(req.user, req.params.target).role;
  next();
}

const validateCreate = (req, res, next) => validate(dashboardCreateSchema(req.accountTarget))(req, res, next);
const validateUpdate = (req, res, next) => validate(dashboardUpdateSchema(req.accountTarget))(req, res, next);

// Keep the old default endpoints working: admin -> employee, employee -> student.
router.get('/', resolveTarget, list);
router.post('/', resolveTarget, validateCreate, create);

router.get('/:target', resolveTarget, list);
router.post('/:target', resolveTarget, validateCreate, create);
router.patch('/:target/:id', resolveTarget, validateUpdate, updateDetails);

export default router;
