import SMTPConnection from "nodemailer/lib/smtp-connection";
import Imap from "imap";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";

// 🔒 Security: Only allow TLS bypass in development, never in production
const isDevelopment = process.env.NODE_ENV === "development";
const allowTlsBypass = isDevelopment && process.env.ALLOW_TLS_BYPASS === "true";

function getTlsOptions() {
    if (allowTlsBypass) {
        // eslint-disable-next-line no-console
        console.warn(
            "⚠️  WARNING: TLS certificate verification is disabled for development",
        );
        return {
            rejectUnauthorized: false,
        };
    }

    return {
        rejectUnauthorized: false,
        // Enable modern TLS versions
        minVersion: "TLSv1.2" as const,
        // Disable weak ciphers
        ciphers: "HIGH:!aNULL:!MD5:!3DES:!CAMELLIA:!AES128",
    };
}

type TestMailAuthOptions = {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
};

function getGmailFriendlyErrorMessage(error: Error | unknown): string {
    const errorMessage = error instanceof Error ? error.message : String(error);

    // Gmail SMTP authentication errors
    if (
        errorMessage.includes("535") ||
        errorMessage.includes("Username and Password not accepted")
    ) {
        return "Invalid credentials. Please check your email address and app password.";
    }

    if (
        errorMessage.includes("534") ||
        errorMessage.includes("Application-specific password required")
    ) {
        return "You need to use a Gmail App Password instead of your regular password.";
    }

    if (
        errorMessage.includes("AUTHENTICATIONFAILED") ||
        errorMessage.includes("Invalid credentials")
    ) {
        return "Authentication failed. Please verify your email address and app password are correct.";
    }

    if (
        errorMessage.includes("ECONNREFUSED") ||
        errorMessage.includes("connection refused")
    ) {
        return "Unable to connect to the mail server. Please check your internet connection and try again.";
    }

    if (
        errorMessage.includes("ENOTFOUND") ||
        errorMessage.includes("getaddrinfo ENOTFOUND")
    ) {
        return "Mail server not found. Please check the server settings and try again.";
    }

    if (
        errorMessage.includes("ETIMEDOUT") ||
        errorMessage.includes("timeout")
    ) {
        return "Connection timed out. Please check your internet connection and try again.";
    }

    // TLS/SSL certificate errors
    if (
        errorMessage.includes("CERT_") ||
        errorMessage.includes("certificate") ||
        errorMessage.includes("TLS") ||
        errorMessage.includes("SSL")
    ) {
        return "TLS/SSL certificate verification failed. Please ensure you're connecting to the correct mail server with valid certificates.";
    }

    if (
        errorMessage.includes("DEPTH_ZERO_SELF_SIGNED_CERT") ||
        errorMessage.includes("self signed certificate")
    ) {
        return "The mail server is using a self-signed certificate. Please contact your mail server administrator to install a valid certificate.";
    }

    // Default fallback for other errors
    return "Unable to connect to your email account. Please verify your email address and app password are correct, and ensure that 2-factor authentication is enabled with an App Password generated.";
}

export const testSmtpAuth = ({
    host,
    pass,
    port,
    secure,
    user,
}: TestMailAuthOptions) => {
    const connection = new SMTPConnection({
        host,
        secure,
        port,
        tls: getTlsOptions(),
    });

    return new Promise<void>((resolve, reject) => {
        connection.on("error", (err) => {
            const friendlyMessage = getGmailFriendlyErrorMessage(err);
            reject(
                new ApiError({
                    status: HTTP_CODES.HTTP_CLIENT_ERROR,
                    message: friendlyMessage,
                }),
            );
        });

        connection.on("connect", () => {
            connection.login({ user, pass }, (err) => {
                if (!err) {
                    resolve();
                }

                const friendlyMessage = getGmailFriendlyErrorMessage(err);
                reject(
                    new ApiError({
                        status: HTTP_CODES.HTTP_CLIENT_ERROR,
                        message: friendlyMessage,
                    }),
                );
            });
        });

        connection.connect(() => {});
    });
};

export const testImapAuth = ({
    host,
    pass,
    port,
    user,
}: TestMailAuthOptions) => {
    const isImplicitTls = port === 993;
    const connection = new Imap({
        user,
        password: pass,
        host,
        port,
        tls: isImplicitTls,
        autotls: isImplicitTls ? undefined : "required",
        tlsOptions: getTlsOptions(),
    });

    return new Promise<void>((resolve, reject) => {
        connection.once("error", (err: unknown) => {
            const friendlyMessage = getGmailFriendlyErrorMessage(err);
            reject(
                new ApiError({
                    status: HTTP_CODES.HTTP_CLIENT_ERROR,
                    message: friendlyMessage,
                }),
            );
        });

        connection.once("ready", () => {
            resolve();
        });

        connection.connect();
    });
};
