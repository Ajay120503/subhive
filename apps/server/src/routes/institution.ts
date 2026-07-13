import { Router, Request, Response } from "express";
import { Institution } from "../models/Institution.js";
import { authenticate, requireVerified, authorize } from "../middleware/auth.js";
import { UserRole, ApiResponse } from "@subhive/shared-types";

const router = Router();

// ============ Get My Institution Profile ============
router.get(
    "/profile",
    authenticate,
    requireVerified,
    authorize(UserRole.INSTITUTION_ADMIN, UserRole.SUPER_ADMIN),
    async (req: Request, res: Response) => {
        try {
            const institution = await Institution.findOne({ userId: req.user!.userId });
            if (!institution) {
                res.status(404).json({ success: false, message: "Profile not found" } as ApiResponse);
                return;
            }
            res.status(200).json({ success: true, data: institution } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

// ============ Update Institution Profile ============
router.patch(
    "/profile",
    authenticate,
    requireVerified,
    authorize(UserRole.INSTITUTION_ADMIN, UserRole.SUPER_ADMIN),
    async (req: Request, res: Response) => {
        try {
            const institution = await Institution.findOne({ userId: req.user!.userId });
            if (!institution) {
                res.status(404).json({ success: false, message: "Profile not found" } as ApiResponse);
                return;
            }

            const allowed = ["institutionName", "type", "regNumber", "address", "geo"];
            for (const key of allowed) {
                if (req.body[key] !== undefined) {
                    (institution as any)[key] = req.body[key];
                }
            }

            await institution.save();
            res.status(200).json({ success: true, message: "Profile updated", data: institution } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

export default router;