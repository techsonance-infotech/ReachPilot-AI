import readline from "node:readline";
import { stdin as input, stdout as output } from "node:process";
import dotenv from "dotenv";
import path from "node:path";

export type RunScriptOptions<EnvKeys extends readonly string[] = string[]> = {
    env: Record<EnvKeys[number], string>;
};

dotenv.config();

async function waitForEnter(prompt: string) {
    const rl = readline.createInterface({ input, output });

    return new Promise<void>((resolve) => {
        rl.question(prompt, () => {
            rl.close();
            resolve();
            rl.close();
        });
    });
}

waitForEnter(
    `You're running the following script: ${process.argv[2]}\n
You're using the following Supabase project: ${process.env.SUPABASE_URL?.match(/\/\/([^:]+)/)?.[1] || process.env.SUPABASE_URL?.match(/^([^.]+)/)?.[1] || process.env.SUPABASE_URL}
    
Press enter to continue...`,
).then(() => {
    const scriptPath = path.join(__dirname, "..", "..", process.argv[2]);
    import(scriptPath).then(async (module) => {
        try {
            const ENV = module.ENV;
            if (Array.isArray(ENV)) {
                const env = {};
                for (const key of ENV) {
                    await new Promise<void>((resolve) => {
                        if (process.env[key]) {
                            console.log(
                                `Using existing env var from .env for ${key}: ${process.env[key]}`,
                            );
                            env[key] = process.env[key];
                            resolve();
                            return;
                        }

                        const rl = readline.createInterface({ input, output });

                        rl.question(
                            `Enter value for environment variable ${key}: `,
                            (answer) => {
                                env[key] = answer.trim();
                                rl.close();
                                resolve();
                            },
                        );
                    });
                }
                await module.default({ env });
            } else {
                await module.default();
            }

            process.exit(0);
        } catch (error) {
            console.error(error);
            process.exit(1);
        }
    });
});
