import { Router, Request, Response } from "express";
import { User } from "../models/User.js";
import { Institution } from "../models/Institution.js";
import { Educator } from "../models/Educator.js";
import { Posting } from "../models/Posting.js";
import { authenticate, requireVerified, authorize } from "../middleware/auth.js";
import {
    UserRole,
    VerificationStatus,
    ApiResponse,
    PaginatedResponse,
} from "@subhive/shared-types";

const router = Router();

// All admin routes require: authenticated + super_admin role
router.use(authenticate);
router.use(authorize(UserRole.SUPER_ADMIN));

// ============ Get Pending Users ============

router.get("/pending-users", async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const skip = (page - 1) * limit;
        const role = req.query.role as string;

        const filter: any = {
            verificationStatus: VerificationStatus.PENDING,
            role: { $ne: UserRole.SUPER_ADMIN },
        };

        if (role && Object.values(UserRole).includes(role as UserRole)) {
            filter.role = role;
        }

        const [users, total] = await Promise.all([
            User.find(filter)
                .select("-passwordHash -refreshToken")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            User.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            data: users,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        } as PaginatedResponse<any>);
    } catch (error: any) {
        console.error("[ADMIN] Pending users error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

// ============ Get User Details (with profile) ============

router.get("/users/:userId", async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;

        const user = await User.findById(userId).select(
            "-passwordHash -refreshToken"
        );
        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            } as ApiResponse);
            return;
        }

        let profile = null;
        if (user.role === UserRole.INSTITUTION_ADMIN) {
            profile = await Institution.findOne({ userId: user._id });
        } else if (user.role === UserRole.EDUCATOR) {
            profile = await Educator.findOne({ userId: user._id });
        }

        res.status(200).json({
            success: true,
            data: { user, profile },
        } as ApiResponse);
    } catch (error: any) {
        console.error("[ADMIN] User detail error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

// ============ Approve User ============

router.patch(
    "/users/:userId/approve",
    async (req: Request, res: Response) => {
        try {
            const { userId } = req.params;

            const user = await User.findById(userId);
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: "User not found",
                } as ApiResponse);
                return;
            }

            if (user.role === UserRole.SUPER_ADMIN) {
                res.status(400).json({
                    success: false,
                    message: "Cannot approve/deny super admin accounts",
                } as ApiResponse);
                return;
            }

            user.verificationStatus = VerificationStatus.APPROVED;

            // Add initial verified badges based on documents submitted
            const docTypes = user.documents.map((d) => d.docType);
            if (docTypes.includes("govt_id")) {
                if (user.role === UserRole.INSTITUTION_ADMIN) {
                    await Institution.findOneAndUpdate(
                        { userId: user._id },
                        {
                            $addToSet: {
                                verifiedBadges: "ID Verified",
                            },
                        }
                    );
                } else if (user.role === UserRole.EDUCATOR) {
                    await Educator.findOneAndUpdate(
                        { userId: user._id },
                        {
                            $addToSet: {
                                verifiedBadges: "ID Verified",
                            },
                        }
                    );
                }
            }

            if (docTypes.includes("degree") || docTypes.includes("certification")) {
                if (user.role === UserRole.EDUCATOR) {
                    await Educator.findOneAndUpdate(
                        { userId: user._id },
                        {
                            $addToSet: {
                                verifiedBadges: "Credential Verified",
                            },
                        }
                    );
                }
            }

            await user.save();

            // TODO: Send approval notification email

            res.status(200).json({
                success: true,
                message: `User ${user.name} has been approved`,
            } as ApiResponse);
        } catch (error: any) {
            console.error("[ADMIN] Approve error:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error",
            } as ApiResponse);
        }
    }
);

// ============ Reject User ============

router.patch(
    "/users/:userId/reject",
    async (req: Request, res: Response) => {
        try {
            const { userId } = req.params;
            const { reason } = req.body;

            const user = await User.findById(userId);
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: "User not found",
                } as ApiResponse);
                return;
            }

            if (user.role === UserRole.SUPER_ADMIN) {
                res.status(400).json({
                    success: false,
                    message: "Cannot approve/deny super admin accounts",
                } as ApiResponse);
                return;
            }

            user.verificationStatus = VerificationStatus.REJECTED;
            await user.save();

            // TODO: Send rejection notification email with reason

            res.status(200).json({
                success: true,
                message: `User ${user.name} has been rejected`,
                data: { reason: reason || "No reason provided" },
            } as ApiResponse);
        } catch (error: any) {
            console.error("[ADMIN] Reject error:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error",
            } as ApiResponse);
        }
    }
);

// ============ Platform Stats ============

router.get("/stats", async (_req: Request, res: Response) => {
    try {
        const [totalUsers, byRole, byStatus, totalPostings] =
            await Promise.all([
                User.countDocuments(),
                User.aggregate([
                    {
                        $group: {
                            _id: "$role",
                            count: { $sum: 1 },
                        },
                    },
                ]),
                User.aggregate([
                    {
                        $group: {
                            _id: "$verificationStatus",
                            count: { $sum: 1 },
                        },
                    },
                ]),
                Posting.countDocuments(),
            ]);

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                byRole: (byRole as Array<{ _id: string; count: number }>).reduce(
                    (acc: Record<string, number>, r: { _id: string; count: number }) => ({
                        ...acc,
                        [r._id]: r.count,
                    }),
                    {} as Record<string, number>
                ),
                byStatus: (byStatus as Array<{ _id: string; count: number }>).reduce(
                    (acc: Record<string, number>, r: { _id: string; count: number }) => ({
                        ...acc,
                        [r._id]: r.count,
                    }),
                    {} as Record<string, number>
                ),
                totalPostings,
            },
        } as ApiResponse);
    } catch (error: any) {
        console.error("[ADMIN] Stats error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

// ============ Get All Users (with filters) ============

router.get("/users", async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const skip = (page - 1) * limit;
        const role = req.query.role as string;
        const status = req.query.status as string;

        const filter: any = {};
        if (role && Object.values(UserRole).includes(role as UserRole)) {
            filter.role = role;
        }
        if (
            status &&
            Object.values(VerificationStatus).includes(
                status as VerificationStatus
            )
        ) {
            filter.verificationStatus = status;
        }

        const [users, total] = await Promise.all([
            User.find(filter)
                .select("-passwordHash -refreshToken")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            User.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            data: users,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        } as PaginatedResponse<any>);
    } catch (error: any) {
        console.error("[ADMIN] Users list error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

export default router;