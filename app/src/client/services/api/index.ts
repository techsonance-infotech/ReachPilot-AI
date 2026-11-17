import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { toast } from "react-hot-toast";
import { redirect } from "next/navigation";
import config from "@/config";
import { z } from "zod";

const apiClient = axios.create({
    baseURL: "/api",
});

apiClient.interceptors.request.use(function (config) {
    if (config.data && config.data instanceof FormData) {
        config.headers["Content-Type"] = "multipart/form-data";
    } else if (config.data) {
        config.headers["Content-Type"] = "application/json";
    }
    return config;
});

apiClient.interceptors.response.use(
    function (response) {
        return response.data;
    },
    function (error) {
        let message = "";
        let validationErrors: z.ZodIssue[] = [];

        if (error.response?.status === 401) {
            // User not auth, ask to re login
            toast.error("Please login");
            // Sends the user to the login page
            redirect(config.auth.loginUrl);
        } else if (error.response?.status === 403) {
            message =
                error?.response?.data?.message ||
                "You haven't got sufficient rights to perform this action";
        } else {
            message =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "An unknown error has occurred";
            validationErrors = error?.response?.data?.validationErrors ?? [];
        }

        error.message =
            typeof message === "string" ? message : JSON.stringify(message);
        error.validationErrors = validationErrors;

        return Promise.reject(error);
    },
);

export default apiClient as Omit<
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
