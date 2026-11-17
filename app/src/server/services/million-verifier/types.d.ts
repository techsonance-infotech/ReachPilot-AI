export type MilionVerifierEmailValidationResult = {
    email: string;
    quality: "" | "good" | "bad" | "risky";
    result: "ok" | "catch_all" | "unknown" | "error" | "disposable" | "invalid";
    resultcode: 1 | 2 | 3 | 4 | 5 | 6;
    subresult:
        | "unknown"
        | "ok"
        | "internal_error"
        | "invalid_syntax"
        | "no_local_ip_available"
        | "dns_server_failed"
        | "dns_no_mx"
        | "dns_no_a"
        | "could_not_connect"
        | "no_code_in_banner"
        | "invalid_banner_code"
        | "no_code_in_ehlo_response"
        | "no_code_in_helo_response"
        | "no_code_in_mail_from_response"
        | "no_code_in_rcpt_to_response"
        | "ip_blocked"
        | "no_mailbox"
        | "mailbox_disabled"
        | "mailbox_full"
        | "greylisted"
        | "connection_lost"
        | "connection_timeout"
        | "connection_refused"
        | "connection_reset_by_peer"
        | "connection_no_route_to_host"
        | "host_not_accept_incoming_mail"
        | "mail_service_unavailable"
        | "bad_domain"
        | "dns_error"
        | "anti_spam_system"
        | "dns_no_domain"
        | "dns_refused"
        | "timeout_error";
    free: boolean;
    role: boolean;
    didyoumean?: string;
    credits: number;
    executiontime: number;
    error?: string;
    livemode: boolean;
};
