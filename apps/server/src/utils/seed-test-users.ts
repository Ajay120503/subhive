import argon2 from "argon2";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Institution } from "../models/Institution.js";
import { Educator } from "../models/Educator.js";
import { Posting } from "../models/Posting.js";
import { env } from "../config/env.js";
import { UserRole, VerificationStatus } from "@subhive/shared-types";

const TEST_USERS = [
    {
        name: "Test Institution Admin",
        email: "test123@gmail.com",
        password: "test@123",
        role: UserRole.INSTITUTION_ADMIN,
        verificationStatus: VerificationStatus.APPROVED,
        institutionName: "Test Academy",
        institutionType: "school" as const,
        regNumber: "TEST-001",
    },
    {
        name: "Ajay Kandhare",
        email: "ajaykandhare12@gmail.com",
        password: "ajay@#1205",
        role: UserRole.EDUCATOR,
        verificationStatus: VerificationStatus.APPROVED,
        subjects: ["Mathematics", "Physics", "Computer Science"],
    },
    {
        name: "Super Admin",
        email: "admin@subhive.in",
        password: "Haru@3103",
        role: UserRole.SUPER_ADMIN,
        verificationStatus: VerificationStatus.APPROVED,
    },
];

async function seedTestUsers() {
    try {
        await mongoose.connect(env.MONGODB_URI);
        console.log("[SEED] Connected to MongoDB\n");

        for (const testUser of TEST_USERS) {
            // Check if user already exists
            const existing = await User.findOne({ email: testUser.email });
            if (existing) {
                // Update password to match expected value for testing
                const passwordHash = await argon2.hash(testUser.password, {
                    type: argon2.argon2id,
                    memoryCost: 65536,
                    timeCost: 3,
                    parallelism: 4,
                });
                existing.name = testUser.name;
                existing.role = testUser.role;
                existing.passwordHash = passwordHash;
                existing.verificationStatus = testUser.verificationStatus;
                await existing.save();
                console.log(`[UPDATE] ${testUser.email} — role: ${testUser.role}, verified`);
                if (testUser.role === UserRole.INSTITUTION_ADMIN && testUser.institutionName) {
                    const inst = await Institution.findOne({ userId: existing._id });
                    if (!inst) {
                        await Institution.create({
                            userId: existing._id,
                            institutionName: testUser.institutionName,
                            type: testUser.institutionType || "school",
                            regNumber: testUser.regNumber || "REG-" + existing._id.toString().slice(-6),
                            address: {
                                line1: "123 Education Lane",
                                city: "Mumbai",
                                state: "Maharashtra",
                                pincode: "400001",
                            },
                        });
                        console.log(`  → Institution profile created`);
                    }
                }
                continue;
            }

            // Hash password
            const passwordHash = await argon2.hash(testUser.password, {
                type: argon2.argon2id,
                memoryCost: 65536,
                timeCost: 3,
                parallelism: 4,
            });

            // Create user
            const user = await User.create({
                name: testUser.name,
                email: testUser.email,
                passwordHash,
                role: testUser.role,
                verificationStatus: testUser.verificationStatus,
            });

            console.log(`[CREATED] ${testUser.email} (${testUser.role})`);

            // Create role-specific profile
            if (testUser.role === UserRole.INSTITUTION_ADMIN && testUser.institutionName) {
                await Institution.create({
                    userId: user._id,
                    institutionName: testUser.institutionName,
                    type: testUser.institutionType,
                    regNumber: testUser.regNumber || "REG-" + user._id.toString().slice(-6),
                    address: {
                        line1: "123 Education Lane",
                        city: "Mumbai",
                        state: "Maharashtra",
                        pincode: "400001",
                    },
                });
                console.log(`  → Institution profile created: ${testUser.institutionName}`);
            }

            if (testUser.role === UserRole.EDUCATOR) {
                await Educator.create({
                    userId: user._id,
                    subjects: testUser.subjects || [],
                });
                console.log(`  → Educator profile created with subjects: ${testUser.subjects?.join(", ")}`);
            }

            if (testUser.role === UserRole.SUPER_ADMIN) {
                console.log(`  → Super Admin account ready`);
            }
        }

        console.log("\n[SEED] ✅ All test users seeded successfully!");
        console.log("\nCredentials:");
        console.log("  test123@gmail.com         / test@123      (Institution Admin)");
        console.log("  ajaykandhare12@gmail.com  / ajay@#1205    (Educator)");
        console.log("  admin@subhive.in          / Haru@3103     (Super Admin)");

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error("[SEED] Error:", error);
        process.exit(1);
    }
}

seedTestUsers();