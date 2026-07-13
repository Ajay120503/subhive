import mongoose, { Schema, Document } from "mongoose";
import {
    UserRole,
    VerificationStatus,
    VerificationDocument,
} from "@subhive/shared-types";

export interface IUserDocument extends Document {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    verificationStatus: VerificationStatus;
    documents: VerificationDocument[];
    profilePhoto?: string;
    phone?: string;
    rating: number;
    totalReviews: number;
    refreshToken?: string;
    createdAt: Date;
    updatedAt: Date;
}

const verificationDocSchema = new Schema<VerificationDocument>(
    {
        docType: { type: String, required: true },
        docUrl: { type: String, required: true },
        publicId: { type: String, required: true },
        uploadedAt: { type: String, default: () => new Date().toISOString() },
    },
    { _id: false }
);

const userSchema = new Schema<IUserDocument>(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: 2,
            maxlength: 100,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
        },
        passwordHash: {
            type: String,
            required: [true, "Password is required"],
        },
        role: {
            type: String,
            enum: Object.values(UserRole),
            required: true,
        },
        verificationStatus: {
            type: String,
            enum: Object.values(VerificationStatus),
            default: VerificationStatus.PENDING,
        },
        documents: {
            type: [verificationDocSchema],
            default: [],
        },
        profilePhoto: { type: String },
        phone: { type: String },
        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
        totalReviews: {
            type: Number,
            default: 0,
        },
        refreshToken: { type: String },
    },
    {
        timestamps: true,
    }
);

userSchema.index({ email: 1 });
userSchema.index({ role: 1, verificationStatus: 1 });

export const User = mongoose.model<IUserDocument>("User", userSchema);