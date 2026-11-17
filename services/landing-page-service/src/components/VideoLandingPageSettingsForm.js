"use client";
import { Calendar, ExternalLink, Star, Video } from "lucide-react";
import Link from "next/link";
import { InlineWidget } from "react-calendly";
import { useEffect, useRef } from "react";
import axios from "axios";
import { EnvelopeIcon } from "./icons/EnvelopeIcon";
import { PersonIcon } from "./icons/PersonIcon";
import styles from "./videoLandingPage.module.css";

function LandingPageSettingsForm({ initialData }) {
    const landingPage = initialData || {};
    const videoRef = useRef(null);
    const playTimeTracked = useRef(false);

    const isCalendlyUrl = (url) => {
        return url && url.includes("calendly.com");
    };

    useEffect(() => {
        const videoElement = videoRef.current;
        if (!videoElement) {
            return;
        }

        const trackPlayTime = () => {
            if (playTimeTracked.current) {
                return;
            }

            if (videoElement.currentTime >= 3) {
                const videoId = landingPage.id;
                if (videoId) {
                    axios.post(`/api/w/${videoId}`);
                    playTimeTracked.current = true;
                }
            }
        };

        videoElement.addEventListener("timeupdate", trackPlayTime);

        return () => {
            if (videoElement) {
                videoElement.removeEventListener("timeupdate", trackPlayTime);
            }
        };
    }, [landingPage.id]);

    return (
        <div className={styles.page_container}>
            <main className={styles.page_container}>
                <div className={`${styles.layout_container} ${styles.full}`}>
                    <div className={styles.main_content}>
                        <div
                            className={styles.linkedin_header}
                            style={{
                                background: landingPage?.hero_banner_image
                                    ? `url(${landingPage?.hero_banner_image})`
                                    : getGradientBackground(
                                          landingPage?.sections?.header
                                              ?.backgroundGradient || "",
                                      ),
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                            }}>
                            <div
                                className={styles.header_background}
                                style={{
                                    backgroundImage:
                                        landingPage?.hero_banner_image
                                            ? `url("${landingPage?.hero_banner_image}")`
                                            : "",
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                }}></div>
                            <div className={styles.header_content}>
                                <div className={styles.logo_container}>
                                    {landingPage?.logo_image ? (
                                        <img
                                            src={landingPage?.logo_image}
                                            alt="Company Logo"
                                            className={styles.logo_image}
                                        />
                                    ) : (
                                        <div
                                            className={styles.logo_placeholder}>
                                            Upload your logo
                                        </div>
                                    )}
                                    <div className={styles.company_name}>
                                        <p className={styles.company_name_text}>
                                            {landingPage?.logo_text}
                                        </p>
                                    </div>
                                </div>

                                <div className={styles.header_actions}>
                                    {landingPage.sender_information && (
                                        <div
                                            className={
                                                styles.header_contact_info
                                            }>
                                            <EnvelopeIcon
                                                width="18"
                                                height="18"
                                            />
                                            <p>
                                                From:{" "}
                                                {
                                                    landingPage
                                                        ?.sender_information
                                                        ?.email
                                                }
                                            </p>
                                        </div>
                                    )}
                                    {landingPage.sender_information && (
                                        <div
                                            className={`${styles.header_contact_info} ${styles.header_contact_divider}`}>
                                            <PersonIcon
                                                width="18"
                                                height="18"
                                            />
                                            <p>
                                                {
                                                    landingPage
                                                        ?.sender_information
                                                        ?.name
                                                }
                                                ,{" "}
                                                {
                                                    landingPage
                                                        ?.sender_information
                                                        ?.title
                                                }
                                            </p>
                                        </div>
                                    )}
                                    <Link
                                        href={
                                            landingPage?.call_to_action_url ||
                                            ""
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles.header_button}
                                        style={{
                                            backgroundColor:
                                                landingPage?.primary_button_color ||
                                                landingPage?.settings
                                                    ?.secondaryColor ||
                                                "",
                                            color:
                                                landingPage?.sections?.hero
                                                    ?.ctaTextColor || "",
                                        }}>
                                        {landingPage?.call_to_action_text}
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div
                            className={styles.hero_section}
                            style={{
                                background: landingPage?.hero_banner_image
                                    ? `url(${landingPage?.hero_banner_image})`
                                    : getGradientBackground(
                                          landingPage?.sections?.hero
                                              ?.backgroundGradient || "",
                                      ),
                            }}>
                            <div className={styles.hero_container}>
                                <div className={styles.heading_container}>
                                    <h2
                                        className={styles.heading_title}
                                        style={{
                                            color:
                                                landingPage?.sections?.header
                                                    ?.textColor || "",
                                        }}>
                                        {landingPage?.sections?.header?.message}
                                    </h2>

                                    <p
                                        className={styles.heading_subtitle}
                                        style={{
                                            color:
                                                landingPage?.sections?.hero
                                                    ?.textColor || "",
                                        }}>
                                        {landingPage?.sections?.hero?.subtitle}
                                    </p>
                                </div>

                                <div className={styles.content_layout}>
                                    <div className={styles.video_container}>
                                        {landingPage?.video_url_in_s3 ? (
                                            <div
                                                className={
                                                    styles.video_iframe_container
                                                }>
                                                <video
                                                    ref={videoRef}
                                                    src={
                                                        landingPage?.video_url_in_s3
                                                    }
                                                    controls
                                                    title="Product Demo"
                                                    className={
                                                        styles.video_iframe
                                                    }
                                                />
                                            </div>
                                        ) : (
                                            <div
                                                className={
                                                    styles.video_placeholder
                                                }>
                                                <Video size={32} />
                                                <p>
                                                    Add video URL in the
                                                    settings panel
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className={styles.meeting_container}>
                                        {landingPage?.sections?.hero
                                            ?.alternativeMeetingUrl ? (
                                            <div
                                                className={
                                                    styles.meeting_content
                                                }>
                                                <h3
                                                    className={
                                                        styles.meeting_title
                                                    }>
                                                    Book a Meeting
                                                </h3>
                                                <p
                                                    className={
                                                        styles.meeting_description
                                                    }>
                                                    Click the button below to
                                                    schedule a call with our
                                                    team.
                                                </p>
                                                <Link
                                                    href={
                                                        landingPage?.sections
                                                            ?.hero
                                                            ?.alternativeMeetingUrl
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={
                                                        styles.meeting_button
                                                    }
                                                    style={{
                                                        backgroundColor:
                                                            landingPage?.primary_button_color ||
                                                            "",
                                                        color:
                                                            landingPage
                                                                ?.sections?.hero
                                                                ?.ctaTextColor ||
                                                            "",
                                                    }}>
                                                    {landingPage?.sections?.hero
                                                        ?.alternativeMeetingButtonText ||
                                                        "Schedule Meeting"}
                                                </Link>
                                            </div>
                                        ) : landingPage?.embed_url ? (
                                            <div
                                                className={
                                                    styles.calendly_container
                                                }>
                                                {isCalendlyUrl(
                                                    landingPage?.embed_url,
                                                ) ? (
                                                    <InlineWidget
                                                        url={
                                                            landingPage?.embed_url
                                                        }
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
                                                        src={
                                                            landingPage?.embed_url
                                                        }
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
                                        ) : (
                                            <div
                                                className={
                                                    styles.calendly_placeholder
                                                }>
                                                <Calendar size={32} />
                                                <p
                                                    className={
                                                        styles.calendly_placeholder_text
                                                    }>
                                                    Add Calendly URL in the
                                                    settings panel
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {landingPage?.call_to_action_url && (
                                    <div className={styles.cta_container}>
                                        <Link
                                            href={
                                                landingPage?.call_to_action_url
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={styles.cta_button}
                                            style={{
                                                backgroundColor:
                                                    landingPage?.primary_button_color ||
                                                    landingPage?.settings
                                                        ?.secondaryColor ||
                                                    "",
                                                color:
                                                    landingPage?.sections?.hero
                                                        ?.ctaTextColor ||
                                                    "#ffffff",
                                            }}>
                                            {landingPage?.call_to_action_text ||
                                                "Learn More"}
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        {landingPage?.sections?.testimonials?.showSection && (
                            <div
                                className={styles.testimonials_section}
                                style={{
                                    backgroundColor:
                                        landingPage?.sections?.testimonials
                                            ?.sectionBackgroundColor ||
                                        "#1A1A1A",
                                }}>
                                <div className={styles.section_container}>
                                    <h2
                                        className={styles.section_title}
                                        style={{
                                            color:
                                                landingPage?.sections
                                                    ?.testimonials
                                                    ?.sectionHeaderColor ||
                                                "#FFFFFF",
                                        }}>
                                        {landingPage?.sections?.testimonials
                                            ?.title || "Testimonials"}
                                    </h2>

                                    <div className={styles.testimonials_grid}>
                                        {(
                                            landingPage?.sections?.testimonials
                                                ?.widgets || []
                                        ).map((widget, index) => (
                                            <div
                                                key={index}
                                                className={
                                                    styles.testimonial_card
                                                }
                                                style={{
                                                    backgroundColor:
                                                        landingPage?.sections
                                                            ?.testimonials
                                                            ?.cardBackgroundColor ||
                                                        "#2D2D2D",
                                                    color:
                                                        landingPage?.sections
                                                            ?.testimonials
                                                            ?.cardTextColor ||
                                                        "#F0F0F0",
                                                }}>
                                                <div
                                                    className={
                                                        styles.testimonial_top_bar
                                                    }></div>
                                                <div
                                                    className={
                                                        styles.testimonial_avatar_container
                                                    }>
                                                    {widget?.data
                                                        ?.avatarUrl && (
                                                        <img
                                                            src={
                                                                widget?.data
                                                                    ?.avatarUrl
                                                            }
                                                            alt="Image"
                                                            className={
                                                                styles.testimonial_avatar
                                                            }
                                                        />
                                                    )}
                                                </div>
                                                <p
                                                    className={
                                                        styles.testimonial_quote
                                                    }
                                                    style={{
                                                        color:
                                                            landingPage
                                                                ?.sections
                                                                ?.testimonials
                                                                ?.cardTextColor ||
                                                            "#F0F0F0",
                                                    }}>
                                                    {widget?.data?.quote || ""}
                                                </p>
                                                <div
                                                    className={
                                                        styles.testimonial_footer
                                                    }
                                                    style={{
                                                        borderColor:
                                                            "rgba(255,255,255,0.1)",
                                                    }}>
                                                    <div
                                                        className={
                                                            styles.testimonial_author
                                                        }
                                                        style={{
                                                            color:
                                                                landingPage
                                                                    ?.sections
                                                                    ?.testimonials
                                                                    ?.cardTextColor ||
                                                                "#F0F0F0",
                                                        }}>
                                                        {widget?.data?.author ||
                                                            ""}
                                                    </div>
                                                    <div
                                                        className={
                                                            styles.testimonial_company
                                                        }
                                                        style={{
                                                            color:
                                                                landingPage
                                                                    ?.sections
                                                                    ?.testimonials
                                                                    ?.cardTextColor ||
                                                                "#F0F0F0",
                                                        }}>
                                                        {widget?.data
                                                            ?.company || ""}
                                                    </div>
                                                    <div
                                                        className={
                                                            styles.star_rating
                                                        }>
                                                        {[...Array(5)].map(
                                                            (_, i) => (
                                                                <Star
                                                                    key={`star-${widget?.id || index}-${i}`}
                                                                    size={14}
                                                                    fill={
                                                                        i <
                                                                        (widget
                                                                            ?.data
                                                                            ?.rating ||
                                                                            0)
                                                                            ? "#FFD700"
                                                                            : "none"
                                                                    }
                                                                    color={
                                                                        i <
                                                                        (widget
                                                                            ?.data
                                                                            ?.rating ||
                                                                            0)
                                                                            ? "#FFD700"
                                                                            : "#ccc"
                                                                    }
                                                                    className="inline-block"
                                                                />
                                                            ),
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {landingPage?.sections?.features?.showSection && (
                            <div
                                className={styles.features_section}
                                style={{
                                    backgroundColor:
                                        landingPage?.sections?.features
                                            ?.sectionBackgroundColor ||
                                        "#1A1A1A",
                                }}>
                                <div className={styles.section_container}>
                                    <h2
                                        className={styles.section_title}
                                        style={{
                                            color:
                                                landingPage?.sections?.features
                                                    ?.sectionHeaderColor ||
                                                "#FFFFFF",
                                        }}>
                                        {landingPage?.sections?.features
                                            ?.title || "Features"}
                                    </h2>

                                    <div className={styles.features_grid}>
                                        {(
                                            landingPage?.sections?.features
                                                ?.widgets || []
                                        ).map((widget, index) => (
                                            <div key={widget?.id || index}>
                                                <div
                                                    className={
                                                        styles.feature_card
                                                    }
                                                    style={{
                                                        backgroundColor:
                                                            landingPage
                                                                ?.sections
                                                                ?.features
                                                                ?.cardBackgroundColor ||
                                                            "#2D2D2D",
                                                        color:
                                                            landingPage
                                                                ?.sections
                                                                ?.features
                                                                ?.cardTextColor ||
                                                            "#F0F0F0",
                                                    }}>
                                                    <h3
                                                        className={
                                                            styles.feature_title
                                                        }
                                                        style={{
                                                            color:
                                                                landingPage
                                                                    ?.sections
                                                                    ?.features
                                                                    ?.cardTextColor ||
                                                                "#F0F0F0",
                                                        }}>
                                                        {widget?.data?.title ||
                                                            ""}
                                                    </h3>
                                                    <p
                                                        className={
                                                            styles.feature_text
                                                        }
                                                        style={{
                                                            color:
                                                                landingPage
                                                                    ?.sections
                                                                    ?.features
                                                                    ?.cardTextColor ||
                                                                "#F0F0F0",
                                                        }}>
                                                        {widget?.data?.text ||
                                                            ""}
                                                    </p>
                                                    {widget?.data?.link &&
                                                        widget?.data?.link
                                                            .length > 0 && (
                                                            <div
                                                                className={
                                                                    styles.feature_link_container
                                                                }
                                                                style={{
                                                                    borderColor:
                                                                        "rgba(255,255,255,0.1)",
                                                                }}>
                                                                <Link
                                                                    href={
                                                                        widget
                                                                            ?.data
                                                                            ?.link
                                                                    }
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    onClick={(
                                                                        e,
                                                                    ) =>
                                                                        e.stopPropagation()
                                                                    }
                                                                    className={
                                                                        styles.feature_link
                                                                    }>
                                                                    <span
                                                                        className={
                                                                            styles.feature_link_content
                                                                        }>
                                                                        Learn
                                                                        more
                                                                        <ExternalLink
                                                                            className={
                                                                                styles.external_link_icon
                                                                            }
                                                                        />
                                                                    </span>
                                                                </Link>
                                                            </div>
                                                        )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {landingPage?.call_to_action_url && (
                                        <div className={styles.cta_container}>
                                            <Link
                                                href={
                                                    landingPage?.call_to_action_url
                                                }
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={styles.cta_button}
                                                style={{
                                                    backgroundColor:
                                                        landingPage?.primary_button_color ||
                                                        landingPage?.settings
                                                            ?.secondaryColor ||
                                                        "",
                                                    color:
                                                        landingPage?.sections
                                                            ?.hero
                                                            ?.ctaTextColor ||
                                                        "#ffffff",
                                                }}>
                                                {landingPage?.call_to_action_text ||
                                                    "Learn More"}
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <div
                            className={styles.footer}
                            style={{
                                backgroundColor:
                                    landingPage?.settings?.primaryColor || "",
                            }}>
                            <p className={styles.footer_text}>
                                © {new Date().getFullYear()}{" "}
                                {landingPage?.sections?.footer?.companyName ||
                                    ""}
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default LandingPageSettingsForm;

function getGradientBackground(gradientType) {
    switch (gradientType) {
        case "black":
            return "linear-gradient(to bottom right, #000000, #333333)";
        case "blue":
            return "linear-gradient(to bottom right, #0050b3, #1890ff)";
        case "dark":
            return "linear-gradient(to bottom right, #121212, #2d2d2d)";
        case "white":
            return "#ffffff";
        case "white-gradient":
            return "linear-gradient(to bottom right, #ffffff, #f0f0f0)";
        case "dark-green":
            return "linear-gradient(to bottom right, #004d40, #00796b)";
        case "purple":
            return "linear-gradient(to bottom right, #4a148c, #7b1fa2)";
        case "red":
            return "linear-gradient(to bottom right, #b71c1c, #e53935)";
        case "orange":
            return "linear-gradient(to bottom right, #e65100, #f57c00)";
        case "teal":
            return "linear-gradient(to bottom right, #006064, #00acc1)";
        case "navy":
            return "linear-gradient(to bottom right, #001064, #0d47a1)";
        default:
            return "linear-gradient(to bottom right, #000000, #333333)";
    }
}
