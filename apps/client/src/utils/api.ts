import { useAuth } from "../hooks/useAuth";

const BASE = "/api";

async function refreshAccessToken(): Promise<string | null> {
    try {
        const res = await fetch(`${BASE}/auth/refresh`, {
            method: "POST",
            credentials: "include",
        });
        const data = await res.json();
        if (data.success && data.data?.accessToken) {
            return data.data.accessToken;
        }
        return null;
    } catch {
        return null;
    }
}

export async function apiFetch<T = any>(
    path: string,
    options: RequestInit = {}
): Promise<{ success: boolean; message?: string; data?: T; page?: number; limit?: number; total?: number; totalPages?: number }> {
    const { accessToken, setTokens, logout } = useAuth.getState();

    const headers: Record<string, string> = {
        ...(options.headers as Record<string, string>),
    };

    if (!(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
    }

    let res = await fetch(`${BASE}${path}`, {
        ...options,
        headers,
        credentials: "include",
    });

    // If 401, try refreshing the token
    if (res.status === 401 && accessToken) {
        const newToken = await refreshAccessToken();
        if (newToken) {
            setTokens(newToken);
            headers["Authorization"] = `Bearer ${newToken}`;
            res = await fetch(`${BASE}${path}`, {
                ...options,
                headers,
                credentials: "include",
            });
        } else {
            logout();
            throw new Error("Session expired. Please log in again.");
        }
    }

    return res.json();
}