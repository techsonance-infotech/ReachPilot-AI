import DOMPurify from "dompurify";
import React from "react";

/**
 * Secure HTML renderer that sanitizes HTML content using DOMPurify
 * to prevent XSS attacks while preserving safe HTML formatting.
 */

interface SecureHtmlProps {
  html: string;
  className?: string;
  fallback?: React.ReactNode;
}

interface SecureHtmlConfig {
  allowedTags?: string[];
  allowedAttributes?: string[];
  stripIgnoreTag?: boolean;
}

/**
 * Configuration for email content HTML sanitization
 */
const EMAIL_HTML_CONFIG: SecureHtmlConfig = {
  allowedTags: [
    "p",
    "br",
    "div",
    "span",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "a",
    "ul",
    "ol",
    "li",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "blockquote",
    "pre",
    "code",
    "table",
    "thead",
    "tbody",
    "tr",
    "td",
    "th",
  ],
  allowedAttributes: ["href", "target", "rel", "class", "style"],
  stripIgnoreTag: false,
};

/**
 * Configuration for error message HTML sanitization (more restrictive)
 */
const ERROR_HTML_CONFIG: SecureHtmlConfig = {
  allowedTags: ["p", "br", "span", "strong", "b", "em", "i", "a"],
  allowedAttributes: ["href", "target", "rel", "class"],
  stripIgnoreTag: false,
};

/**
 * Sanitizes HTML content using DOMPurify with the specified configuration
 */
function sanitizeHtml(
  html: string,
  config: SecureHtmlConfig = EMAIL_HTML_CONFIG,
): string {
  if (!html || typeof html !== "string") {
    return "";
  }

  try {
    // Configure DOMPurify
    const purifyConfig = {
      ALLOWED_TAGS: config.allowedTags,
      ALLOWED_ATTR: config.allowedAttributes,
      KEEP_CONTENT: !config.stripIgnoreTag,
      ALLOW_DATA_ATTR: false,
      ALLOW_UNKNOWN_PROTOCOLS: false,
      ALLOW_SELF_CLOSE_IN_ATTR: false,
      SANITIZE_DOM: true,
      SANITIZE_NAMED_PROPS: true,
      SAFE_FOR_TEMPLATES: true,
    };

    // Additional security: Remove any javascript: protocols and event handlers
    const sanitized = DOMPurify.sanitize(html, purifyConfig);

    // Convert TrustedHTML to string if needed
    let sanitizedString =
      typeof sanitized === "string" ? sanitized : String(sanitized);

    // Double-check to ensure no dangerous patterns remain
    const dangerousPatterns = [
      /javascript:/gi,
      /vbscript:/gi,
      /data:text\/html/gi,
      /on\w+\s*=/gi, // Event handlers like onclick, onload, etc.
    ];

    dangerousPatterns.forEach((pattern) => {
      sanitizedString = sanitizedString.replace(pattern, "");
    });

    return sanitizedString;
  } catch {
    // If sanitization fails, return empty string for security
    return "";
  }
}

/**
 * React component that safely renders sanitized HTML content
 * for email body content (allows more HTML tags for formatting)
 */
export function SecureEmailHtml({
  html,
  className = "",
  fallback = null,
}: SecureHtmlProps) {
  const sanitizedHtml = sanitizeHtml(html, EMAIL_HTML_CONFIG);
  if (!sanitizedHtml && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}

/**
 * React component that safely renders sanitized HTML content
 * for error messages (more restrictive, fewer allowed tags)
 */
export function SecureErrorHtml({
  html,
  className = "",
  fallback = null,
}: SecureHtmlProps) {
  const sanitizedHtml = sanitizeHtml(html, ERROR_HTML_CONFIG);

  if (!sanitizedHtml && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}

/**
 * Hook that returns a sanitized HTML string for direct use
 */
export function useSanitizedHtml(
  html: string,
  config?: SecureHtmlConfig,
): string {
  return React.useMemo(() => {
    return sanitizeHtml(html, config);
  }, [html, config]);
}

/**
 * Utility function to sanitize HTML content directly
 * (for use outside of React components)
 */
export function sanitizeEmailHtml(html: string): string {
  return sanitizeHtml(html, EMAIL_HTML_CONFIG);
}

/**
 * Utility function to sanitize error message HTML content
 */
export function sanitizeErrorHtml(html: string): string {
  return sanitizeHtml(html, ERROR_HTML_CONFIG);
}
