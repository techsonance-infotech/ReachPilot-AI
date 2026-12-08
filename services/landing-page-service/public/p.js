/* ReachPilot-AI Website Tracking */
(function () {
    var TRACKING_ENDPOINT_START = "https://vidoeshq.com/api/t/collect";
    var TRACKING_ENDPOINT_END = "https://vidoeshq.com/api/t/collect";
    var sessionStartTime = performance.now();

    function setCookie(name, value, minutes) {
        var expires = new Date(Date.now() + minutes * 60 * 1000).toUTCString();
        document.cookie =
            name +
            "=" +
            encodeURIComponent(value) +
            "; path=/; expires=" +
            expires +
            "; SameSite=Lax";
    }

    function getCookie(name) {
        var cookie = document.cookie.split("; ").find(function (row) {
            return row.startsWith(name + "=");
        });
        return cookie ? decodeURIComponent(cookie.split("=")[1]) : null;
    }

    function getSessionID() {
        var nowSessionID = Date.now();
        var lastSeen = parseInt(getCookie("isdr_last_seen") || "0");
        var fiveMinutes = 5 * 60 * 1000;
        var sessionId = getCookie("isdr_session_id");

        if (!sessionId || nowSessionID - lastSeen > fiveMinutes) {
            sessionId =
                "sess_" +
                nowSessionID +
                "_" +
                Math.random().toString(36).substring(2, 10);
            setCookie("isdr_session_id", sessionId, 30); // 30-minute expiry
            setCookie("isdr_session_referrer", document.referrer, 30);
        }

        setCookie("isdr_last_seen", nowSessionID.toString(), 30);
        window.reachpilot_session_id = sessionId; // Expose session ID globally
        return sessionId;
    }

    function getTrackingID() {
        var urlp = new URLSearchParams(
            (document.currentScript &&
                document.currentScript.src.split("?")[1]) ||
                "",
        );
        return decodeURIComponent(urlp.get("id") || urlp.get("pixelId") || "");
    }

    var BEHAVIOR_DATA = {
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        screenSize: window.screen.width + "x" + window.screen.height,
        viewportSize: window.innerWidth + "x" + window.innerHeight,
        language: navigator.language || navigator.userLanguage,
        scrollDepth: 0,
        idleTime: 0,
        clickEvents: [],
        mousePath: [],
    };

    var VISIT_DATA = {
        id: getTrackingID(),
        sessionId: getSessionID(),
        domain: window.location.hostname,
        path: window.location.pathname,
        search: window.location.search,
        dateVisit: new Date().toISOString(),
        userAgent: navigator.userAgent || navigator.vendor || window.opera,
        referrer: getCookie("isdr_session_referrer"),
        pageTitle: document.title,
        formData: null,
        hem: [],
        ...BEHAVIOR_DATA,
    };

    function retryFetch(url, payload, retries = 3, delay = 1000) {
        return fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
            credentials: "omit", // Explicitly exclude credentials
        }).catch((err) => {
            if (retries > 0) {
                setTimeout(
                    () => retryFetch(url, payload, retries - 1, delay * 2),
                    delay,
                );
            } else {
                console.warn("Tracking send failed:", err);
            }
        });
    }

    function sendPageviewStart() {
        const payload = JSON.stringify({ data: VISIT_DATA });

        if (navigator.sendBeacon) {
            const blob = new Blob([payload], { type: "application/json" });
            navigator.sendBeacon(TRACKING_ENDPOINT_START, blob);
        } else {
            retryFetch(TRACKING_ENDPOINT_START, payload);
        }
    }

    // Extract HEMs (hashed emails or raw emails) from browser storage
    function captureHems() {
        const found = [];
        const seen = new Set();
        const md5Regex = /^[a-f0-9]{32}$/i;
        const sha256Regex = /^[a-f0-9]{64}$/i;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        function isHEMorEmail(value) {
            return (
                md5Regex.test(value) ||
                sha256Regex.test(value) ||
                emailRegex.test(value)
            );
        }

        function addHem(source, key, value) {
            const tag = `${source}:${key}:${value}`;
            if (!seen.has(tag) && isHEMorEmail(value)) {
                found.push({ source: `${source}:${key}`, value: value });
                seen.add(tag);
            }
        }

        document.cookie.split(";").forEach((cookie) => {
            const [key, value] = cookie.trim().split("=");
            if (key && value) addHem("cookie", key, value);
        });

        for (const [key, value] of Object.entries(localStorage)) {
            if (value) addHem("localStorage", key, value);
        }

        for (const [key, value] of Object.entries(sessionStorage)) {
            if (value) addHem("sessionStorage", key, value);
        }

        for (const key in window) {
            try {
                const value = window[key];
                if (typeof value === "string") addHem("window", key, value);
            } catch (e) {}
        }

        VISIT_DATA.hem = found;
    }

    // Capture form data
    function normalizeFieldName(field) {
        const mapping = {
            fname: "name",
            fullname: "name",
            user_name: "name",
            firstname: "name",
            lastname: "name",
            user_email: "email",
            emailaddress: "email",
            tel: "phone",
            phone_number: "phone",
        };
        return mapping[field.toLowerCase()] || field;
    }

    function captureFormSubmit(event) {
        var fobj = {};
        new FormData(event.target).forEach((value, key) => {
            if (key) {
                fobj[normalizeFieldName(key)] = value;
            }
        });
        VISIT_DATA.formData = fobj;
    }

    document.addEventListener("submit", captureFormSubmit, true);

    // Observe DOM for form submissions
    const observeDOM = (function () {
        const mutation =
            window.MutationObserver || window.WebKitMutationObserver;
        return function (obj, callback) {
            if (!obj || obj.nodeType !== 1) return;
            const observer = new mutation(callback);
            observer.observe(obj, { childList: true, subtree: true });
        };
    })();

    observeDOM(document.body, () => {
        document.querySelectorAll("form").forEach((form) => {
            if (!form.dataset.imListener) {
                form.addEventListener("submit", captureFormSubmit, true);
                form.dataset.imListener = "true";
            }
        });
    });

    // Attempt to access and listen to forms inside iframes
    function addFormListenersInIframes() {
        document.querySelectorAll("iframe").forEach((iframe) => {
            try {
                const doc =
                    iframe.contentDocument || iframe.contentWindow.document;
                if (!doc) return;
                doc.querySelectorAll("form").forEach((form) => {
                    if (!form.dataset.imListener) {
                        form.addEventListener(
                            "submit",
                            captureFormSubmit,
                            true,
                        );
                        form.dataset.imListener = "true";
                    }
                });
            } catch (err) {
                // Handle cross-origin iframes with postMessage
                window.addEventListener(
                    "message",
                    function (e) {
                        if (e.data && e.data.type === "formDataFromIframe") {
                            VISIT_DATA.formData = e.data.formData;
                        }
                    },
                    false,
                );
            }
        });
    }

    // Update last activity time
    let lastActivityTime = Date.now();
    function resetIdleTimer() {
        lastActivityTime = Date.now();
    }

    function startIdleTimer() {
        setInterval(() => {
            BEHAVIOR_DATA.idleTime = Math.floor(
                (Date.now() - lastActivityTime) / 1000,
            );
        }, 1000);
    }

    // Start idle time and mouse movement capture
    (function startUserBehaviorTracking() {
        const callback = () => {
            document.addEventListener("mousemove", (e) => {
                if (BEHAVIOR_DATA.mousePath.length < 300) {
                    BEHAVIOR_DATA.mousePath.push({
                        x: e.clientX,
                        y: e.clientY,
                        t: Date.now(),
                    });
                }
            });
            startIdleTimer();
        };
        if ("requestIdleCallback" in window) {
            requestIdleCallback(callback);
        } else {
            setTimeout(callback, 500);
        }
    })();

    // Capture click events
    document.addEventListener("click", (e) => {
        if (BEHAVIOR_DATA.clickEvents.length < 100) {
            BEHAVIOR_DATA.clickEvents.push({
                x: e.clientX,
                y: e.clientY,
                tag: e.target?.tagName || null,
                timestamp: Date.now(),
            });
        }
        resetIdleTimer();
    });

    // Capture visibility change
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) resetIdleTimer(); // treat as idle immediately
    });

    // User activity resets idle time
    ["mousemove", "keydown", "scroll", "touchstart"].forEach((event) =>
        document.addEventListener(event, resetIdleTimer),
    );

    // Initialize tracking
    captureHems();
    sendPageviewStart();

    var isPageviewEndSent = false;
    function sendPageviewEnd() {
        if (isPageviewEndSent) return;
        isPageviewEndSent = true;

        VISIT_DATA.timeOnPage = (
            (performance.now() - sessionStartTime) /
            1000
        ).toFixed(2);
        const payload = JSON.stringify({ data: VISIT_DATA });

        if (navigator.sendBeacon) {
            const blob = new Blob([payload], { type: "application/json" });
            navigator.sendBeacon(TRACKING_ENDPOINT_END, blob);
        } else {
            retryFetch(TRACKING_ENDPOINT_END, payload);
        }
    }

    window.addEventListener("beforeunload", sendPageviewEnd);
    window.addEventListener("load", () => {
        setTimeout(addFormListenersInIframes, 1500);
    });
})();
