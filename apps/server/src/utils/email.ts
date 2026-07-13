import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
    },
});

export async function sendEmail(to: string, subject: string, html: string) {
    if (!env.SMTP_USER) return; // Skip if not configured
    try {
        await transporter.sendMail({
            from: `"SubHive" <${env.SMTP_USER}>`,
            to,
            subject,
            html,
        });
    } catch (e) {
        console.error("[EMAIL] Failed to send:", e);
    }
}