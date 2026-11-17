import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
    test: {
        globals: true,
    },
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
            "@instasdr/db": path.resolve(__dirname, "../../db/src"),
            "@instasdr/prompts": path.resolve(__dirname, "../../prompts/src"),
        },
    },
});
