import { CallSite } from "callsite";
import winston from "winston";
import config from "@/server/config";
import fastRedact from "fast-redact";

function errorReplacer(_key: string, value: unknown) {
    if (value instanceof Error) {
        return { message: value.message, stack: value.stack };
    }
    return value;
}

const getFileName = (line: CallSite): string | undefined => {
    return line.getFileName() || line.getEvalOrigin();
};

const isNotBoilerplateLine = (line?: CallSite) => {
    if (!line) {
        return false;
    }
    const fileName = getFileName(line);
    if (!fileName) {
        return false;
    }
    return (
        line &&
        fileName.indexOf("/utils/log.ts") < 0 &&
        fileName.indexOf("/node_modules/") < 0
    );
};

const redact = fastRedact({
    // TODO: think of a better way to censor sensitive data
    paths: [
        "password",
        "*.password",
        "*.*.password",
        "*.*.*.password",
        "*.*.*.*.password",
        "smtpPassword",
        "*.smtpPassword",
        "*.*.smtpPassword",
        "*.*.*.smtpPassword",
        "*.*.*.*.smtpPassword",
        "imapPassword",
        "*.imapPassword",
        "*.*.imapPassword",
        "*.*.*.imapPassword",
        "*.*.*.*.imapPassword",
    ],
    censor: "********",
    serialize: false,
});

const isPlainObject = (v: unknown): v is Record<string, unknown> => {
    return Object.prototype.toString.call(v) === "[object Object]";
};

const shallowClone = (
    src: Record<PropertyKey, unknown>,
): Record<PropertyKey, unknown> => {
    const out: Record<PropertyKey, unknown> = {};
    for (const key of Reflect.ownKeys(src)) {
        const value = src[key as keyof typeof src] as unknown;
        if (Array.isArray(value)) {
            out[key] = value.map((el) => (isPlainObject(el) ? { ...el } : el));
        } else if (isPlainObject(value)) {
            out[key] = { ...value };
        } else {
            out[key] = value;
        }
    }
    return out;
};

const redactSensitive = winston.format(function (info) {
    const cloned = shallowClone(
        info as unknown as Record<PropertyKey, unknown>,
    );
    redact(cloned as unknown as Record<string, unknown>);
    return cloned as unknown as typeof info;
});

const pickCallerFrame = (callSites: CallSite[]): CallSite | undefined => {
    const blockedPathSubstrings = [
        "/utils/log.ts",
        "/node_modules/",
        "/.next/",
        "/next/",
        "webpack-internal://",
        "(rsc)/",
        "node:",
        "internal/",
    ];
    const blockedFunctionNames = new Set(["transform", "Object.transform"]);
    const preferredPathSubstrings = ["/src/", "/server/", "/app/src/"];

    const candidates: CallSite[] = [];
    for (const cs of callSites) {
        const name = getFileName(cs);
        if (!name) {
            continue;
        }
        const fn = cs.getFunctionName() ?? cs.getMethodName() ?? "";
        if (blockedFunctionNames.has(fn)) {
            continue;
        }
        let isBlocked = false;
        for (const b of blockedPathSubstrings) {
            if (name.indexOf(b) >= 0) {
                isBlocked = true;
                break;
            }
        }
        if (!isBlocked) {
            candidates.push(cs);
        }
    }

    for (const cs of candidates) {
        const name = getFileName(cs) ?? "";
        for (const p of preferredPathSubstrings) {
            if (name.indexOf(p) >= 0) {
                return cs;
            }
        }
    }

    return candidates[0] ?? callSites[0];
};

const cleanFileName = (name: string): string => {
    return name
        .replace(/^webpack-internal:\/\/\(rsc\)\//, "")
        .replace(/^file:\/\//, "");
};

const formatFunctionCallerOrigin = winston.format(function (info) {
    const oldStackTrace = Error.prepareStackTrace;

    try {
        const err = new Error();
        if (typeof Error.captureStackTrace === "function") {
            Error.captureStackTrace(
                err,
                formatFunctionCallerOrigin as unknown as Function,
            );
        }
        Error.prepareStackTrace = (_, structuredStackTrace) =>
            structuredStackTrace;

        const callSites = (err.stack as unknown as CallSite[]).filter(
            isNotBoilerplateLine,
        ) as CallSite[];

        if (callSites.length === 0) {
            return info;
        }

        const callSite = pickCallerFrame(callSites) ?? callSites[0];
        const rawFileName = getFileName(callSite) ?? "Unknown file";
        const fileName = cleanFileName(rawFileName);
        const lineNumber = callSite.getLineNumber();
        const functionName =
            callSite.getFunctionName() ??
            callSite.getMethodName() ??
            "anonymous";
        info.location = `${fileName}:${lineNumber}`;
        info.function = functionName;

        return info;
    } finally {
        Error.prepareStackTrace = oldStackTrace;
    }
});

const transports: winston.transport[] = [
    new winston.transports.Console({
        format: winston.format.simple(),
    }),
];
const normalizeErrors = winston.format((info) => {
    if (info?.error && info?.error instanceof Error) {
        info.error = {
            message: info.error.message,
            name: info.error.name,
            stack: info.error.stack,
        };
    }
    return info;
});

const logger = winston.createLogger({
    level: config.winston.LOG_LEVEL,
    format: winston.format.combine(
        redactSensitive(),
        normalizeErrors(),
        winston.format.errors({ stack: true }),
        winston.format.json({ replacer: errorReplacer }),
        winston.format.timestamp(),
        formatFunctionCallerOrigin(),
    ),
    defaultMeta: {},
    transports: transports,
});

export default logger;
