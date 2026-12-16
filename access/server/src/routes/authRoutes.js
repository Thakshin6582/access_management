import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, logout, me, signup, signupStatus, passwordRequirements } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, signupSchema } from '../validators/authValidators.js';
import { isRole } from '../utils/roles.js';

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: 'Too many login attempts. Please try again later.' },
});

const signupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many signup attempts. Please try again later.' },
});

function validateRole(req, res, next) {
  if (!isRole(req.params.role)) {
    return res.status(400).json({ message: 'Select a valid role.' });
  }
  next();
}

router.get('/:role/signup-status', validateRole, signupStatus);
router.get('/password-requirements', passwordRequirements);
router.post('/:role/signup', signupLimiter, validateRole, validate(signupSchema), signup);
router.post('/:role/login', loginLimiter, validateRole, validate(loginSchema), login);
router.get('/me', requireAuth, me);
router.post('/logout', logout);

export default router;
