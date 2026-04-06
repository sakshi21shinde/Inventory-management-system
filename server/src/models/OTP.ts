import mongoose, { Document, Model, Schema } from 'mongoose';

export interface OTPDocument extends Document {
    email: string;
    otp: string;
    purpose: 'login' | 'registration' | 'password-reset' | '2fa';
    attempts: number;
    maxAttempts: number;
    expiresAt: Date;
    verified: boolean;
    createdAt: Date;
    updatedAt: Date;
    isValid(): boolean;
    verify(inputOtp: string): boolean;
}

const otpSchema = new Schema<OTPDocument>(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            index: true,
        },
        otp: {
            type: String,
            required: true,
        },
        purpose: {
            type: String,
            enum: ['login', 'registration', 'password-reset', '2fa'],
            default: 'login',
            required: true,
        },
        attempts: {
            type: Number,
            default: 0,
        },
        maxAttempts: {
            type: Number,
            default: 5,
        },
        expiresAt: {
            type: Date,
            required: true,
            index: true,
        },
        verified: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

// Compound index for efficient queries
otpSchema.index({ email: 1, purpose: 1, verified: 1 });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired documents

// Method to check if OTP is valid
otpSchema.methods.isValid = function (): boolean {
    return !this.verified && this.expiresAt > new Date() && this.attempts < this.maxAttempts;
};

// Method to verify OTP
otpSchema.methods.verify = function (inputOtp: string): boolean {
    this.attempts += 1;

    if (!this.isValid()) {
        return false;
    }

    if (this.otp === inputOtp.trim()) {
        this.verified = true;
        return true;
    }

    return false;
};

export const OTPModel: Model<OTPDocument> =
    mongoose.models.OTP || mongoose.model<OTPDocument>('OTP', otpSchema);
