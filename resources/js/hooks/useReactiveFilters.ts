import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

type FilterValues = Record<string, string>;

export function useReactiveFilters(url: string, debounceMs = 300) {
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [loading, setLoading] = useState(false);

    const cancelPending = useCallback(() => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    useEffect(() => {
        return cancelPending;
    }, [cancelPending]);

    const apply = useCallback(
        (values: FilterValues) => {
            cancelPending();
            const query: Record<string, string> = {};
            for (const [key, val] of Object.entries(values)) {
                const trimmed = val.trim();
                if (trimmed !== '') {
                    query[key] = trimmed;
                }
            }

            router.get(url, query, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            });
        },
        [cancelPending, url],
    );

    const applyDebounced = useCallback(
        (values: FilterValues) => {
            cancelPending();
            timerRef.current = setTimeout(() => {
                timerRef.current = null;
                apply(values);
            }, debounceMs);
        },
        [apply, cancelPending, debounceMs],
    );

    const reset = useCallback(() => {
        cancelPending();
        router.get(
            url,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    }, [cancelPending, url]);

    return { apply, applyDebounced, reset, loading };
}
