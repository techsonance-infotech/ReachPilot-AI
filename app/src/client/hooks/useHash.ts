"use client";

import { useState, useEffect, useCallback } from "react";

type HashSet = Map<string, string>;

interface UseHashReturn {
    hash: string;
    hashSet: HashSet;
    setHash: (newHash: string) => void;
    addToHash: (key: string, value: string) => void;
    removeFromHash: (key: string) => void;
    hasInHash: (key: string) => boolean;
}

function parseHash(hash: string): HashSet {
    const hashSet = new Map<string, string>();
    if (hash.startsWith("#")) {
        hash = hash.slice(1);
    }
    const pairs = hash.split("&");
    pairs.forEach((pair) => {
        const [key, value] = pair.split("=");
        if (key && value) {
            hashSet.set(key, value);
        }
    });
    return hashSet;
}

function stringifyHashSet(hashSet: HashSet): string {
    return Array.from(hashSet.entries())
        .map(([key, value]) => `${key}=${value}`)
        .join("&");
}

export function useHash(): UseHashReturn {
    const [hash, setHashState] = useState("");
    const [hashSet, setHashSet] = useState<HashSet>(new Map());

    const handleHashChange = useCallback(() => {
        const newHash = window.location.hash;
        setHashState(newHash);
        setHashSet(parseHash(newHash));
    }, []);

    useEffect(() => {
        // Initialize hash and hashSet on the client-side
        setHashState(window.location.hash);
        setHashSet(parseHash(window.location.hash));

        window.addEventListener("hashchange", handleHashChange);
        return () => {
            window.removeEventListener("hashchange", handleHashChange);
        };
    }, [handleHashChange]);

    const setHash = useCallback(
        (newHash: string) => {
            if (newHash !== hash) {
                window.location.hash = newHash;
            }
        },
        [hash],
    );

    const addToHash = useCallback(
        (key: string, value: string) => {
            const newHashSet = new Map(hashSet);
            newHashSet.set(key, value);
            const newHash = "#" + stringifyHashSet(newHashSet);
            setHash(newHash);
        },
        [hashSet, setHash],
    );

    const removeFromHash = useCallback(
        (key: string) => {
            const newHashSet = new Map(hashSet);
            newHashSet.delete(key);
            const newHash = "#" + stringifyHashSet(newHashSet);
            setHash(newHash);
        },
        [hashSet, setHash],
    );

    const hasInHash = useCallback(
        (key: string) => {
            return hashSet.has(key);
        },
        [hashSet],
    );

    return { hash, hashSet, setHash, addToHash, removeFromHash, hasInHash };
}
