import { Router, Request, Response } from "express";
import { Application } from "../models/Application.js";
import { Posting } from "../models/Posting.js";
import { Institution } from "../models/Institution.js";
import { Educator } from "../models/Educator.js";
import { User } from "../models/User.js";
import { Notification } from "../models/Notification.js";
import { authenticate, requireVerified, authorize } from "../middleware/auth.js";
import {
    UserRole,
    ApplicationStatus,
    PostingStatus,
    ApiResponse,
} from "@subhive/shared-types";

const router = Router();

// ============ Apply to a Posting (educator only) ============
router.post(
    "/",
    authenticate,
    requireVerified,
    authorize(UserRole.EDUCATOR),
    async (req: Request, res: Response) => {
        try {
            const { postingId, message } = req.body;
            if (!postingId) {
                res.status(400).json({ success: false, message: "postingId is required" } as ApiResponse);
                return;
            }

            const posting = await Posting.findById(postingId);
            if (!posting || posting.status !== PostingStatus.OPEN) {
                res.status(400).json({ success: false, message: "Posting not found or closed" } as ApiResponse);
                return;
            }

            const educator = await Educator.findOne({ userId: req.user!.userId });
            if (!educator) {
                res.status(404).json({ success: false, message: "Educator profile not found" } as ApiResponse);
                return;
            }

            // Check duplicate
            const existing = await Application.findOne({
                postingId,
                educatorId: req.user!.userId,
            });
            if (existing) {
                res.status(409).json({ success: false, message: "You already applied to this posting" } as ApiResponse);
                return;
            }

            const application = await Application.create({
                postingId,
                educatorId: req.user!.userId,
                institutionId: posting.institutionId,
                message: message || "",
            });

            // Notify institution
            const inst = await Institution.findById(posting.institutionId);
            if (inst) {
                await Notification.create({
                    userId: inst.userId,
                    type: "application_submitted",
                    title: "New Application",
                    message: `An educator applied to your posting: ${posting.subject} (${posting.level})`,
                    link: `/review-applicants/${posting._id}`,
                });
            }

            res.status(201).json({ success: true, message: "Application submitted", data: application } as ApiResponse);
        } catch (error: any) {
            console.error("[APPLICATIONS] Apply error:", error);
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

// ============ Get Educator's Applications ============
router.get(
    "/my",
    authenticate,
    requireVerified,
    authorize(UserRole.EDUCATOR),
    async (req: Request, res: Response) => {
        try {
            const applications = await Application.find({ educatorId: req.user!.userId })
                .populate("postingId", "subject level startDate endDate paid amount institutionName location")
                .sort({ createdAt: -1 });

            res.status(200).json({ success: true, data: applications } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

// ============ Get Applications for a Posting (institution_admin only) ============
router.get(
    "/posting/:postingId",
    authenticate,
    requireVerified,
    authorize(UserRole.INSTITUTION_ADMIN),
    async (req: Request, res: Response) => {
        try {
            const { postingId } = req.params;

            const posting = await Posting.findById(postingId);
            if (!posting) {
                res.status(404).json({ success: false, message: "Posting not found" } as ApiResponse);
                return;
            }

            const institution = await Institution.findOne({ userId: req.user!.userId });
            if (!institution || posting.institutionId.toString() !== institution._id.toString()) {
                res.status(403).json({ success: false, message: "Not your posting" } as ApiResponse);
                return;
            }

            const applications = await Application.find({ postingId })
                .populate("educatorId", "name email profilePhoto rating totalReviews")
                .sort({ createdAt: -1 });

            // Attach educator profile
            const enriched = await Promise.all(
                applications.map(async (app) => {
                    const educatorProfile = await Educator.findOne({ userId: app.educatorId._id });
                    return {
                        ...app.toObject(),
                        educatorProfile,
                    };
                })
            );

            res.status(200).json({ success: true, data: enriched } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

// ============ Shortlist / Accept / Reject Application (institution_admin only) ============
router.patch(
    "/:id/status",
    authenticate,
    requireVerified,
    authorize(UserRole.INSTITUTION_ADMIN),
    async (req: Request, res: Response) => {
        try {
            const { status } = req.body;
            if (!Object.values(ApplicationStatus).includes(status)) {
                res.status(400).json({ success: false, message: "Invalid status" } as ApiResponse);
                return;
            }

            const application = await Application.findById(req.params.id).populate("postingId");
            if (!application) {
                res.status(404).json({ success: false, message: "Application not found" } as ApiResponse);
                return;
            }

            const posting = application.postingId as any;
            const institution = await Institution.findOne({ userId: req.user!.userId });
            if (!institution || posting.institutionId.toString() !== institution._id.toString()) {
                res.status(403).json({ success: false, message: "Not your posting" } as ApiResponse);
                return;
            }

            application.status = status;

            // If accepted, close the posting and reject others
            if (status === ApplicationStatus.ACCEPTED) {
                posting.status = PostingStatus.FILLED;
                await posting.save();

                await Application.updateMany(
                    { postingId: posting._id, _id: { $ne: application._id } },
                    { status: ApplicationStatus.REJECTED }
                );
            }

            await application.save();

            // Notify educator
            const statusLabels: Record<string, string> = {
                shortlisted: "shortlisted",
                accepted: "accepted",
                rejected: "rejected",
            };
            await Notification.create({
                userId: application.educatorId,
                type: "application_status",
                title: `Application ${statusLabels[status] || status}`,
                message: `Your application for ${posting.subject} has been ${statusLabels[status] || status}`,
                link: "/my-applications",
            });

            res.status(200).json({ success: true, message: `Application ${status}`, data: application } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

// ============ Withdraw Application (educator only) ============
router.patch(
    "/:id/withdraw",
    authenticate,
    requireVerified,
    authorize(UserRole.EDUCATOR),
    async (req: Request, res: Response) => {
        try {
            const application = await Application.findById(req.params.id);
            if (!application) {
                res.status(404).json({ success: false, message: "Application not found" } as ApiResponse);
                return;
            }

            if (application.educatorId.toString() !== req.user!.userId) {
                res.status(403).json({ success: false, message: "Not your application" } as ApiResponse);
                return;
            }

            application.status = ApplicationStatus.WITHDRAWN;
            await application.save();

            res.status(200).json({ success: true, message: "Application withdrawn" } as ApiResponse);
        } catch (error: any) {
            res.status(500).json({ success: false, message: "Internal server error" } as ApiResponse);
        }
    }
);

export default router;