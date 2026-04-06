import mongoose, { Document, Model, Schema } from 'mongoose';
import crypto from 'crypto';

export type UserRole = 'admin' | 'user';

export interface RegisteredUserDocument extends Document {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
    verifyPassword(password: string): boolean;
}

const registeredUserSchema = new Schema<RegisteredUserDocument>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true,
        },
        passwordHash: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ['admin', 'user'],
            default: 'user',
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

// Method to verify password using SHA-256 (same as frontend)
registeredUserSchema.methods.verifyPassword = function (password: string): boolean {
    const hash = crypto.createHash('sha256').update(password).digest('hex');
    return hash === this.passwordHash;
};

export const RegisteredUserModel: Model<RegisteredUserDocument> =
    mongoose.models.RegisteredUser ||
    mongoose.model<RegisteredUserDocument>('RegisteredUser', registeredUserSchema);
