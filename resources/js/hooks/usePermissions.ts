import { usePage } from '@inertiajs/react';
import { useCallback, useMemo } from 'react';
import type { SharedProps } from '../types';

export function usePermissions() {
    const { props } = usePage<SharedProps>();
    const list = props.auth?.permissions;

    const granted = useMemo(() => new Set(list ?? []), [list]);

    const can = useCallback((permission: string) => granted.has(permission), [granted]);

    const canAny = useCallback(
        (...permissions: string[]) => permissions.some((permission) => granted.has(permission)),
        [granted],
    );

    return { permissions: granted, can, canAny };
}
