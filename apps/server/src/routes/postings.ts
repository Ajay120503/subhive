import { Router, Request, Response } from "express";
import { Posting } from "../models/Posting.js";
import { Institution } from "../models/Institution.js";
import { authenticate, requireVerified, authorize } from "../middleware/auth.js";
import {
    UserRole,
    PostingStatus,
    ApiResponse,
    PaginatedResponse,
} from "@subhive/shared-types";
import { z } from "zod";

const router = Router();

const createPostingSchema = z.object({
    subject: z.string().min(1).max(100),
    level: z.string().min(1).max(100),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
    isSingleDay: z.boolean().optional().default(false),
    paid: z.boolean().optional().default(false),
    amount: z.number().min(0).optional(),
    urgency: z.boolean().optional().default(false),
    description: z.string().max(1000).optional(),
    location: z.string().max(200).optional(),
    image: z.string().max(500).optional(),
    institutionName: z.string().max(100).optional(),
});

// ============ Create Posting (institution_admin only) ============
router.post(
    "/",
    authenticate,
    requireVerified,
    authorize(UserRole.INSTITUTION_ADMIN, UserRole.SUPER_ADMIN),
    async (req: Request, res: Response) => {
        try {
            const parsed = createPostingSchema.safeParse(req.body);
            if (!parsed.success) {
                res.status(400).json({
                    success: false,
                    message: "Validation failed",
                    data: parsed.error.errors,
                } as ApiResponse);
                return;
            }

            let institution = await Institution.findOne({
                userId: req.user!.userId,
            });

            // Auto-create institution profile for super admin if missing
            if (!institution && req.user!.role === UserRole.SUPER_ADMIN) {
                institution = await Institution.create({
                    userId: req.user!.userId,
                    institutionName: req.body.institutionName || "SubHive Admin",
                    type: "school",
                    regNumber: "ADMIN-" + req.user!.userId.slice(-6),
                });
            }

            if (!institution) {
                res.status(404).json({
                    success: false,
                    message: "Institution profile not found",
                } as ApiResponse);
                return;
            }

            const posting = await Posting.create({
                ...parsed.data,
                institutionId: institution._id,
                institutionName: institution.institutionName,
                status: PostingStatus.OPEN,
            });

            res.status(201).json({
                success: true,
                message: "Posting created",
                data: posting,
            } as ApiResponse);
        } catch (error: any) {
            console.error("[POSTINGS] Create error:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error",
            } as ApiResponse);
        }
    }
);

// ============ Get All Postings (public feed with filters) ============
router.get("/", async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 12;
        const skip = (page - 1) * limit;
        const subject = req.query.subject as string;
        const level = req.query.level as string;
        const paid = req.query.paid as string;
        const location = req.query.location as string;
        const urgency = req.query.urgency as string;

        const filter: any = { status: PostingStatus.OPEN };

        // Only show non-expired postings
        filter.endDate = { $gte: new Date() };

        if (subject) {
            filter.subject = { $regex: subject, $options: "i" };
        }
        if (level) {
            filter.level = { $regex: level, $options: "i" };
        }
        if (paid === "true") filter.paid = true;
        if (paid === "false") filter.paid = false;
        if (location) {
            filter.location = { $regex: location, $options: "i" };
        }
        if (urgency === "true") filter.urgency = true;

        const [postings, total] = await Promise.all([
            Posting.find(filter)
                .sort({ urgency: -1, createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Posting.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            data: postings,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        } as PaginatedResponse<any>);
    } catch (error: any) {
        console.error("[POSTINGS] List error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

// ============ Get Institution's Own Postings ============
router.get(
    "/my",
    authenticate,
    requireVerified,
    authorize(UserRole.INSTITUTION_ADMIN, UserRole.SUPER_ADMIN),
    async (req: Request, res: Response) => {
        try {
            const institution = await Institution.findOne({
                userId: req.user!.userId,
            });
            if (!institution) {
                res.status(404).json({
                    success: false,
                    message: "Institution not found",
                } as ApiResponse);
                return;
            }

            const postings = await Posting.find({
                institutionId: institution._id,
            }).sort({ createdAt: -1 });

            res.status(200).json({
                success: true,
                data: postings,
            } as ApiResponse);
        } catch (error: any) {
            console.error("[POSTINGS] My postings error:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error",
            } as ApiResponse);
        }
    }
);

// ============ Get Single Posting ============
router.get("/:id", async (req: Request, res: Response) => {
    try {
        const posting = await Posting.findById(req.params.id);
        if (!posting) {
            res.status(404).json({
                success: false,
                message: "Posting not found",
            } as ApiResponse);
            return;
        }

        res.status(200).json({
            success: true,
            data: posting,
        } as ApiResponse);
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

// ============ Update Posting (owner only) ============
router.patch(
    "/:id",
    authenticate,
    requireVerified,
    authorize(UserRole.INSTITUTION_ADMIN, UserRole.SUPER_ADMIN),
    async (req: Request, res: Response) => {
        try {
            const posting = await Posting.findById(req.params.id);
            if (!posting) {
                res.status(404).json({
                    success: false,
                    message: "Posting not found",
                } as ApiResponse);
                return;
            }

            const institution = await Institution.findOne({
                userId: req.user!.userId,
            });
            if (
                !institution ||
                posting.institutionId.toString() !== institution._id.toString()
            ) {
                res.status(403).json({
                    success: false,
                    message: "You can only edit your own postings",
                } as ApiResponse);
                return;
            }

            const allowed = [
                "subject",
                "level",
                "startDate",
                "endDate",
                "isSingleDay",
                "paid",
                "amount",
                "urgency",
                "description",
                "location",
            ];

            for (const key of allowed) {
                if (req.body[key] !== undefined) {
                    (posting as any)[key] = req.body[key];
                }
            }

            await posting.save();

            res.status(200).json({
                success: true,
                message: "Posting updated",
                data: posting,
            } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: "Internal server error",
            } as ApiResponse);
        }
    }
);

// ============ Close Posting (owner only) ============
router.patch(
    "/:id/close",
    authenticate,
    requireVerified,
    authorize(UserRole.INSTITUTION_ADMIN, UserRole.SUPER_ADMIN),
    async (req: Request, res: Response) => {
        try {
            const posting = await Posting.findById(req.params.id);
            if (!posting) {
                res.status(404).json({
                    success: false,
                    message: "Posting not found",
                } as ApiResponse);
                return;
            }

            posting.status = PostingStatus.CLOSED;
            await posting.save();

            res.status(200).json({
                success: true,
                message: "Posting closed",
            } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: "Internal server error",
            } as ApiResponse);
        }
    }
);

export default router;