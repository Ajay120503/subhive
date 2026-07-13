import mongoose, { Schema, Document } from "mongoose";

export interface INotificationDocument extends Document {
    userId: mongoose.Types.ObjectId;
    type: "application_submitted" | "application_status" | "verification_update" | "posting_filled" | "message";
    title: string;
    message: string;
    link?: string;
    read: boolean;
    createdAt: Date;
}

const notificationSchema = new Schema<INotificationDocument>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
        type: { type: String, required: true },
        title: { type: String, required: true },
        message: { type: String, required: true },
        link: { type: String },
        read: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export const Notification = mongoose.model<INotificationDocument>("Notification", notificationSchema);