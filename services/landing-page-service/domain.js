const { exec } = require("child_process");
const fs = require("fs").promises;
const util = require("util");
const dns = require("dns").promises;
const path = require("path");
const execAsync = util.promisify(exec);
const { Pool } = require("pg");
const cron = require("node-cron");
const dotenv = require("dotenv");
const { Buffer } = require("buffer");

dotenv.config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

const MAIN_DOMAIN = process.env.MAIN_DOMAIN || "vidoeshq.com";
const NGINX_CONFIG_DIR =
    process.env.NGINX_CONFIG_DIR || "/etc/nginx/conf.d/custom";
const CERTBOT_EMAIL = process.env.CERTBOT_EMAIL || "antonio@reachpilot.ai";
const CRON_SCHEDULE = process.env.CRON_SCHEDULE || "* * * * *";
const AWS_S3_BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME || "videoshq";
const EMAIL_SERVICE_URL =
    process.env.EMAIL_SERVICE_URL || "http://localhost:4000";
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN;
const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
const REACHPILOT_CONTACT_EMAIL =
    process.env.REACHPILOT_CONTACT_EMAIL || "hello@reachpilot.ai";

let isProcessing = false;
let processStartTime = 0;

// Security function to validate domain names
function validateDomain(domain) {
    if (!domain || typeof domain !== "string") {
        return false;
    }

    // Check length (domain names can't be longer than 253 characters)
    if (domain.length > 253) {
        return false;
    }

    // Check for valid domain name format
    // Allow letters, numbers, dots, and hyphens
    const domainRegex =
        /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

    if (!domainRegex.test(domain)) {
        return false;
    }

    // Additional check: no consecutive dots
    if (domain.includes("..")) {
        return false;
    }

    // Check for dangerous characters that could be used for command injection
    const dangerousChars = /[;&|`$(){}[\]<>]/;
    if (dangerousChars.test(domain)) {
        return false;
    }

    return true;
}

// Security function to escape shell arguments
function escapeShellArg(arg) {
    // Replace single quotes with '\'' and wrap in single quotes
    return "'" + arg.replace(/'/g, "'\"'\"'") + "'";
}

// 🔒 Security function to sanitize filenames for path construction
function sanitizeFilename(filename) {
    if (!filename || typeof filename !== "string") {
        throw new Error("Invalid filename");
    }

    // Remove path traversal characters and keep only safe characters
    const sanitized = filename.replace(/[^a-zA-Z0-9.-]/g, "_");

    // Ensure filename is not empty and doesn't start with dots
    if (!sanitized || sanitized.startsWith(".")) {
        throw new Error("Invalid filename after sanitization");
    }

    // Limit filename length
    if (sanitized.length > 100) {
        throw new Error("Filename too long");
    }

    return sanitized;
}

async function checkForDomains() {
    if (isProcessing) {
        console.log("Already processing domains, skipping...");
        console.log(
            `Process started at: ${processStartTime}, current time: ${new Date().toISOString()}`,
        );
        const timeSinceStart = Date.now() - processStartTime;
        if (timeSinceStart > 5 * 60 * 1000) {
            console.log(
                "Process has been running for more than 5 minutes, forcing reset...",
            );
            isProcessing = false;
        } else {
            return;
        }
    }

    isProcessing = true;
    processStartTime = Date.now();
    console.log("Starting domain check process...");

    let client;
    try {
        client = await pool.connect();
    } catch (connectionError) {
        console.error("Failed to connect to database:", connectionError);
        isProcessing = false;
        return;
    }

    let needsReload = false;

    try {
        console.log("Checking for pending and active domains...");

        const result = await client.query(
            `SELECT id, domain, workspace_id, status, renewal_date
             FROM custom_domains
             WHERE status = 'pending'
                OR (status = 'active' AND renewal_date <= NOW() + INTERVAL '1 day')`,
        );

        if (!result.rows || result.rows.length === 0) {
            console.log("No pending or active domains found");
            return;
        }

        console.log(`Found ${result.rows.length} domains to process`);

        for (const row of result.rows) {
            const processed = await processDomain(
                client,
                row.id,
                row.domain,
                row.workspace_id,
                row.status === "active", // force renewal for active ones
                row.status,
            );
            if (processed) needsReload = true;
        }
    } catch (error) {
        console.error("Error checking for domains:", error);
    } finally {
        if (needsReload) {
            console.log("Configuration changed, reloading Nginx...");
            try {
                await execAsync("sudo nginx -s reload");
                console.log("Nginx reloaded successfully.");
            } catch (nginxError) {
                console.error("Failed to reload Nginx:", nginxError);
            }
        }
        client.release();
        isProcessing = false;
        console.log("Domain check process finished.");
    }
}

async function checkDomainHealth(domain) {
    // Validate domain to prevent command injection
    if (!validateDomain(domain)) {
        console.error(`Invalid domain for health check: ${domain}`);
        return false;
    }

    try {
        const escapedDomain = escapeShellArg(domain);
        const { stdout } = await execAsync(
            `curl --max-time 20 -s -o /dev/null -w "%{http_code}" https://${escapedDomain}`,
        );
        const code = parseInt(stdout.trim(), 10);
        if (isNaN(code) || [0, 501, 502, 503].includes(code)) {
            throw new Error(`status ${stdout.trim()}`);
        }
        console.log(
            `Health check for ${domain} successful with status ${code}.`,
        );
        return true;
    } catch (error) {
        console.log(
            `Health check failed for ${domain}: ${error.message || error}`,
        );
        return false;
    }
}

