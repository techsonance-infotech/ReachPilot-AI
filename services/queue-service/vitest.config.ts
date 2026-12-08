import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
    test: {
        globals: true,
    },
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
            "@reachpilot-ai/db": path.resolve(__dirname, "../../db/src"),
            "@reachpilot-ai/prompts": path.resolve(__dirname, "../../prompts/src"),
        },
    },
});
