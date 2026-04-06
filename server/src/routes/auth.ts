import { Router } from 'express';
import {
    registerUser,
    verifyRegistration,
    loginVerify,
    listRegisteredUsers,
    updateUserRole,
} from '../controllers/authController';

const router = Router();

// POST /api/auth/register - Register a new user
router.post('/register', registerUser);

// POST /api/auth/verify-registration - Mark user as verified after OTP check
router.post('/verify-registration', verifyRegistration);

// POST /api/auth/login-verify - Get user info (role) for post-login routing
router.post('/login-verify', loginVerify);

// GET /api/auth/users - List all registered users (admin only)
router.get('/users', listRegisteredUsers);

// PATCH /api/auth/users/:id/role - Update a user's role
router.patch('/users/:id/role', updateUserRole);

export default router;
