// ============ Enums ============

export enum UserRole {
    SUPER_ADMIN = "super_admin",
    INSTITUTION_ADMIN = "institution_admin",
    EDUCATOR = "educator",
    COORDINATOR = "coordinator",
}

export enum VerificationStatus {
    PENDING = "pending",
    APPROVED = "approved",
    REJECTED = "rejected",
}

export enum InstitutionType {
    SCHOOL = "school",
    COLLEGE = "college",
}

export enum PostingStatus {
    OPEN = "open",
    CLOSED = "closed",
    FILLED = "filled",
    EXPIRED = "expired",
}

export enum ApplicationStatus {
    PENDING = "pending",
    SHORTLISTED = "shortlisted",
    ACCEPTED = "accepted",
    REJECTED = "rejected",
    WITHDRAWN = "withdrawn",
}

export enum EngagementStatus {
    ACTIVE = "active",
    COMPLETED = "completed",
    DISPUTED = "disputed",
    CANCELLED = "cancelled",
}

export enum PaymentStatus {
    UNPAID = "unpaid",
    FUNDED = "funded",
    RELEASED = "released",
    REFUNDED = "refunded",
}

export enum AvailabilityState {
    FREE = "free",
    BOOKED = "booked",
    TENTATIVE = "tentative",
}

// ============ User ============

export interface IUser {
    _id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    verificationStatus: VerificationStatus;
    documents: VerificationDocument[];
    profilePhoto?: string;
    phone?: string;
    rating: number;
    totalReviews: number;
    createdAt: string;
    updatedAt: string;
}

export interface VerificationDocument {
    docType: string;
    docUrl: string;
    publicId: string;
    uploadedAt: string;
}

// ============ Institution ============

export interface IInstitution {
    _id: string;
    userId: string;
    institutionName: string;
    type: InstitutionType;
    regNumber: string;
    address: {
        line1: string;
        line2?: string;
        city: string;
        state: string;
        pincode: string;
    };
    geo?: {
        lat: number;
        lng: number;
    };
    verifiedBadges: string[];
}

// ============ Educator ============

export interface IEducator {
    _id: string;
    userId: string;
    subjects: string[];
    qualifications: Qualification[];
    experienceYears: number;
    experienceLetters: VerificationDocument[];
    availability: AvailabilitySlot[];
    geo?: {
        lat: number;
        lng: number;
    };
    verifiedBadges: string[];
}

export interface Qualification {
    degree: string;
    institution: string;
    year: number;
    docUrl?: string;
}

export interface AvailabilitySlot {
    date: string;
    state: AvailabilityState;
}

// ============ Posting ============

export interface IPosting {
    _id: string;
    institutionId: string;
    institutionName: string;
    subject: string;
    level: string;
    startDate: string;
    endDate: string;
    isSingleDay: boolean;
    paid: boolean;
    amount?: number;
    urgency: boolean;
    status: PostingStatus;
    description?: string;
    location?: string;
    createdAt: string;
    updatedAt: string;
}

// ============ Application ============

export interface IApplication {
    _id: string;
    postingId: string;
    educatorId: string;
    educatorName?: string;
    status: ApplicationStatus;
    message?: string;
    createdAt: string;
    updatedAt: string;
}

// ============ Engagement ============

export interface IEngagement {
    _id: string;
    postingId: string;
    educatorId: string;
    institutionId: string;
    status: EngagementStatus;
    paymentStatus: PaymentStatus;
    startDate: string;
    endDate: string;
    createdAt: string;
    updatedAt: string;
}

// ============ Review ============

export interface IReview {
    _id: string;
    engagementId: string;
    fromUserId: string;
    fromRole: UserRole;
    toUserId: string;
    toRole: UserRole;
    rating: number;
    comment?: string;
    createdAt: string;
}

// ============ Message ============

export interface IMessage {
    _id: string;
    conversationId: string;
    senderId: string;
    text: string;
    createdAt: string;
}

export interface IConversation {
    _id: string;
    participants: string[];
    engagementId?: string;
    lastMessage?: string;
    updatedAt: string;
}

// ============ Notification ============

export interface INotification {
    _id: string;
    userId: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    link?: string;
    createdAt: string;
}

// ============ API Types ============

export interface ApiResponse<T = unknown> {
    success: boolean;
    message?: string;
    data?: T;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    institutionName?: string;
    institutionType?: InstitutionType;
    regNumber?: string;
}

export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}

export interface JwtPayload {
    sub: string;
    email: string;
    role: UserRole;
    verificationStatus: VerificationStatus;
    iat?: number;
    exp?: number;
}