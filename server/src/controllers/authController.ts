import { Request, Response } from 'express';
import crypto from 'crypto';
import { RegisteredUserModel } from '../models/RegisteredUser';

// Hash password with SHA-256 (matches frontend hashing logic)
function hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// POST /api/auth/register
// Called during signup — creates user record in DB (unverified until OTP confirmed)
export const registerUser = async (req: Request, res: Response) => {
    try {
        const { name, email, password, role = 'user' } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, error: 'Name, email and password are required' });
        }

        const normalizedEmail = email.toLowerCase().trim();

        // Check if already registered
        const existing = await RegisteredUserModel.findOne({ email: normalizedEmail });
        if (existing) {
            if (!existing.isVerified) {
                // Unverified user re-registering: update name + password
                // but NEVER downgrade the role (keep whatever role was assigned)
                existing.name = name;
                existing.passwordHash = hashPassword(password);
                // Only set role if they don't already have one assigned
                if (!existing.role) existing.role = 'user';
                await existing.save();
                return res.status(200).json({ success: true, message: 'Registration updated. Please verify your email.' });
            }
            // Already verified — treat as re-login (update password only, never change role)
            existing.name = name;
            existing.passwordHash = hashPassword(password);
            await existing.save();
            return res.status(200).json({
                success: true,
                message: 'Account updated. Please verify your email.',
                existingRole: existing.role  // tell frontend this user already has a role
            });
        }

        await RegisteredUserModel.create({
            name,
            email: normalizedEmail,
            passwordHash: hashPassword(password),
            role,
            isVerified: false,
        });

        return res.status(201).json({ success: true, message: 'User registered. Please verify your email with OTP.' });
    } catch (error: any) {
        console.error('Register error:', error);
        return res.status(500).json({ success: false, error: 'Registration failed', message: error.message });
    }
};

// POST /api/auth/verify-registration
// Called after OTP is verified — marks user as verified
export const verifyRegistration = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ success: false, error: 'Email is required' });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await RegisteredUserModel.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        user.isVerified = true;
        await user.save();

        return res.status(200).json({
            success: true,
            message: 'User verified successfully',
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error: any) {
        console.error('Verify registration error:', error);
        return res.status(500).json({ success: false, error: 'Verification failed', message: error.message });
    }
};

// POST /api/auth/login-verify
// Returns user info (role) from DB — used to decide redirect after OTP
export const loginVerify = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ success: false, error: 'Email is required' });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await RegisteredUserModel.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found in database' });
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
            },
        });
    } catch (error: any) {
        console.error('Login verify error:', error);
        return res.status(500).json({ success: false, error: 'Login verification failed', message: error.message });
    }
};

// GET /api/auth/users
// Returns list of all registered users (for Admin panel)
export const listRegisteredUsers = async (req: Request, res: Response) => {
    try {
        const users = await RegisteredUserModel.find({})
            .sort({ createdAt: -1 })
            .select('name email role isVerified createdAt');

        return res.status(200).json({
            success: true,
            users: users.map((u) => ({
                id: u._id.toString(),
                name: u.name,
                email: u.email,
                role: u.role,
                isVerified: u.isVerified,
                createdAt: u.createdAt,
            })),
        });
    } catch (error: any) {
        console.error('List users error:', error);
        return res.status(500).json({ success: false, error: 'Failed to fetch users', message: error.message });
    }
};

// PATCH /api/auth/users/:id/role
// Update a user's role (admin action)
export const updateUserRole = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!['admin', 'user'].includes(role)) {
            return res.status(400).json({ success: false, error: 'Role must be "admin" or "user"' });
        }

        const user = await RegisteredUserModel.findByIdAndUpdate(
            id,
            { role },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
            },
        });
    } catch (error: any) {
        console.error('Update role error:', error);
        return res.status(500).json({ success: false, error: 'Failed to update role', message: error.message });
    }
};
