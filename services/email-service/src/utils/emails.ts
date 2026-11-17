export function extractDomainFromEmail(email: string): string | undefined {
    const domainMatch = email.match(/@([^@]+)$/);
    return domainMatch && domainMatch[1] ? domainMatch[1] : undefined;
}
