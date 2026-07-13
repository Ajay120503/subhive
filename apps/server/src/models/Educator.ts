import mongoose, { Schema, Document } from "mongoose";
import { AvailabilityState } from "@subhive/shared-types";

export interface IEducatorDocument extends Document {
    userId: mongoose.Types.ObjectId;
    subjects: string[];
    qualifications: {
        degree: string;
        institution: string;
        year: number;
        docUrl?: string;
    }[];
    experienceYears: number;
    experienceLetters: {
        docType: string;
        docUrl: string;
        publicId: string;
        uploadedAt: string;
    }[];
    availability: {
        date: string;
        state: AvailabilityState;
    }[];
    geo?: {
        lat: number;
        lng: number;
    };
    verifiedBadges: string[];
    createdAt: Date;
    updatedAt: Date;
}

const educatorSchema = new Schema<IEducatorDocument>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },
        subjects: {
            type: [String],
            default: [],
        },
        qualifications: [
            {
                degree: { type: String, required: true },
                institution: { type: String, required: true },
                year: { type: Number, required: true },
                docUrl: { type: String },
            },
        ],
        experienceYears: {
            type: Number,
            default: 0,
            min: 0,
        },
        experienceLetters: [
            {
                docType: { type: String },
                docUrl: { type: String },
                publicId: { type: String },
                uploadedAt: { type: String },
            },
        ],
        availability: [
            {
                date: { type: String, required: true },
                state: {
                    type: String,
                    enum: Object.values(AvailabilityState),
                    default: AvailabilityState.FREE,
                },
            },
        ],
        geo: {
            lat: { type: Number },
            lng: { type: Number },
        },
        verifiedBadges: {
            type: [String],
            default: [],
        },
    },
    { timestamps: true }
);

educatorSchema.index({ userId: 1 });
educatorSchema.index({ subjects: 1 });

export const Educator = mongoose.model<IEducatorDocument>(
    "Educator",
    educatorSchema
);