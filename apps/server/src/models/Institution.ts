import mongoose, { Schema, Document } from "mongoose";
import { InstitutionType } from "@subhive/shared-types";

export interface IInstitutionDocument extends Document {
    userId: mongoose.Types.ObjectId;
    institutionName: string;
    type: InstitutionType;
    regNumber: string;
    address: {
        line1: string;
        line2?: string;
        city: string;
        state: string;
        pincode: string;
    };
    geo?: {
        lat: number;
        lng: number;
    };
    verifiedBadges: string[];
    createdAt: Date;
    updatedAt: Date;
}

const institutionSchema = new Schema<IInstitutionDocument>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },
        institutionName: {
            type: String,
            required: [true, "Institution name is required"],
            trim: true,
        },
        type: {
            type: String,
            enum: Object.values(InstitutionType),
            required: true,
        },
        regNumber: {
            type: String,
            required: [true, "Registration number is required"],
            trim: true,
        },
        address: {
            line1: { type: String, required: true },
            line2: { type: String },
            city: { type: String, required: true },
            state: { type: String, required: true },
            pincode: { type: String, required: true },
        },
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

institutionSchema.index({ userId: 1 });

export const Institution = mongoose.model<IInstitutionDocument>(
    "Institution",
    institutionSchema
);