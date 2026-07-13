import { create } from "zustand";
import { persist } from "zustand/middleware";
import { UserRole, VerificationStatus } from "@subhive/shared-types";

interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    verificationStatus: VerificationStatus;
    profilePhoto?: string;
}

interface AuthState {
    user: AuthUser | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isVerified: boolean;
    setAuth: (user: AuthUser, accessToken: string) => void;
    setTokens: (accessToken: string) => void;
    refreshUser: () => Promise<boolean>;
    logout: () => void;
}

export const useAuth = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isVerified: false,

            setAuth: (user: AuthUser, accessToken: string) => {
                set({
                    user,
                    accessToken,
                    isAuthenticated: true,
                    isVerified:
                        user.verificationStatus ===
                        VerificationStatus.APPROVED ||
                        user.role === UserRole.SUPER_ADMIN,
                });
            },

            setTokens: (accessToken: string) => {
                set({ accessToken });
            },

            refreshUser: async () => {
                const state = get();
                if (!state.accessToken) return false;

                try {
                    const res = await fetch("/api/auth/me", {
                        headers: {
                            Authorization: `Bearer ${state.accessToken}`,
                        },
                        credentials: "include",
                    });

                    if (!res.ok) return false;

                    const data = await res.json();
                    if (!data.success) return false;

                    const freshUser = data.data.user;
                    const currentUser = state.user;

                    // Update store with fresh data
                    set({
                        user: {
                            id: freshUser.id,
                            name: freshUser.name,
                            email: freshUser.email,
                            role: freshUser.role,
                            verificationStatus: freshUser.verificationStatus,
                            profilePhoto: freshUser.profilePhoto,
                        },
                        isAuthenticated: true,
                        isVerified:
                            freshUser.verificationStatus === "approved" ||
                            freshUser.role === "super_admin",
                    });

                    // Return true if status changed
                    return (
                        !currentUser ||
                        currentUser.verificationStatus !==
                        freshUser.verificationStatus
                    );
                } catch {
                    return false;
                }
            },

            logout: () => {
                set({
                    user: null,
                    accessToken: null,
                    isAuthenticated: false,
                    isVerified: false,
                });
            },
        }),
        {
            name: "subhive-auth",
            partialize: (state) => ({
                user: state.user,
                accessToken: state.accessToken,
                isAuthenticated: state.isAuthenticated,
                isVerified: state.isVerified,
            }),
        }
    )
);