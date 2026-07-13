import { Router, Request, Response } from "express";
import multer from "multer";
import { cloudinary } from "../config/cloudinary.js";
import { authenticate, requireVerified } from "../middleware/auth.js";
import { User } from "../models/User.js";
import { ApiResponse } from "@subhive/shared-types";

const router = Router();

// Use memory storage — Cloudinary streams directly, no local disk
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB max
    },
    fileFilter: (_req, file, cb) => {
        const allowedMimes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "application/pdf",
        ];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPEG, PNG, WebP, and PDF files are allowed"));
        }
    },
});

/**
 * Upload a verification document to Cloudinary.
 * Folder structure: subhive/{userId}/{docType}
 */
router.post(
    "/document",
    authenticate,
    upload.single("file"),
    async (req: Request, res: Response) => {
        try {
            if (!req.file) {
                res.status(400).json({
                    success: false,
                    message: "No file uploaded",
                } as ApiResponse);
                return;
            }

            const { docType } = req.body;
            if (!docType) {
                res.status(400).json({
                    success: false,
                    message: "docType is required (e.g., 'govt_id', 'degree', 'institution_cert')",
                } as ApiResponse);
                return;
            }

            const userId = req.user!.userId;
            const folder = `subhive/${userId}/${docType}`;

            // Upload to Cloudinary via stream
            const result = await new Promise<any>((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    {
                        folder,
                        resource_type: "auto",
                        allowed_formats: ["jpg", "jpeg", "png", "webp", "pdf"],
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );
                uploadStream.end(req.file!.buffer);
            });

            // Add document reference to user
            const user = await User.findById(userId);
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: "User not found",
                } as ApiResponse);
                return;
            }

            user.documents.push({
                docType,
                docUrl: result.secure_url,
                publicId: result.public_id,
                uploadedAt: new Date().toISOString(),
            });

            await user.save();

            res.status(200).json({
                success: true,
                message: "Document uploaded successfully",
                data: {
                    docType,
                    docUrl: result.secure_url,
                    publicId: result.public_id,
                },
            } as ApiResponse);
        } catch (error: any) {
            console.error("[UPLOAD] Error:", error);
            res.status(500).json({
                success: false,
                message: error.message || "Upload failed",
            } as ApiResponse);
        }
    }
);

/**
 * Upload profile photo
 */
router.post(
    "/photo",
    authenticate,
    upload.single("file"),
    async (req: Request, res: Response) => {
        try {
            if (!req.file) {
                res.status(400).json({
                    success: false,
                    message: "No file uploaded",
                } as ApiResponse);
                return;
            }

            const userId = req.user!.userId;
            const folder = `subhive/${userId}/profile`;

            const result = await new Promise<any>((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    {
                        folder,
                        resource_type: "image",
                        transformation: [
                            { width: 400, height: 400, crop: "fill", gravity: "face" },
                            { quality: "auto", fetch_format: "auto" },
                        ],
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );
                uploadStream.end(req.file!.buffer);
            });

            // Update user profile photo
            await User.findByIdAndUpdate(userId, {
                profilePhoto: result.secure_url,
            });

            res.status(200).json({
                success: true,
                message: "Profile photo uploaded successfully",
                data: {
                    profilePhoto: result.secure_url,
                },
            } as ApiResponse);
        } catch (error: any) {
            console.error("[UPLOAD] Photo error:", error);
            res.status(500).json({
                success: false,
                message: error.message || "Upload failed",
            } as ApiResponse);
        }
    }
);

export default router;