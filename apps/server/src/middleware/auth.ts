import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt.js";
import { UserRole, VerificationStatus } from "@subhive/shared-types";
import { User } from "../models/User.js";

// Extend Express Request to include user
declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                email: string;
                role: UserRole;
                verificationStatus: VerificationStatus;
            };
        }
    }
}

/**
 * Authenticate user from JWT access token.
 * Attaches decoded user to req.user.
 */
export const authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                message: "Access token is required",
            });
            return;
        }

        const token = authHeader.split(" ")[1];
        const decoded = verifyAccessToken(token);

        // Verify user still exists and hasn't been deleted
        const user = await User.findById(decoded.sub).select(
            "_id role verificationStatus"
        );
        if (!user) {
            res.status(401).json({
                success: false,
                message: "User no longer exists",
            });
            return;
        }

        req.user = {
            userId: decoded.sub,
            email: decoded.email,
            role: decoded.role,
            verificationStatus: decoded.verificationStatus,
        };

        next();
    } catch (error: any) {
        if (error.name === "TokenExpiredError") {
            res.status(401).json({
                success: false,
                message: "Access token expired",
            });
            return;
        }
        res.status(401).json({
            success: false,
            message: "Invalid access token",
        });
    }
};

/**
 * VERIFICATION GATE — Core trust mechanism.
 * Blocks any non-super-admin user whose verification is not "approved".
 * Must be used AFTER authenticate middleware on every role-scoped route.
 * Super admins are exempt from this check (they approve others).
 */
export const requireVerified = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    // Super admins bypass verification gate
    if (req.user.role === UserRole.SUPER_ADMIN) {
        return next();
    }

    // If verified, allow through
    if (req.user.verificationStatus === VerificationStatus.APPROVED) {
        return next();
    }

    // Rejected users
    if (req.user.verificationStatus === VerificationStatus.REJECTED) {
        res.status(403).json({
            success: false,
            message:
                "Your verification was rejected. Please contact support or re-upload your documents.",
        });
        return;
    }

    // Pending users — hold them at the gate
    res.status(403).json({
        success: false,
        message:
            "Your account is pending verification. You'll be notified once approved.",
    });
};

/**
 * Role-based authorization.
 * Accepts one or more allowed roles.
 */
export const authorize = (...allowedRoles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource",
            });
            return;
        }

        next();
    };
};