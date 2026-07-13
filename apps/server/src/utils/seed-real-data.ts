import argon2 from "argon2";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Institution } from "../models/Institution.js";
import { Educator } from "../models/Educator.js";
import { Posting } from "../models/Posting.js";
import { Application } from "../models/Application.js";
import { env } from "../config/env.js";
import { UserRole, VerificationStatus, PostingStatus, ApplicationStatus } from "@subhive/shared-types";

// ============ REALISTIC INDIAN INSTITUTIONS ============
const INSTITUTIONS = [
    {
        name: "Test Institution Admin", email: "test123@gmail.com", password: "test@123",
        role: UserRole.INSTITUTION_ADMIN,
        inst: { name: "Test Academy", type: "school", reg: "TEST-001", city: "Mumbai" },
    },
    {
        name: "Delhi Public School RK Puram", email: "principal@dpsrkp.in", password: "dps12345",
        role: UserRole.INSTITUTION_ADMIN,
        inst: { name: "Delhi Public School, RK Puram", type: "school", reg: "UDISE-07040508001", city: "New Delhi" },
    },
    {
        name: "St. Xavier's Collegiate School", email: "admin@sxcs.edu.in", password: "xaviers123",
        role: UserRole.INSTITUTION_ADMIN,
        inst: { name: "St. Xavier's Collegiate School", type: "school", reg: "UDISE-19170112001", city: "Kolkata" },
    },
    {
        name: "Ramjas College", email: "principal@ramjas.du.ac.in", password: "ramjas123",
        role: UserRole.INSTITUTION_ADMIN,
        inst: { name: "Ramjas College", type: "college", reg: "AISHE-C-3456", city: "Delhi University" },
    },
    {
        name: "The Shri Ram School", email: "head@tsrs.edu.in", password: "shriram123",
        role: UserRole.INSTITUTION_ADMIN,
        inst: { name: "The Shri Ram School", type: "school", reg: "UDISE-06060108001", city: "Gurugram" },
    },
    {
        name: "Modern School Barakhamba", email: "principal@modernschool.in", password: "modern123",
        role: UserRole.INSTITUTION_ADMIN,
        inst: { name: "Modern School, Barakhamba Road", type: "school", reg: "UDISE-07040109002", city: "New Delhi" },
    },
    {
        name: "Loyola College", email: "admin@loyolacollege.edu", password: "loyola123",
        role: UserRole.INSTITUTION_ADMIN,
        inst: { name: "Loyola College", type: "college", reg: "AISHE-C-2341", city: "Chennai" },
    },
    {
        name: "St. Stephen's College", email: "principal@ststephens.edu", password: "stephens123",
        role: UserRole.INSTITUTION_ADMIN,
        inst: { name: "St. Stephen's College", type: "college", reg: "AISHE-C-1002", city: "Delhi" },
    },
];

// ============ REALISTIC EDUCATORS ============
const EDUCATORS = [
    {
        name: "Ajay Kandhare", email: "ajaykandhare12@gmail.com", password: "ajay@#1205",
        subjects: ["Mathematics", "Physics", "Computer Science"], exp: 5,
    },
    {
        name: "Priya Sharma", email: "priya.sharma@gmail.com", password: "priya@123",
        subjects: ["English Literature", "History", "Political Science"], exp: 8,
    },
    {
        name: "Rahul Verma", email: "rahul.verma@gmail.com", password: "rahul@123",
        subjects: ["Physics", "Chemistry"], exp: 12,
    },
    {
        name: "Ananya Iyer", email: "ananya.iyer@gmail.com", password: "ananya@123",
        subjects: ["Biology", "Environmental Science"], exp: 6,
    },
    {
        name: "Vikram Singh", email: "vikram.singh@gmail.com", password: "vikram@123",
        subjects: ["Mathematics", "Economics"], exp: 15,
    },
    {
        name: "Kavita Desai", email: "kavita.desai@gmail.com", password: "kavita@123",
        subjects: ["Computer Science", "Information Technology"], exp: 4,
    },
    {
        name: "Arun Nair", email: "arun.nair@gmail.com", password: "arun@123",
        subjects: ["Chemistry", "Physics", "Mathematics"], exp: 10,
    },
    {
        name: "Meera Patel", email: "meera.patel@gmail.com", password: "meera@123",
        subjects: ["English", "Hindi", "Sanskrit"], exp: 7,
    },
];

