import { useMemo } from "react";

export const STATUS_STYLES = {
    SUCCESS: { backgroundColor: 'var(--color-success-subtle)', color: 'var(--color-success)' },
    ERROR: { backgroundColor: 'var(--color-error-subtle)', color: 'var(--color-error)' },
    WARNING: { backgroundColor: 'var(--color-warning-subtle)', color: 'var(--color-warning)' },
    INFO: { backgroundColor: 'var(--color-info-subtle)', color: 'var(--color-info)' },
    FALLBACK: { backgroundColor: 'var(--color-fallback)', color: 'var(--color-black)' },
};

export const STATUS_MAP = {
    // Success
    COMPLETED: 'SUCCESS',
    SUCCESS: 'SUCCESS',
    PENDING: 'WARNING',
    IN_PROGRESS: 'INFO',
    APPROVED: 'SUCCESS',
    REJECTED: 'ERROR',
    CANCELLED: 'ERROR',
    ON_HOLD: 'WARNING',
    ACTIVE: 'SUCCESS',
    SUSPENDED: 'WARNING',
    AT_RISK: 'ERROR',
    PASS: 'SUCCESS',
    PARTIAL:"INFO",
};

export const useChipStatusColors = (status) => {
    return useMemo(() => {
        if (!status) return STATUS_STYLES.FALLBACK;
        const normalized = String(status)
            .trim()
            .toUpperCase()
            .replace(/\s+/g, "_");
        if (STATUS_MAP[normalized]) {
            return STATUS_STYLES[STATUS_MAP[normalized]];
        }
        return STATUS_STYLES.FALLBACK;
    }, [status]);
};