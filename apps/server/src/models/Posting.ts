import mongoose, { Schema, Document } from "mongoose";
import { PostingStatus } from "@subhive/shared-types";

export interface IPostingDocument extends Document {
    institutionId: mongoose.Types.ObjectId;
    institutionName: string;
    subject: string;
    level: string;
    startDate: Date;
    endDate: Date;
    isSingleDay: boolean;
    paid: boolean;
    amount?: number;
    urgency: boolean;
    status: PostingStatus;
    description?: string;
    location?: string;
    image?: string;
    createdAt: Date;
    updatedAt: Date;
}

const postingSchema = new Schema<IPostingDocument>(
    {
        institutionId: {
            type: Schema.Types.ObjectId,
            ref: "Institution",
            required: true,
        },
        institutionName: {
            type: String,
            required: true,
        },
        subject: {
            type: String,
            required: [true, "Subject is required"],
            trim: true,
        },
        level: {
            type: String,
            required: [true, "Grade/Level is required"],
            trim: true,
        },
        startDate: {
            type: Date,
            required: [true, "Start date is required"],
        },
        endDate: {
            type: Date,
            required: [true, "End date is required"],
        },
        isSingleDay: {
            type: Boolean,
            default: false,
        },
        paid: {
            type: Boolean,
            default: false,
        },
        amount: {
            type: Number,
            min: 0,
        },
        urgency: {
            type: Boolean,
            default: false,
        },
        status: {
            type: String,
            enum: Object.values(PostingStatus),
            default: PostingStatus.OPEN,
        },
        description: {
            type: String,
            trim: true,
        },
        location: {
            type: String,
            trim: true,
        },
        image: {
            type: String,
        },
    },
    { timestamps: true }
);

postingSchema.index({ institutionId: 1 });
postingSchema.index({ subject: 1 });
postingSchema.index({ status: 1, startDate: 1 });

export const Posting = mongoose.model<IPostingDocument>(
    "Posting",
    postingSchema
);