import mongoose, { Schema, Document } from "mongoose";
import { ApplicationStatus } from "@subhive/shared-types";

export interface IApplicationDocument extends Document {
    postingId: mongoose.Types.ObjectId;
    educatorId: mongoose.Types.ObjectId;
    institutionId: mongoose.Types.ObjectId;
    status: ApplicationStatus;
    message?: string;
    createdAt: Date;
    updatedAt: Date;
}

const applicationSchema = new Schema<IApplicationDocument>(
    {
        postingId: {
            type: Schema.Types.ObjectId,
            ref: "Posting",
            required: true,
        },
        educatorId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        institutionId: {
            type: Schema.Types.ObjectId,
            ref: "Institution",
            required: true,
        },
        status: {
            type: String,
            enum: Object.values(ApplicationStatus),
            default: ApplicationStatus.PENDING,
        },
        message: {
            type: String,
            trim: true,
            maxlength: 500,
        },
    },
    { timestamps: true }
);

applicationSchema.index({ postingId: 1 });
applicationSchema.index({ educatorId: 1 });
applicationSchema.index({ institutionId: 1 });
applicationSchema.index({ postingId: 1, educatorId: 1 }, { unique: true });

export const Application = mongoose.model<IApplicationDocument>(
    "Application",
    applicationSchema
);