async function processDomain(
    client,
    domainId,
    baseDomain,
    workspaceId,
    force = false,
    originalStatus = "pending",
) {
    const videoDomain = `v.${baseDomain}`;
    const emailSubdomain = `my.${baseDomain}`;

    try {
        console.log(
            `Processing domain: ${videoDomain} (Workspace: ${workspaceId})`,
        );

        const cnameVerification = await verifyCnameRecord(videoDomain);
        if (!cnameVerification.isValid) {
            if (force) {
                // This was an active domain that is now misconfigured. Mark as failed.
                const reason = `Active domain ${videoDomain} failed CNAME re-validation. Details: ${JSON.stringify(
                    cnameVerification.details,
                )}`;
                console.error(reason);
                const dnsInfo = await getDnsInfoForDomain(baseDomain);
                await updateDomainStatus(client, domainId, "failed");
                await sendFailureEmail(
                    client,
                    baseDomain,
                    workspaceId,
                    reason,
                    dnsInfo,
                );
            } else {
                // This is a pending domain, just skip it without failing.
                console.log(
                    `Domain ${videoDomain} does not have proper CNAME setup, skipping processing. Details: ${JSON.stringify(
                        cnameVerification.details,
                    )}`,
                );
            }
            return false;
        }

        // Configure both the app domain and email domain
        console.log(`Configuring app domain: ${videoDomain}`);
        await configureNginx(videoDomain, workspaceId);
        const certSuccess = await obtainCertificate(videoDomain, force);

        console.log(`Configuring email domain: ${emailSubdomain}`);
        await configureEmailDomain(emailSubdomain);
        const emailCertSuccess = await obtainCertificate(emailSubdomain, force);

        // Log results for both domains
        if (certSuccess) {
            console.log(
                `App domain ${videoDomain} successfully configured with SSL`,
            );
        } else {
            console.log(
                `Warning: App domain ${videoDomain} configured without SSL`,
            );
        }

        if (emailCertSuccess) {
            console.log(
                `Email domain ${emailSubdomain} successfully configured with SSL`,
            );
        } else {
            console.log(
                `Warning: Email domain ${emailSubdomain} configured without SSL`,
            );
        }

        // Only update the status based on the app domain certificate
        if (certSuccess) {
            const renewalDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
            await updateDomainStatus(client, domainId, "active", renewalDate);

            if (originalStatus === "pending") {
                await sendActivationEmail(client, baseDomain, workspaceId);
            } else {
                console.log(
                    `Domain ${baseDomain} successfully renewed. Next renewal at ${renewalDate.toISOString()}`,
                );
            }
        } else {
            const reason = `Failed to obtain SSL certificate for ${videoDomain}`;
            const dnsInfo = await getDnsInfoForDomain(baseDomain);
            await updateDomainStatus(client, domainId, "failed", null);
            await sendFailureEmail(
                client,
                baseDomain,
                workspaceId,
                reason,
                dnsInfo,
            );
        }
        return true;
    } catch (error) {
        console.error(`Error processing domains:`, error);
        const dnsInfo = await getDnsInfoForDomain(baseDomain);
        await updateDomainStatus(client, domainId, "failed", null);
        await sendFailureEmail(
            client,
            baseDomain,
            workspaceId,
            error.message,
            dnsInfo,
        );
        return false;
    }
}

