import apiClient from "@/client/services/api";
import { LogBody, logLevel, LogLevel } from "@/common/models/api/log";

function createLogFunction(level: LogLevel) {
    return async (message: string, meta?: Record<string, unknown>) => {
        try {
            const response = await apiClient.post<unknown, LogBody>("/logs", {
                log_level: level,
                message,
                meta,
            });
            return response;
        } catch (_error) {
            // If there's an error with logging, we don't care about that
        }
    };
}

const log = {
    debug: createLogFunction(logLevel.Values.debug),
    info: createLogFunction(logLevel.Values.info),
    warn: createLogFunction(logLevel.Values.warn),
    error: createLogFunction(logLevel.Values.error),
};

export default log;
