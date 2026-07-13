import { Router, Request, Response } from "express";
import argon2 from "argon2";
import { User } from "../models/User.js";
import { Institution } from "../models/Institution.js";
import { Educator } from "../models/Educator.js";
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
    createTokenPayload,
} from "../utils/jwt.js";
import { authenticate } from "../middleware/auth.js";
import {
    UserRole,
    VerificationStatus,
    RegisterRequest,
    LoginRequest,
    ApiResponse,
    TokenPair,
} from "@subhive/shared-types";
import { z } from "zod";

const router = Router();

// ============ Validation Schemas ============

const registerSchema = z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: z.enum([
        UserRole.INSTITUTION_ADMIN,
        UserRole.EDUCATOR,
    ] as [string, ...string[]]),
    institutionName: z.string().optional(),
    institutionType: z
        .enum(["school", "college"] as [string, ...string[]])
        .optional(),
    regNumber: z.string().optional(),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

// ============ Register ============

router.post("/register", async (req: Request, res: Response) => {
    try {
        const parsed = registerSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                success: false,
                message: "Validation failed",
                data: parsed.error.errors,
            } as ApiResponse);
            return;
        }

        const { name, email, password, role, institutionName, institutionType, regNumber } =
            parsed.data;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(409).json({
                success: false,
                message: "A user with this email already exists",
            } as ApiResponse);
            return;
        }

        // Hash password with Argon2id
        const passwordHash = await argon2.hash(password, {
            type: argon2.argon2id,
            memoryCost: 65536, // 64 MB
            timeCost: 3,       // 3 iterations
            parallelism: 4,    // 4 threads
        });

        // Create user with pending verification
        const user = await User.create({
            name,
            email,
            passwordHash,
            role,
            verificationStatus: VerificationStatus.PENDING,
        });

        // Create role-specific profile
        if (role === UserRole.INSTITUTION_ADMIN) {
            if (!institutionName || !institutionType || !regNumber) {
                // Cleanup user if profile creation fails
                await User.findByIdAndDelete(user._id);
                res.status(400).json({
                    success: false,
                    message:
                        "Institution name, type, and registration number are required for institution accounts",
                } as ApiResponse);
                return;
            }

            await Institution.create({
                userId: user._id,
                institutionName,
                type: institutionType,
                regNumber,
            });
        } else if (role === UserRole.EDUCATOR) {
            await Educator.create({
                userId: user._id,
            });
        }

        // Generate tokens
        const tokenPayload = createTokenPayload(
            user._id.toString(),
            user.email,
            user.role,
            user.verificationStatus
        );

        const accessToken = generateAccessToken(tokenPayload);
        const refreshToken = generateRefreshToken(tokenPayload);

        // Store refresh token
        user.refreshToken = refreshToken;
        await user.save();

        // Set refresh token as httpOnly cookie
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            path: "/api/auth",
        });

        res.status(201).json({
            success: true,
            message:
                "Registration successful. Please upload your verification documents. Your account is pending review.",
            data: {
                accessToken,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    verificationStatus: user.verificationStatus,
                },
            },
        } as ApiResponse);
    } catch (error: any) {
        console.error("[AUTH] Register error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

// ============ Login ============

router.post("/login", async (req: Request, res: Response) => {
    try {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                success: false,
                message: "Invalid email or password format",
            } as ApiResponse);
            return;
        }

        const { email, password } = parsed.data;

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            res.status(401).json({
                success: false,
                message: "Invalid email or password",
            } as ApiResponse);
            return;
        }

        // Verify password
        const isValidPassword = await argon2.verify(user.passwordHash, password);
        if (!isValidPassword) {
            res.status(401).json({
                success: false,
                message: "Invalid email or password",
            } as ApiResponse);
            return;
        }

        // Generate tokens with fresh verification status
        const tokenPayload = createTokenPayload(
            user._id.toString(),
            user.email,
            user.role,
            user.verificationStatus
        );

        const accessToken = generateAccessToken(tokenPayload);
        const refreshToken = generateRefreshToken(tokenPayload);

        // Store refresh token
        user.refreshToken = refreshToken;
        await user.save();

        // Set refresh token as httpOnly cookie
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/auth",
        });

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                accessToken,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    verificationStatus: user.verificationStatus,
                    profilePhoto: user.profilePhoto,
                },
            },
        } as ApiResponse);
    } catch (error: any) {
        console.error("[AUTH] Login error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

// ============ Refresh Token ============

router.post("/refresh", async (req: Request, res: Response) => {
    try {
        const tokenFromCookie = req.cookies?.refreshToken;
        const tokenFromBody = req.body?.refreshToken;
        const refreshTokenValue = tokenFromCookie || tokenFromBody;

        if (!refreshTokenValue) {
            res.status(401).json({
                success: false,
                message: "Refresh token is required",
            } as ApiResponse);
            return;
        }

        // Verify the refresh token
        let decoded;
        try {
            decoded = verifyRefreshToken(refreshTokenValue);
        } catch {
            res.status(401).json({
                success: false,
                message: "Invalid or expired refresh token",
            } as ApiResponse);
            return;
        }

        // Find user and check stored refresh token matches
        const user = await User.findById(decoded.sub);
        if (!user || user.refreshToken !== refreshTokenValue) {
            res.status(401).json({
                success: false,
                message: "Invalid refresh token — please login again",
            } as ApiResponse);
            return;
        }

        // Generate new token pair with current verification status
        const tokenPayload = createTokenPayload(
            user._id.toString(),
            user.email,
            user.role,
            user.verificationStatus
        );

        const newAccessToken = generateAccessToken(tokenPayload);
        const newRefreshToken = generateRefreshToken(tokenPayload);

        // Rotate refresh token
        user.refreshToken = newRefreshToken;
        await user.save();

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/auth",
        });

        res.status(200).json({
            success: true,
            data: {
                accessToken: newAccessToken,
            },
        } as ApiResponse);
    } catch (error: any) {
        console.error("[AUTH] Refresh error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

// ============ Logout ============

router.post("/logout", authenticate, async (req: Request, res: Response) => {
    try {
        const user = await User.findById(req.user!.userId);
        if (user) {
            user.refreshToken = undefined;
            await user.save();
        }

        res.clearCookie("refreshToken", { path: "/api/auth" });

        res.status(200).json({
            success: true,
            message: "Logged out successfully",
        } as ApiResponse);
    } catch (error: any) {
        console.error("[AUTH] Logout error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

// ============ Get Current User ============

router.get("/me", authenticate, async (req: Request, res: Response) => {
    try {
        const user = await User.findById(req.user!.userId).select(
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
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    verificationStatus: user.verificationStatus,
                    profilePhoto: user.profilePhoto,
                    phone: user.phone,
                    rating: user.rating,
                    totalReviews: user.totalReviews,
                    documents: user.documents,
                    createdAt: user.createdAt,
                },
                profile,
            },
        } as ApiResponse);
    } catch (error: any) {
        console.error("[AUTH] Me error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        } as ApiResponse);
    }
});

export default router;