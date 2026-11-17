import axios from "axios";
import sanitize from "sanitize-html";

export async function convertImageToBase64(url: string): Promise<string> {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    const buffer = Buffer.from(response.data, "binary");
    return buffer.toString("base64");
}

export async function convertImagesInEmailToBase64(html: string) {
    const urls: string[] = [];

    sanitize(html, {
        allowedTags: false,
        allowedAttributes: false,
        allowVulnerableTags: true,
        transformTags: {
            img: (tagName, attribs) => {
                if (attribs.src && attribs.src.startsWith("http")) {
                    urls.push(attribs.src);
                }

                return {
                    tagName,
                    attribs,
                };
            },
        },
    });

    const encodedImages: Record<string, string> = {};

    for (const url of urls) {
        encodedImages[url] = await convertImageToBase64(url);
    }

    return sanitize(html, {
        allowedSchemes: sanitize.defaults.allowedSchemes.concat(["data"]),
        allowedTags: false,
        allowedAttributes: false,
        allowVulnerableTags: true,
        transformTags: {
            img: (tagName, attribs) => {
                const encodedImage = encodedImages[attribs.src];
                const imageType = attribs.src?.split(".").pop();

                return {
                    tagName,
                    attribs: {
                        ...attribs,
                        src: encodedImage
                            ? `data:image/${imageType};base64,${encodedImage}`
                            : attribs.src,
                    },
                };
            },
        },
    });
}
