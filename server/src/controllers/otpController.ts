import { Request, Response } from 'express';
import { OTPModel } from '../models/OTP';
import emailService from '../services/emailService';
import crypto from 'crypto';

// Generate a 6-digit OTP
function generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Alternative: More secure cryptographic OTP
function generateSecureOTP(length: number = 6): string {
    const digits = '0123456789';
    let otp = '';
    const randomBytes = crypto.randomBytes(length);

    for (let i = 0; i < length; i++) {
        otp += digits[randomBytes[i] % digits.length];
    }

    return otp;
}

export const sendOTP = async (req: Request, res: Response) => {
    try {
        const { email, purpose = 'login' } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email is required'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid email format'
            });
        }

        // Validate purpose
        const validPurposes = ['login', 'registration', 'password-reset', '2fa'];
        if (!validPurposes.includes(purpose)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid OTP purpose'
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        // Check for rate limiting (max 3 OTPs per email per 10 minutes)
        const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
        const recentOTPs = await OTPModel.countDocuments({
            email: normalizedEmail,
            purpose,
            createdAt: { $gte: tenMinutesAgo },
        });

        if (recentOTPs >= 3) {
            return res.status(429).json({
                success: false,
                error: 'Too many OTP requests. Please try again later.',
                retryAfter: 600, // 10 minutes in seconds
            });
        }

        // Invalidate any existing unverified OTPs for this email and purpose
        await OTPModel.updateMany(
            {
                email: normalizedEmail,
                purpose,
                verified: false
            },
            {
                verified: true // Mark as verified to prevent reuse
            }
        );

        // Generate new OTP
        const otp = generateSecureOTP(6);
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

        // Save OTP to database
        const otpDocument = await OTPModel.create({
            email: normalizedEmail,
            otp,
            purpose,
            expiresAt,
            attempts: 0,
            maxAttempts: 5,
            verified: false,
        });

        // Send OTP email — uses fallback so it NEVER fails hard.
        // If SMTP is misconfigured it logs to console and returns OTP in response (dev mode).
        const usedFallback = await emailService.sendOTPEmailWithFallback(normalizedEmail, otp, purpose);
        const isDevLike = emailService.isDevelopmentMode() || usedFallback;

        return res.status(200).json({
            success: true,
            message: isDevLike
                ? 'OTP generated (check server console or the code shown in UI)'
                : `OTP sent successfully to ${normalizedEmail}`,
            expiresIn: 300, // 5 minutes in seconds
            devMode: isDevLike,
            // Return OTP in response when in dev/fallback mode so it can be shown in the UI
            ...(isDevLike && { otp }),
        });

    } catch (error: any) {
        console.error('Send OTP error:', error);
        return res.status(500).json({
            success: false,
            error: 'Failed to send OTP',
            message: error.message,
        });
    }
};

export const verifyOTP = async (req: Request, res: Response) => {
    try {
        const { email, otp, purpose = 'login' } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                error: 'Email and OTP are required'
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        // Find the most recent unverified OTP for this email and purpose
        const otpDocument = await OTPModel.findOne({
            email: normalizedEmail,
            purpose,
            verified: false,
        }).sort({ createdAt: -1 });

        if (!otpDocument) {
            return res.status(400).json({
                success: false,
                error: 'OTP not found or already used'
            });
        }

        // Check if OTP is expired
        if (otpDocument.expiresAt < new Date()) {
            return res.status(400).json({
                success: false,
                error: 'OTP has expired. Please request a new one.'
            });
        }

        // Check if max attempts exceeded
        if (otpDocument.attempts >= otpDocument.maxAttempts) {
            return res.status(400).json({
                success: false,
                error: 'Maximum verification attempts exceeded. Please request a new OTP.'
            });
        }

        // Verify the OTP
        const isValid = otpDocument.verify(otp);
        await otpDocument.save();

        if (!isValid) {
            const attemptsLeft = otpDocument.maxAttempts - otpDocument.attempts;
            return res.status(400).json({
                success: false,
                error: 'Invalid OTP',
                attemptsLeft,
            });
        }

        // OTP verified successfully
        return res.status(200).json({
            success: true,
            message: 'OTP verified successfully',
        });

    } catch (error: any) {
        console.error('Verify OTP error:', error);
        return res.status(500).json({
            success: false,
            error: 'Failed to verify OTP',
            message: error.message,
        });
    }
};

export const resendOTP = async (req: Request, res: Response) => {
    // Resend is essentially the same as send
    return sendOTP(req, res);
};

export const cleanupExpiredOTPs = async (req: Request, res: Response) => {
    try {
        const result = await OTPModel.deleteMany({
            expiresAt: { $lt: new Date() },
        });

        return res.status(200).json({
            success: true,
            message: `Cleaned up ${result.deletedCount} expired OTPs`,
            deletedCount: result.deletedCount,
        });
    } catch (error: any) {
        console.error('Cleanup error:', error);
        return res.status(500).json({
            success: false,
            error: 'Failed to cleanup expired OTPs',
            message: error.message,
        });
    }
};
