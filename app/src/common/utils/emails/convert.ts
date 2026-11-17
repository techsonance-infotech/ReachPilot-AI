import linkifyHtml from "linkify-html";
export function appendHtmlSignatureToEmail(email: string, signature: string) {
    // Check if email already ends with a paragraph
    if (email.trim().endsWith("</p>")) {
        // If it ends with a paragraph, just add the signature div without extra breaks
        return `${email}<div>${signature.replace(/(?!<br>)\n/g, "<br>")}</div>`;
    }

    // Otherwise, use the original approach with line breaks
    return `${email}<br><br><div>${signature.replace(/(?!<br>)\n/g, "<br>")}</div>`;
}

export function convertEmailLinksToHtmlLinks(email: string) {
    const formattedEmail = linkifyHtml(email, {
        defaultProtocol: "https",
    });

    return formattedEmail;
}

export function appendTextSignatureToEmail(email: string, signature: string) {
    return `${email}\n\n${signature}`;
}

export function insertVideoIntoHtml(
    bodyHtml: string,
    videoHtml: string | null,
) {
    if (!videoHtml) {
        return bodyHtml;
    }

    try {
        const signatureStartPattern = /<br><br><div>/i;
        const signatureMatch = bodyHtml.match(signatureStartPattern);

        if (signatureMatch && signatureMatch.index) {
            const signatureStartIndex = signatureMatch.index;
            const beforeInsert = bodyHtml.substring(0, signatureStartIndex);
            const afterInsert = bodyHtml.substring(signatureStartIndex);

            return beforeInsert + videoHtml + afterInsert;
        }

        // Fallback: Try to find the last <br><br> before any closing div tags
        const parts = bodyHtml.split("<br><br>");
        if (parts.length > 1) {
            // Join all parts except the last one
            const beforeInsert =
                parts.slice(0, -1).join("<br><br>") + "<br><br>";
            const afterInsert = parts[parts.length - 1];

            return beforeInsert + videoHtml + afterInsert;
        }

        return bodyHtml;
    } catch (_error) {
        return bodyHtml;
    }
}

export function insertVideoIntoText(
    bodyText: string,
    videoText: string | null,
) {
    if (!videoText) {
        return bodyText;
    }

    try {
        const signatureStartPattern = /\n\n/i;
        const signatureMatch = bodyText.match(signatureStartPattern);

        if (signatureMatch && signatureMatch.index) {
            const signatureStartIndex = signatureMatch.index;
            const beforeInsert = bodyText.substring(0, signatureStartIndex);
            const afterInsert = bodyText.substring(signatureStartIndex);

            return beforeInsert + videoText + afterInsert;
        }

        // Fallback: Try to find the last <br><br> before any closing div tags
        const parts = bodyText.split("\n\n");
        if (parts.length > 1) {
            // Join all parts except the last one
            const beforeInsert = parts.slice(0, -1).join("\n\n") + "\n\n";
            const afterInsert = parts[parts.length - 1];

            return beforeInsert + videoText + afterInsert;
        }

        return bodyText;
    } catch (_error) {
        return bodyText;
    }
}

export function extractDomainFromEmail(email: string) {
    return email.split("@")[1];
}