async function getDnsConfig(domain) {
    const dnsConfig = {};
    const addRecords = (type, records) => {
        if (records && records.length > 0) {
            dnsConfig[type] = records;
        }
    };
    const addError = (type, error) => {
        if (error.code !== "ENODATA" && error.code !== "ENOTFOUND") {
            if (!dnsConfig.errors) dnsConfig.errors = [];
            dnsConfig.errors.push(`Error querying ${type}: ${error.message}`);
        }
    };

    try {
        addRecords("A", await dns.resolve4(domain));
    } catch (e) {
        addError("A", e);
    }
    try {
        addRecords("AAAA", await dns.resolve6(domain));
    } catch (e) {
        addError("AAAA", e);
    }
    try {
        addRecords("CNAME", await dns.resolveCname(domain));
    } catch (e) {
        addError("CNAME", e);
    }
    try {
        addRecords("MX", await dns.resolveMx(domain));
    } catch (e) {
        addError("MX", e);
    }
    try {
        addRecords("TXT", await dns.resolveTxt(domain));
    } catch (e) {
        addError("TXT", e);
    }

    return dnsConfig;
}

async function getDnsInfoForDomain(baseDomain) {
    const videoDomain = `v.${baseDomain}`;
    const emailSubdomain = `my.${baseDomain}`;

    const videoDnsConfig = await getDnsConfig(videoDomain);
    const emailDnsConfig = await getDnsConfig(emailSubdomain);
    const baseDnsConfig = await getDnsConfig(baseDomain);

    return {
        [videoDomain]: videoDnsConfig,
        [emailSubdomain]: emailDnsConfig,
        [baseDomain]: baseDnsConfig,
    };
}

async function sendFailureEmail(
    client,
    baseDomain,
    workspaceId,
    reason,
    dnsInfo = null,
) {
    if (ADMIN_EMAILS.length === 0 || !MAILGUN_API_KEY || !MAILGUN_DOMAIN) {
        console.log(
            "Admin emails or Mailgun configuration are missing, skipping failure email.",
        );
        return;
    }

    try {
        console.log(`Sending failure email for domain ${baseDomain}`);

        const subject = `Domain Activation Failed: ${baseDomain}`;
        let bodyText = `The domain ${baseDomain} (for workspace ${workspaceId}) failed to activate.\n\nReason: ${reason}`;
        let bodyHtml = `<p>The domain <strong>${baseDomain}</strong> (for workspace ${workspaceId}) failed to activate.</p><p>Reason: ${reason}</p>`;

        if (dnsInfo) {
            const dnsInfoString = JSON.stringify(dnsInfo, null, 2);
            bodyText += `\n\nDNS Info:\n${dnsInfoString}`;
            bodyHtml += `<p>DNS Info:</p><pre>${dnsInfoString}</pre>`;
        }

        const auth = `api:${MAILGUN_API_KEY}`;
        const encodedAuth = Buffer.from(auth).toString("base64");

        for (const adminEmail of ADMIN_EMAILS) {
            const body = new URLSearchParams({
                from: REACHPILOT_CONTACT_EMAIL,
                to: adminEmail,
                subject: subject,
                text: bodyText,
                html: bodyHtml,
            });

            const response = await fetch(
                `https://api.mailgun.net/v3/${MAILGUN_DOMAIN}/messages`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Basic ${encodedAuth}`,
                    },
                    body,
                },
            );

            if (!response.ok) {
                const errorBody = await response.text();
                console.error(
                    `Failed to send email to ${adminEmail} via Mailgun: ${response.status} ${response.statusText} - ${errorBody}`,
                );
            }
        }

        console.log(
            `Successfully sent failure email for domain ${baseDomain} to ${ADMIN_EMAILS.join(", ")}`,
        );
    } catch (error) {
        console.error(`Failed to send failure email for ${baseDomain}:`, error);
    }
}

async function sendActivationEmail(client, baseDomain, workspaceId) {
    if (ADMIN_EMAILS.length === 0 || !MAILGUN_API_KEY || !MAILGUN_DOMAIN) {
        console.log(
            "Admin emails or Mailgun configuration are missing, skipping activation email.",
        );
        return;
    }

    try {
        console.log(`Sending activation email for domain ${baseDomain}`);

        const subject = `Domain Activated: ${baseDomain}`;
        const bodyText = `The domain ${baseDomain} (for workspace ${workspaceId}) has been successfully activated and is now live.`;
        const bodyHtml = `<p>The domain <strong>${baseDomain}</strong> (for workspace ${workspaceId}) has been successfully activated and is now live.</p>`;

        const auth = `api:${MAILGUN_API_KEY}`;
        const encodedAuth = Buffer.from(auth).toString("base64");

        for (const adminEmail of ADMIN_EMAILS) {
            const body = new URLSearchParams({
                from: REACHPILOT_CONTACT_EMAIL,
                to: adminEmail,
                subject: subject,
                text: bodyText,
                html: bodyHtml,
            });

            const response = await fetch(
                `https://api.mailgun.net/v3/${MAILGUN_DOMAIN}/messages`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Basic ${encodedAuth}`,
                    },
                    body,
                },
            );
            if (!response.ok) {
                const errorBody = await response.text();
                console.error(
                    `Failed to send email to ${adminEmail} via Mailgun: ${response.status} ${response.statusText} - ${errorBody}`,
                );
            }
        }

        console.log(
            `Successfully sent activation email for domain ${baseDomain} to ${ADMIN_EMAILS.join(", ")}`,
        );
    } catch (error) {
        console.error(
            `Failed to send activation email for ${baseDomain}:`,
            error,
        );
    }
}

