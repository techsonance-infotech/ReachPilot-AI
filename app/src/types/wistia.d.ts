declare namespace JSX {
    interface IntrinsicElements {
        "wistia-player": {
            "media-id": string;
            aspect?: string;
            className?: string;
            autoplay?: boolean;
            [key: string]: string | number | boolean | undefined;
        };
    }
}
