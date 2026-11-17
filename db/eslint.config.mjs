import globals from "globals";
import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";

export default tseslint.config(
    { files: ["**/*.{js,mjs,cjs,ts}"] },
    { languageOptions: { globals: globals.node } },
    { ignores: ["dist/*", "node_modules/*"] },
    eslint.configs.recommended,
    prettier,
    ...tseslint.configs.recommended,
    {
        rules: {
            "no-unused-vars": "off",
            "react/no-unescaped-entities": "off",
            "@next/next/no-img-element": "off",
            curly: "error",
            "@typescript-eslint/no-unused-vars": [
                "warn",
                {
                    args: "all",
                    argsIgnorePattern: "^_",
                    caughtErrors: "all",
                    caughtErrorsIgnorePattern: "^_",
                    destructuredArrayIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                },
            ],
        },
    },
);
