import { useUIContext } from '@ptrn/react/hooks/useUIContext';
import { COLOR_THEMES, type ColorTheme } from '@ptrn/react/utils/uiContext';
import { useCallback } from 'react';

const STORAGE_KEY = 'ptrn-demo:theme';

function isColorTheme(value: string | null): value is ColorTheme {
    return (COLOR_THEMES as readonly (string | null)[]).includes(value);
}

/**
 * The theme to start with, for UIProvider's `defaultTheme`: the one the visitor picked last, else the light or dark
 * default to match their system.
 */
export function initialTheme(): ColorTheme {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isColorTheme(saved)) return saved;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'default-dark' : 'default';
}

/** The current theme, and a setter that also remembers the choice for the next visit. */
export function useTheme(): [ColorTheme, (theme: ColorTheme) => void] {
    const { theme, setTheme } = useUIContext();
    const change = useCallback(
        (next: ColorTheme) => {
            localStorage.setItem(STORAGE_KEY, next);
            setTheme(next);
        },
        [setTheme],
    );
    return [theme, change];
}
