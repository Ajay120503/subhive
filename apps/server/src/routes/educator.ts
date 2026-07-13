import { Router, Request, Response } from "express";
import { Educator } from "../models/Educator.js";
import { authenticate, requireVerified, authorize } from "../middleware/auth.js";
import { UserRole, AvailabilityState, ApiResponse } from "@subhive/shared-types";

const router = Router();

// ============ Get My Educator Profile ============
router.get(
    "/profile",
    authenticate,
    requireVerified,
    authorize(UserRole.EDUCATOR),
    async (req: Request, res: Response) => {
        try {
            const educator = await Educator.findOne({ userId: req.user!.userId });
            if (!educator) {
                res.status(404).json({ success: false, message: "Profile not found" } as ApiResponse);
                return;
            }
            res.status(200).json({ success: true, data: educator } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

// ============ Update Educator Profile ============
router.patch(
    "/profile",
    authenticate,
    requireVerified,
    authorize(UserRole.EDUCATOR),
    async (req: Request, res: Response) => {
        try {
            const educator = await Educator.findOne({ userId: req.user!.userId });
            if (!educator) {
                res.status(404).json({ success: false, message: "Profile not found" } as ApiResponse);
                return;
            }

            const allowed = ["subjects", "qualifications", "experienceYears"];
            for (const key of allowed) {
                if (req.body[key] !== undefined) {
                    (educator as any)[key] = req.body[key];
                }
            }

            await educator.save();
            res.status(200).json({ success: true, message: "Profile updated", data: educator } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

// ============ Get Availability ============
router.get(
    "/availability",
    authenticate,
    requireVerified,
    authorize(UserRole.EDUCATOR),
    async (req: Request, res: Response) => {
        try {
            const educator = await Educator.findOne({ userId: req.user!.userId });
            if (!educator) {
                res.status(404).json({ success: false, message: "Profile not found" } as ApiResponse);
                return;
            }
            res.status(200).json({ success: true, data: educator.availability } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

// ============ Set Availability ============
router.put(
    "/availability",
    authenticate,
    requireVerified,
    authorize(UserRole.EDUCATOR),
    async (req: Request, res: Response) => {
        try {
            const { dates } = req.body as {
                dates: Array<{ date: string; state: AvailabilityState }>;
            };

            if (!Array.isArray(dates)) {
                res.status(400).json({ success: false, message: "dates array is required" } as ApiResponse);
                return;
            }

            const educator = await Educator.findOne({ userId: req.user!.userId });
            if (!educator) {
                res.status(404).json({ success: false, message: "Profile not found" } as ApiResponse);
                return;
            }

            // Merge new dates over existing availability
            for (const entry of dates) {
                if (!Object.values(AvailabilityState).includes(entry.state)) {
                    res.status(400).json({ success: false, message: `Invalid state: ${entry.state}` } as ApiResponse);
                    return;
                }

                const idx = educator.availability.findIndex(
                    (a) => a.date === entry.date
                );
                if (idx >= 0) {
                    educator.availability[idx].state = entry.state;
                } else {
                    educator.availability.push(entry);
                }
            }

            await educator.save();
            res.status(200).json({ success: true, message: "Availability updated", data: educator.availability } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

export default router;