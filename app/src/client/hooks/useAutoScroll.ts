import { useCallback, useEffect, useRef } from "react";

type UseAutoScrollProps = {
    scrollIntoViewOptions?: Parameters<HTMLElement["scrollIntoView"]>[0];
    // Pixels e.g. 10px
    scrollMarginTop?: string;
    scrollOnMount?: boolean;
};

// Automatically scroll to the target element when mounted
export const useAutoScroll = <T extends HTMLElement>(
    props?: UseAutoScrollProps,
) => {
    const ref = useRef<T | null>(null);

    const scrollIntoView = useCallback(
        (scrollIntoViewOptions = props?.scrollIntoViewOptions) => {
            if (!ref.current) {
                return;
            }

            ref.current.scrollIntoView(scrollIntoViewOptions);
        },
        [props?.scrollIntoViewOptions],
    );

    useEffect(() => {
        if (ref.current && props?.scrollMarginTop) {
            ref.current.style.scrollMarginTop = props?.scrollMarginTop;
        }
        if (!ref.current) {
            return;
        }

        if (props?.scrollOnMount) {
            scrollIntoView();
        }
    }, [props, scrollIntoView]);

    return { ref, scrollIntoView };
};
