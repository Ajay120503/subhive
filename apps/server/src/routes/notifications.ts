import { Router, Request, Response } from "express";
import { Notification } from "../models/Notification.js";
import { authenticate, requireVerified } from "../middleware/auth.js";
import { ApiResponse } from "@subhive/shared-types";

const router = Router();

// Get user's notifications
router.get(
    "/",
    authenticate,
    requireVerified,
    async (req: Request, res: Response) => {
        try {
            const notifications = await Notification.find({ userId: req.user!.userId })
                .sort({ createdAt: -1 })
                .limit(50);
            const unreadCount = await Notification.countDocuments({ userId: req.user!.userId, read: false });
            res.status(200).json({ success: true, data: notifications, unreadCount } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

// Mark one as read
router.patch("/:id/read", authenticate, async (req: Request, res: Response) => {
    try {
        await Notification.findOneAndUpdate(
            { _id: req.params.id, userId: req.user!.userId },
            { read: true }
        );
        res.status(200).json({ success: true, message: "Marked as read" } as ApiResponse);
    } catch (error: any) {
        res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
    }
});

// Mark all as read
router.patch("/read-all", authenticate, async (req: Request, res: Response) => {
    try {
        await Notification.updateMany({ userId: req.user!.userId, read: false }, { read: true });
        res.status(200).json({ success: true, message: "All marked as read" } as ApiResponse);
    } catch (error: any) {
        res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
    }
});

export default router;