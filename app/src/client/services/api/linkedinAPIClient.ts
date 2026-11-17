"use client";

import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from "axios";
import { jwtDecode } from "jwt-decode";
import Cookies from "js-cookie";
import { createSupabaseClient } from "../supabase";

declare module "axios" {
    interface AxiosRequestConfig {
        skipInterceptor?: boolean;
        skipRetry?: boolean;
    }
}

const API_BASE_URL = "/api/linkedin/proxy";

const liApiClient = axios.create({
    baseURL: API_BASE_URL,
});

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

// Helper to refresh token
const registerUser = async (clientId: string) => {
    try {
        const response = await liApiClient.post(
            "/v1/auth/register",
            {
                clientId,
                password: clientId,
            },
            {
                skipInterceptor: true,
            },
        );
        return response.data;
    } catch (_) {
        return null;
    }
};

const refreshToken = async (): Promise<string | null> => {
    if (isRefreshing && refreshPromise) {
        return refreshPromise;
    }

    isRefreshing = true;
    refreshPromise = (async (): Promise<string | null> => {
        try {
            const supabase = createSupabaseClient();
            const { data } = await supabase.auth.getUser();
            const clientId = data?.user?.id;

            // Attempt to log in
            let response;
            try {
                response = await liApiClient.post(
                    "/v1/auth/login",
                    {
                        clientId,
                        password: clientId,
                    },
                    {
                        skipInterceptor: true,
                    },
                );
            } catch (error) {
                if (
                    error instanceof AxiosError &&
                    error.response?.status === 400 &&
                    error.response.data.errors.message === "User not found"
                ) {
                    if (clientId) {
                        const registerData = await registerUser(clientId);
                        if (registerData) {
                            response = await liApiClient.post(
                                "/v1/auth/login",
                                {
                                    clientId,
                                    password: clientId,
                                },
                                {
                                    skipInterceptor: true,
                                },
                            );
                        } else {
                            throw new Error("Registration failed");
                        }
                    }
                } else {
                    throw error;
                }
            }

            const newToken = response?.data?.token;
            if (typeof newToken === "string" && newToken.length > 0) {
                Cookies.set("linkedinToken", newToken);
            } else {
                // If token is invalid, remove any existing token
                Cookies.remove("linkedinToken");
            }

            const sessionId = response?.data?.sessionId;
            if (sessionId) {
                localStorage.setItem("x-session-id", sessionId);
            }

            return newToken;
        } catch (_) {
            return null;
        } finally {
            isRefreshing = false;
            refreshPromise = null;
        }
    })();

    return refreshPromise;
};

// Request interceptor to check token validity
liApiClient.interceptors.request.use(
    async function (config) {
        if (config.skipInterceptor) {
            return config;
        }

        let token = Cookies.get("linkedinToken");
        if (!token) {
            // If no token exists, try to get one through registration/login flow
            const refreshedToken = await refreshToken();
            if (refreshedToken) {
                token = refreshedToken;
            }
        } else {
            const decodedToken: { exp: number } = jwtDecode(token);
            const isTokenExpired = decodedToken.exp * 1000 < Date.now();
            const isTokenExpiringSoon =
                decodedToken.exp * 1000 - Date.now() < 5 * 60 * 1000; // 5 minutes buffer

            if (isTokenExpired || isTokenExpiringSoon) {
                const refreshedToken = await refreshToken();
                if (refreshedToken) {
                    token = refreshedToken;
                }
            }
        }

        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (timezone) {
            config.headers["x-timezone"] = timezone;
        }
        const sessionId = localStorage.getItem("x-session-id");
        if (sessionId) {
            config.headers["x-session-id"] = sessionId;
        }
        return config;
    },
    function (error) {
        return Promise.reject(error);
    },
);

// Response interceptor for additional handling
liApiClient.interceptors.response.use(
    function (response) {
        if (response.config.skipInterceptor) {
            return response;
        }

        const sessionId = response.headers["x-session-id"];
        if (sessionId) {
            localStorage.setItem("x-session-id", sessionId);
        }

        return response.data;
    },
    async function (error) {
        // Handle 401 Unauthorized error
        if (error.response?.status === 401 && !error.config?.skipRetry) {
            // Remove existing token and session
            Cookies.remove("linkedinToken");
            localStorage.removeItem("x-session-id");

            // Get new token
            const newToken = await refreshToken();
            if (typeof newToken === "string" && newToken.length > 0) {
                // Retry the original request with new token
                const retryConfig = {
                    ...error.config,
                    skipRetry: true, // Prevent infinite retry loop
                    headers: {
                        ...error.config.headers,
                        Authorization: `Bearer ${newToken}`,
                    },
                };
                return liApiClient(retryConfig);
            }
        }

        if (
            error.response?.data?.errors &&
            Array.isArray(error?.response?.data?.errors)
        ) {
            const hasExpiredTokenError = error.response.data.errors.some(
                (errorItem: { message?: string }) => {
                    const message = errorItem?.message || "";
                    return message.includes("exp");
                },
            );

            if (hasExpiredTokenError) {
                Cookies.remove("linkedinToken");
                localStorage.removeItem("x-session-id");
            }
        }

        return Promise.reject(error);
    },
);

export default liApiClient as Omit<
    AxiosInstance,
    "request" | "get" | "delete" | "head" | "post" | "put" | "patch"
> & {
    request<ResponseBody = unknown, RequestBody = unknown>(
        config: AxiosRequestConfig<RequestBody>,
    ): Promise<ResponseBody>;
    get<ResponseBody = unknown, RequestBody = unknown>(
        url: string,
        config?: AxiosRequestConfig<RequestBody>,
    ): Promise<ResponseBody>;
    delete<ResponseBody = unknown, RequestBody = unknown>(
        url: string,
        config?: AxiosRequestConfig<RequestBody>,
    ): Promise<ResponseBody>;
    head<ResponseBody = unknown, RequestBody = unknown>(
        url: string,
        config?: AxiosRequestConfig<RequestBody>,
    ): Promise<ResponseBody>;
    post<ResponseBody = unknown, RequestBody = unknown>(
        url: string,
        data?: RequestBody,
        config?: AxiosRequestConfig<RequestBody>,
    ): Promise<ResponseBody>;
    put<ResponseBody = unknown, RequestBody = unknown>(
        url: string,
        data?: RequestBody,
        config?: AxiosRequestConfig<RequestBody>,
    ): Promise<ResponseBody>;
    patch<ResponseBody = unknown, RequestBody = unknown>(
        url: string,
        data?: RequestBody,
        config?: AxiosRequestConfig<RequestBody>,
    ): Promise<ResponseBody>;
};
