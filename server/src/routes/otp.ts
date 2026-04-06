import { Router } from 'express';
import { sendOTP, verifyOTP, resendOTP, cleanupExpiredOTPs } from '../controllers/otpController';

const router = Router();

// POST /api/otp/send - Send OTP to email
router.post('/send', sendOTP);

// POST /api/otp/verify - Verify OTP
router.post('/verify', verifyOTP);

// POST /api/otp/resend - Resend OTP
router.post('/resend', resendOTP);

// DELETE /api/otp/cleanup - Cleanup expired OTPs (can be called by a cron job)
router.delete('/cleanup', cleanupExpiredOTPs);

export default router;