// ============ POSTINGS ============
const POSTING_TEMPLATES = [
    { subject: "Mathematics", level: "Grades 9–10", paid: true, amount: 2500, urgency: true, location: "New Delhi", desc: "Cover needed for teacher on maternity leave. CBSE curriculum.", image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&h=600&fit=crop" },
    { subject: "English Literature", level: "Grades 11–12", paid: true, amount: 1800, urgency: false, location: "Kolkata", desc: "Short-term cover for ISC board exam prep classes.", image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&h=600&fit=crop" },
    { subject: "Physics", level: "Undergraduate", paid: false, urgency: false, location: "Delhi University", desc: "Guest lecturer needed for practical lab sessions.", image: "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0b2?w=800&h=600&fit=crop" },
    { subject: "Computer Science", level: "Grades 6–8", paid: true, amount: 3000, urgency: true, location: "Gurugram", desc: "Urgent requirement — current teacher resigned. Python and Scratch.", image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=600&fit=crop" },
    { subject: "History", level: "Grades 9–10", paid: true, amount: 2000, urgency: false, location: "New Delhi", desc: "Cover for two weeks while teacher attends training.", image: "https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=800&h=600&fit=crop" },
    { subject: "Chemistry", level: "Grades 11–12", paid: true, amount: 2200, urgency: false, location: "Mumbai", desc: "Organic chemistry unit — lab experience preferred.", image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&h=600&fit=crop" },
    { subject: "Biology", level: "Grades 11–12", paid: true, amount: 2400, urgency: true, location: "Chennai", desc: "Urgent — teacher on sick leave. NEET prep experience preferred.", image: "https://images.unsplash.com/photo-1530026186672-2cd00ffc50fe?w=800&h=600&fit=crop" },
    { subject: "Economics", level: "Undergraduate", paid: true, amount: 3500, urgency: false, location: "Delhi", desc: "Macroeconomics and development economics papers.", image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=600&fit=crop" },
    { subject: "Hindi", level: "Grades 6–8", paid: true, amount: 1500, urgency: false, location: "Kolkata", desc: "Middle school Hindi — CBSE board.", image: "https://images.unsplash.com/photo-1544717297-e69f2a3e4ac0?w=800&h=600&fit=crop" },
    { subject: "Political Science", level: "Grades 11–12", paid: false, urgency: false, location: "New Delhi", desc: "Volunteer guest lectures for Model UN club.", image: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&h=600&fit=crop" },
    { subject: "Environmental Science", level: "Undergraduate", paid: true, amount: 2800, urgency: false, location: "Chennai", desc: "Sustainability and climate change module.", image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&h=600&fit=crop" },
    { subject: "Mathematics", level: "Grades 11–12", paid: true, amount: 2600, urgency: true, location: "Mumbai", desc: "Calculus and vectors — JEE-oriented teaching needed.", image: "https://images.unsplash.com/photo-1509228468518-180dd4144904?w=800&h=600&fit=crop" },
];

const QUALIFICATIONS = [
    { degree: "B.Ed", institution: "Delhi University", year: 2015 },
    { degree: "M.Sc Mathematics", institution: "IIT Bombay", year: 2012 },
    { degree: "M.A. English", institution: "Jadavpur University", year: 2010 },
    { degree: "Ph.D Physics", institution: "TIFR Mumbai", year: 2018 },
    { degree: "M.Sc Chemistry", institution: "University of Madras", year: 2014 },
    { degree: "B.Ed + M.Sc Biology", institution: "Mumbai University", year: 2016 },
    { degree: "M.Tech Computer Science", institution: "IIT Delhi", year: 2019 },
    { degree: "M.A. History", institution: "Calcutta University", year: 2011 },
];

async function seedRealData() {
    try {
        await mongoose.connect(env.MONGODB_URI);
        console.log("[SEED] Connected to MongoDB\n");

        // Clean existing non-admin users and their data
        await User.deleteMany({ role: { $ne: UserRole.SUPER_ADMIN } });
        await Institution.deleteMany({});
        await Educator.deleteMany({});
        await Posting.deleteMany({});
        await Application.deleteMany({});
        console.log("[CLEAR] Removed all non-admin data\n");

        const institutionIds: mongoose.Types.ObjectId[] = [];
        const educatorUserIds: mongoose.Types.ObjectId[] = [];
        const postingIds: mongoose.Types.ObjectId[] = [];

        // ============ CREATE INSTITUTIONS ============
        console.log("--- Creating Institutions ---");
        for (const instData of INSTITUTIONS) {
            const passwordHash = await argon2.hash(instData.password, {
                type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 4,
            });

            const user = await User.create({
                name: instData.name,
                email: instData.email,
                passwordHash,
                role: UserRole.INSTITUTION_ADMIN,
                verificationStatus: VerificationStatus.APPROVED,
            });

            const inst = await Institution.create({
                userId: user._id,
                institutionName: instData.inst.name,
                type: instData.inst.type,
                regNumber: instData.inst.reg,
                verifiedBadges: ["ID Verified"],
                address: {
                    line1: `${instData.inst.name}`,
                    city: instData.inst.city,
                    state: ["New Delhi", "Delhi University", "Delhi"].includes(instData.inst.city) ? "Delhi" :
                        instData.inst.city === "Kolkata" ? "West Bengal" :
                            instData.inst.city === "Mumbai" ? "Maharashtra" :
                                instData.inst.city === "Gurugram" ? "Haryana" :
                                    instData.inst.city === "Chennai" ? "Tamil Nadu" : "Delhi",
                    pincode: "110001",
                },
            });
            institutionIds.push(inst._id as mongoose.Types.ObjectId);
            console.log(`  ✅ ${instData.inst.name} (${instData.email})`);
        }

        // ============ CREATE EDUCATORS ============
        console.log("\n--- Creating Educators ---");
        for (const edData of EDUCATORS) {
            const passwordHash = await argon2.hash(edData.password, {
                type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 4,
            });

            const user = await User.create({
                name: edData.name,
                email: edData.email,
                passwordHash,
                role: UserRole.EDUCATOR,
                verificationStatus: VerificationStatus.APPROVED,
            });

            const randomQuals = QUALIFICATIONS
                .sort(() => Math.random() - 0.5)
                .slice(0, Math.floor(Math.random() * 3) + 1);

            const educator = await Educator.create({
                userId: user._id,
                subjects: edData.subjects,
                qualifications: randomQuals.map((q) => ({ ...q, year: q.year - Math.floor(Math.random() * 3) })),
                experienceYears: edData.exp,
                verifiedBadges: ["ID Verified", Math.random() > 0.5 ? "Credential Verified" : ""].filter(Boolean),
            });
            educatorUserIds.push(user._id as mongoose.Types.ObjectId);
            console.log(`  ✅ ${edData.name} — ${edData.subjects.join(", ")} (${edData.exp} yrs)`);
        }

        // ============ CREATE POSTINGS ============
        console.log("\n--- Creating Postings ---");
        for (let i = 0; i < POSTING_TEMPLATES.length; i++) {
            const tmpl = POSTING_TEMPLATES[i];
            const instIdx = i % institutionIds.length;

            const today = new Date();
            const startDate = new Date(today);
            startDate.setDate(today.getDate() + Math.floor(Math.random() * 10) + 1);

            const endDate = new Date(startDate);
            const duration = Math.floor(Math.random() * 14) + 1;
            endDate.setDate(startDate.getDate() + duration);

            const posting = await Posting.create({
                institutionId: institutionIds[instIdx],
                institutionName: INSTITUTIONS[instIdx].inst.name,
                subject: tmpl.subject,
                level: tmpl.level,
                startDate,
                endDate,
                isSingleDay: duration === 1,
                paid: tmpl.paid,
                amount: tmpl.paid ? tmpl.amount : undefined,
                urgency: tmpl.urgency,
                description: tmpl.desc,
                location: tmpl.location,
                image: tmpl.image,
                status: PostingStatus.OPEN,
            });
            postingIds.push(posting._id as mongoose.Types.ObjectId);
            console.log(`  ✅ ${tmpl.subject} @ ${INSTITUTIONS[instIdx].inst.name} (${tmpl.paid ? "₹" + tmpl.amount : "Volunteer"})${tmpl.urgency ? " 🔴URGENT" : ""}`);
        }

        // ============ CREATE APPLICATIONS ============
        console.log("\n--- Creating Applications ---");
        let appCount = 0;
        for (let i = 0; i < postingIds.length; i++) {
            const numApplicants = Math.floor(Math.random() * 3) + 1;
            const shuffled = [...educatorUserIds].sort(() => Math.random() - 0.5);
            const instIdx = i % institutionIds.length;

            for (let j = 0; j < Math.min(numApplicants, shuffled.length); j++) {
                const status = j === 0 && Math.random() > 0.6
                    ? ApplicationStatus.ACCEPTED
                    : [ApplicationStatus.PENDING, ApplicationStatus.SHORTLISTED][Math.floor(Math.random() * 2)];

                if (status === ApplicationStatus.ACCEPTED) {
                    // Close the posting if accepted
                    await Posting.findByIdAndUpdate(postingIds[i], { status: PostingStatus.FILLED });
                }

                await Application.create({
                    postingId: postingIds[i],
                    educatorId: shuffled[j],
                    institutionId: institutionIds[instIdx],
                    status,
                    message: [
                        "I have extensive experience teaching this subject and would love to help.",
                        "Available for the full duration. Happy to do a demo class.",
                        "I've taught this curriculum before at another school.",
                        "Flexible with the schedule and can start immediately.",
                    ][Math.floor(Math.random() * 4)],
                });
                appCount++;
            }
        }
        console.log(`  ✅ ${appCount} applications created`);

        console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("🎉 REAL DATA SEEDED SUCCESSFULLY!");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log(`  ${INSTITUTIONS.length} institutions`);
        console.log(`  ${EDUCATORS.length} educators`);
        console.log(`  ${POSTING_TEMPLATES.length} postings`);
        console.log(`  ${appCount} applications`);
        console.log("\nTest Accounts (all approved):");
        console.log("  test123@gmail.com         / test@123      (Institution Admin)");
        console.log("  principal@dpsrkp.in       / dps12345      (DPS RK Puram)");
        console.log("  admin@sxcs.edu.in         / xaviers123    (St. Xavier's)");
        console.log("  principal@ramjas.du.ac.in / ramjas123     (Ramjas College)");
        console.log("\n  ajaykandhare12@gmail.com  / ajay@#1205    (Educator)");
        console.log("  priya.sharma@gmail.com    / priya@123     (Educator)");
        console.log("  rahul.verma@gmail.com     / rahul@123     (Educator)");
        console.log("  ananya.iyer@gmail.com     / ananya@123    (Educator)");
        console.log("  vikram.singh@gmail.com    / vikram@123    (Educator)");
        console.log("  kavita.desai@gmail.com    / kavita@123    (Educator)");
        console.log("  arun.nair@gmail.com       / arun@123      (Educator)");
        console.log("  meera.patel@gmail.com     / meera@123     (Educator)");
        console.log("\n  admin@subhive.in          / Haru@3103     (Super Admin)");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error("[SEED] Error:", error);
        process.exit(1);
    }
}

seedRealData();