async function updateDomainStatus(
    client,
    domainId,
    status,
    renewalDate = null,
) {
    try {
        if (renewalDate) {
            await client.query(
                "UPDATE custom_domains SET status = $1, renewal_date = $3, updated_at = NOW() WHERE id = $2",
                [status, domainId, renewalDate],
            );
        } else {
            await client.query(
                "UPDATE custom_domains SET status = $1, updated_at = NOW() WHERE id = $2",
                [status, domainId],
            );
        }
        console.log(`Updated domain ${domainId} status to ${status}`);
    } catch (error) {
        console.error(`Failed to update domain status for ${domainId}:`, error);
    }
}

async function verifyCnameRecord(domain) {
    try {
        console.log(`Verifying CNAME record for ${domain}...`);
        const records = await dns.resolveCname(domain);
        console.log(`CNAME records for ${domain}:`, records);
        console.log(`Main domain: ${MAIN_DOMAIN}`);

        for (const record of records) {
            console.log(
                `Comparing CNAME record: ${record} with main domain: ${MAIN_DOMAIN}`,
            );
            if (record.includes(MAIN_DOMAIN) || MAIN_DOMAIN.includes(record)) {
                console.log(
                    `Valid CNAME found: ${record} matches ${MAIN_DOMAIN}`,
                );
                return { isValid: true, details: records };
            }
        }

        console.log(
            `No valid CNAME record found for ${domain} pointing to ${MAIN_DOMAIN}`,
        );
        return { isValid: false, details: records };
    } catch (error) {
        console.error(`Error verifying CNAME for ${domain}:`, error);
        if (error.code === "ENODATA" || error.code === "ENOTFOUND") {
            return { isValid: false, details: "No CNAME record found." };
        }
        return {
            isValid: false,
            details: `Error during CNAME lookup: ${error.message}`,
        };
    }
}

async function configureNginx(domain, workspaceId) {
    // Validate domain to prevent path traversal and injection attacks
    if (!validateDomain(domain)) {
        console.error(`Invalid domain for Nginx configuration: ${domain}`);
        throw new Error(`Invalid domain: ${domain}`);
    }

    // Validate workspace ID (should be alphanumeric)
    if (
        !workspaceId ||
        typeof workspaceId !== "string" ||
        !/^[a-zA-Z0-9-_]{1,100}$/.test(workspaceId)
    ) {
        console.error(`Invalid workspace ID: ${workspaceId}`);
        throw new Error(`Invalid workspace ID: ${workspaceId}`);
    }

    const configContent = `
server {
  listen 80;
  server_name ${domain};
  
  # Redirect to HTTPS
  location / {
    return 301 https://$host$request_uri;
  }
  
  location /.well-known/acme-challenge/ {
    root /var/www/html;
  }
}

server {
  listen 443 ssl;
  server_name ${domain};
  
  ssl_certificate /etc/letsencrypt/live/${domain}/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/${domain}/privkey.pem;
  
  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_prefer_server_ciphers off;
  
  location /f/ {
    proxy_pass https://${AWS_S3_BUCKET_NAME}.s3.amazonaws.com/;
    proxy_set_header Host ${AWS_S3_BUCKET_NAME}.s3.amazonaws.com;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto https;
    proxy_http_version 1.1;
    proxy_buffering off;
  }

  location / {
    proxy_pass http://localhost:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Workspace-ID ${workspaceId};
    proxy_set_header Connection "";
    proxy_buffering off;
    
    # Increase timeouts
    proxy_connect_timeout 120s;
    proxy_send_timeout 120s;
    proxy_read_timeout 120s;
  }
}`;

    try {
        // 🔒 SECURITY FIX: Sanitize domain name before using in path construction
        const sanitizedDomain = sanitizeFilename(domain);
        const configPath = path.join(
            NGINX_CONFIG_DIR,
            `${sanitizedDomain}.conf`,
        );
        await fs.writeFile(configPath, configContent);
        console.log(`Nginx configuration created for ${domain}`);
    } catch (error) {
        console.error(`Error creating Nginx config for ${domain}:`, error);
        throw error;
    }
}

