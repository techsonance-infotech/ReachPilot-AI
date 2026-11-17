/* eslint-disable @typescript-eslint/no-require-imports */
const { knex } = require("knex");
const { updateTypes } = require("knex-types");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");
dotenv.config();

if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set");
    process.exit(1);
}

const db = knex(process.env.DATABASE_URL);

// 🔒 Security: Define allowed directories for type generation
const ALLOWED_DIRECTORIES = [
    "src/types",
    "types",
    "db/types",
    "generated",
    "output",
];

// 🔒 Security: Validate and sanitize the output file path
const validateAndSanitizePath = (rawFilePath) => {
    if (!rawFilePath) {
        console.error("Output file path is required");
        process.exit(1);
    }

    // Resolve the path to get absolute path and normalize it
    const resolvedPath = path.resolve(rawFilePath);
    const normalizedPath = path.normalize(resolvedPath);

    // 🔒 Security: Ensure the file has a .ts extension
    if (!normalizedPath.endsWith(".ts")) {
        console.error("Output file must have a .ts extension");
        process.exit(1);
    }

    // 🔒 Security: Ensure the file is within the current working directory or a subdirectory
    const cwd = process.cwd();
    if (!normalizedPath.startsWith(cwd)) {
        console.error(
            "Output file path must be within the current working directory",
        );
        console.error(`Current directory: ${cwd}`);
        console.error(`Attempted path: ${normalizedPath}`);
        process.exit(1);
    }

    // 🔒 Security: Check for path traversal attempts
    if (normalizedPath.includes("..") || normalizedPath.includes("~")) {
        console.error(
            "Path traversal detected. Output file path contains forbidden characters",
        );
        process.exit(1);
    }

    // 🔒 Security: Additional validation - ensure path contains allowed directory patterns
    const relativePath = path.relative(cwd, normalizedPath);
    const hasAllowedDirectory = ALLOWED_DIRECTORIES.some(
        (dir) => relativePath.includes(dir) || relativePath.startsWith(dir),
    );

    if (!hasAllowedDirectory) {
        console.error("Output file path must be in an allowed directory");
        console.error(`Allowed directories: ${ALLOWED_DIRECTORIES.join(", ")}`);
        console.error(`Attempted path: ${relativePath}`);
        process.exit(1);
    }

    return normalizedPath;
};

// 🔒 Security: Get and validate the file path from command line arguments
const rawFilePath = process.argv[2];
const validatedFilePath = validateAndSanitizePath(rawFilePath);

// 🔒 Security: Ensure the output directory exists and is writable
const outputDir = path.dirname(validatedFilePath);
if (!fs.existsSync(outputDir)) {
    try {
        fs.mkdirSync(outputDir, { recursive: true });
    } catch (error) {
        console.error(`Failed to create output directory: ${outputDir}`, error);
        process.exit(1);
    }
}

// 🔒 Security: Use the validated file path for all operations
// The validatedFilePath is now guaranteed to be safe and within allowed directories
updateTypes(db, { output: validatedFilePath })
    .then(async () => {
        const replacements = {
            "110 =": '"1-10" =',
            "1150 =": '"11-50" =',
            "51100 =": '"51-100" =',
            "101500 =": '"101-500" =',
            "5011000 =": '"501-1000" =',
            "10015000 =": '"1001-5000" =',
            "5000 =": '"5000+" =',
        };

        // 🔒 Security: Use validated file path for reading (safe after validation)
        let content = await fs.promises.readFile(validatedFilePath, "utf8");

        content = Object.entries(replacements).reduce(
            (acc, [from, to]) => acc.replace(from, to),
            content,
        );

        // 🔒 Security: Use validated file path for writing (safe after validation)
        await fs.promises.writeFile(validatedFilePath, content);
        console.log(`✅ Types generated successfully at: ${validatedFilePath}`);
    })
    .catch((err) => {
        console.error("Failed to generate types:", err);
        process.exit(1);
    });
