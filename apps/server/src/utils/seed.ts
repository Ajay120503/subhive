import argon2 from "argon2";
import { User } from "../models/User.js";
import { env } from "../config/env.js";
import { UserRole, VerificationStatus } from "@subhive/shared-types";
import { connectDB } from "../config/db.js";

export const seedSuperAdmin = async (): Promise<void> => {
    try {
        await connectDB();

        const existingAdmin = await User.findOne({
            role: UserRole.SUPER_ADMIN,
        });

        if (existingAdmin) {
            console.log("[SEED] Super admin already exists, skipping seed.");
            process.exit(0);
        }

        const passwordHash = await argon2.hash(env.SUPER_ADMIN_PASSWORD, {
            type: argon2.argon2id,
            memoryCost: 65536,
            timeCost: 3,
            parallelism: 4,
        });

        await User.create({
            name: "Super Admin",
            email: env.SUPER_ADMIN_EMAIL,
            passwordHash,
            role: UserRole.SUPER_ADMIN,
            verificationStatus: VerificationStatus.APPROVED,
        });

        console.log(`[SEED] Super admin created: ${env.SUPER_ADMIN_EMAIL}`);
        console.log(
            "[SEED] ⚠️  IMPORTANT: Change the password immediately after first login!"
        );
        process.exit(0);
    } catch (error) {
        console.error("[SEED] Failed to seed super admin:", error);
        process.exit(1);
    }
};

seedSuperAdmin();