async function configureEmailDomain(domain) {
    // Validate domain to prevent path traversal and injection attacks
    if (!validateDomain(domain)) {
        console.error(`Invalid domain for email configuration: ${domain}`);
        throw new Error(`Invalid domain: ${domain}`);
    }

    const configContent = `
server {
  listen 80;
  server_name ${domain};
  
  location / {
    return 301 https://$host$request_uri;
  }
  
  location /.well-known/acme-challenge/ {
    root /var/www/html;
  }
}

server {
  listen 443 ssl;
  server_name ${domain};
  
  ssl_certificate /etc/letsencrypt/live/${domain}/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/${domain}/privkey.pem;
  
  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_prefer_server_ciphers off;
  
  location / {
    proxy_pass ${EMAIL_SERVICE_URL};
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Connection "";
    proxy_buffering off;
    
    proxy_connect_timeout 120s;
    proxy_send_timeout 120s;
    proxy_read_timeout 120s;
  }
}`;

    try {
        // 🔒 SECURITY FIX: Sanitize domain name before using in path construction
        const sanitizedDomain = sanitizeFilename(domain);
        const configPath = path.join(
            NGINX_CONFIG_DIR,
            `${sanitizedDomain}.conf`,
        );
        await fs.writeFile(configPath, configContent);
        console.log(`Nginx configuration created for ${domain}`);
    } catch (error) {
        console.error(`Error creating Nginx config for ${domain}:`, error);
        throw error;
    }
}

async function obtainCertificate(domain, force = false) {
    // Validate domain to prevent command injection
    if (!validateDomain(domain)) {
        console.error(`Invalid domain for certificate: ${domain}`);
        return false;
    }

    // Skip actual certificate issuance in local development
    if (process.env.NODE_ENV === "development") {
        console.log(`[LOCAL MODE] Skipping certificate issuance for ${domain}`);
        return true;
    }

    try {
        const escapedDomain = escapeShellArg(domain);

        if (!force) {
            // First check if certificate already exists and is valid
            try {
                const { stdout } = await execAsync(
                    `sudo certbot certificates | grep ${escapedDomain}`,
                );
                if (stdout.includes(domain) && !stdout.includes("INVALID")) {
                    console.log(
                        `Certificate for ${domain} already exists and appears valid`,
                    );
                    return true;
                }
            } catch (checkError) {
                // If grep fails, the certificate doesn't exist, which is fine
                console.log(
                    `No existing certificate found for ${domain}, will obtain new one`,
                );
            }
        }

        let certbotCommand = `sudo certbot --standalone --preferred-challenges http -d ${escapedDomain} --non-interactive --agree-tos --email ${CERTBOT_EMAIL}`;
        if (force) {
            certbotCommand += " --force-renewal";
        }
        try {
            const { stdout } = await execAsync(certbotCommand);
            console.log(
                `Certificate obtained for ${domain} using standalone method:`,
                stdout,
            );
            return true;
        } catch (certError) {
            console.log(
                `Standalone verification failed, trying webroot method for ${domain}`,
            );
            // If standalone fails, try webroot method
            try {
                let webrootCommand = `sudo certbot certonly --webroot -w /var/www/html -d ${escapedDomain} --non-interactive --agree-tos --email ${CERTBOT_EMAIL}`;
                if (force) {
                    webrootCommand += " --force-renewal";
                }
                const { stdout } = await execAsync(webrootCommand);
                console.log(
                    `Certificate obtained for ${domain} using webroot method:`,
                    stdout,
                );
                return true;
            } catch (webrootError) {
                console.error(
                    `Error obtaining certificate for ${domain} with webroot:`,
                    webrootError,
                );
                return false;
            }
        }
    } catch (error) {
        console.error(`Error obtaining certificate for ${domain}:`, error);
        // Don't throw error, just log it and continue
        return false;
    }
}

function startMonitoring() {
    console.log(
        `Starting domain certificate manager with schedule: ${CRON_SCHEDULE}`,
    );

    cron.schedule(CRON_SCHEDULE, checkForDomains);

    console.log("Monitoring service started successfully");
}

startMonitoring();
