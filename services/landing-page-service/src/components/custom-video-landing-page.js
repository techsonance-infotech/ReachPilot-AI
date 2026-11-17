/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { InlineWidget } from "react-calendly";
import invertColor from "invert-color";
import axios from "axios";

function isCalendlyUrl(url) {
    return url.includes("calendly.com");
}

function getUrl(url) {
    if (!/^https?:\/\//i.test(url)) {
        url = `https://${url}`.toLowerCase();
    }

    return URL.canParse(url) ? new URL(url).toString() : url;
}

function CustomVideoLandingPageComponent({
    logoUrl,
    bannerUrl,
    title,
    subtitle,
    videoUrl,
    embedUrl,
    backgroundColor,
    primaryColor,
    callToActionText,
    callToActionUrl,
    id,
}) {
    const [watched, setWatched] = useState(false);

    return (
        <div
            style={{
                margin: "0 auto",
                background: `linear-gradient(140deg, ${backgroundColor} 70%, ${backgroundColor}CC)`,
                color: "white",
                borderRadius: "0.5rem",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                paddingBottom: "5rem",
                maxWidth: "100%",
                minHeight: "100vh",
            }}>
            {/* Logo */}
            <div
                style={{
                    position: "absolute",
                    top: "50px",
                    left: "1rem",
                    zIndex: 1,
                }}>
                <img
                    src={logoUrl}
                    alt="Company Logo"
                    style={{
                        width: "150px",
                        height: "150px",
                        objectFit: "cover",
                        borderRadius: "50%",
                        border: "2px solid white",
                    }}
                />
            </div>
            {/* Banner with Title, Subtitle */}
            <div
                style={{
                    position: "relative",
                    marginBottom: "2.5rem",
                    width: "100%",
                }}>
                <img
                    src={bannerUrl}
                    alt="Banner"
                    style={{
                        width: "100%",
                        height: "300px",
                        objectFit: "cover",
                        opacity: 0.8,
                    }}
                />
                <div
                    style={{
                        position: "absolute",
                        top: "0",
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: "100%",
                        height: "100%",
                    }}>
                    <div
                        style={{
                            maxWidth: "90rem",
                            margin: "0 auto",
                            height: "100%",
                            position: "relative",
                        }}>
                        {/* Title and Subtitle */}
                        <div
                            style={{
                                position: "absolute",
                                top: "125px",
                                left: "50%",
                                transform: "translate(-50%, -50%)",
                                textAlign: "center",
                                width: "60%",
                            }}>
                            <h1
                                style={{
                                    fontSize: "3rem",
                                    textShadow:
                                        "2px 2px 4px rgba(0, 0, 0, 0.8)",
                                    color: "#FFD41C",
                                }}>
                                {title}
                            </h1>
                            <p
                                style={{
                                    fontSize: "1.5rem",
                                    fontWeight: "bold",
                                }}>
                                {subtitle}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Video and Calendly Widget */}
            <div
                style={{
                    display: "flex",
                    alignItems: "stretch",
                    maxWidth: "90rem",
                    margin: "0 auto",
                    gap: "2.5rem",
                    marginBottom: "2.5rem",
                    height: "600px",
                    marginTop: "-100px",
                }}>
                {/* Video */}
                <div
                    style={{
                        width: "70%",
                        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                        background: primaryColor,
                    }}>
                    <video
                        src={videoUrl}
                        controls
                        onPlay={() => {
                            if (!watched) {
                                axios.post(`/api/w/${id}`);

                                setWatched(true);
                            }
                        }}
                        style={{
                            width: "100%",
                            height: "100%",
                            aspectRatio: "16 / 9",
                            margin: "auto",
                            borderColor: "gray",
                            borderWidth: "1px",
                            position: "relative",
                            zIndex: 2,
                        }}
                    />
                </div>

                {/* Calendly Widget */}
                <div
                    style={{
                        width: "30%",
                        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                        borderRadius: "0.5rem",
                        overflow: "hidden",
                        background: "white",
                        zIndex: 2,
                    }}>
                    {isCalendlyUrl(embedUrl) ? (
                        <InlineWidget
                            url={embedUrl}
                            styles={{
                                height: "100%",
                                minWidth: "320px",
                                margin: "0px",
                                overflow: "hidden",
                            }}
                            pageSettings={{
                                hideEventTypeDetails: true,
                                hideGdprBanner: true,
                                hideLandingPageDetails: true,
                            }}
                        />
                    ) : (
                        <iframe
                            src={embedUrl}
                            style={{
                                border: "none",
                                minWidth: "320px",
                                margin: "0px",
                                overflow: "hidden",
                                width: "100%",
                                height: "100%",
                            }}
                        />
                    )}
                </div>
            </div>

            {/* Call to Action Button */}
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    marginTop: "1.5rem",
                }}>
                <a
                    rel="noopener noreferrer"
                    target="_blank"
                    href={getUrl(callToActionUrl)}
                    style={{
                        padding: "0.75rem 1.5rem",
                        fontSize: "1.125rem",
                        background: primaryColor,
                        color: invertColor(primaryColor, true),
                        border: "none",
                        borderRadius: "0.375rem",
                        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
                        cursor: "pointer",
                        transition: "background-color 0.3s ease",
                        textDecoration: "none",
                        fontWeight: "bold",
                    }}
                    onMouseOver={(e) =>
                        (e.target.style.backgroundColor = `${primaryColor}CC`)
                    }
                    onMouseOut={(e) =>
                        (e.target.style.backgroundColor = primaryColor)
                    }
                    onClick={() =>
                        window.scrollTo({ top: 0, behavior: "smooth" })
                    }>
                    {callToActionText}
                </a>
            </div>
        </div>
    );
}

export default CustomVideoLandingPageComponent;
