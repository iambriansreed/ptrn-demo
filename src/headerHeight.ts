import { useSyncExternalStore } from 'react';

/**
 * The height of the sticky `.shell-header`, in pixels, kept current with a ResizeObserver (it changes as the header
 * wraps or its menu opens). App writes it to `--shell-header-height` for the CSS, and NavigationInPage takes it as
 * `scrollOffset`, so neither sticky columns nor scrolled-to headings sit under the header.
 */
export function useHeaderHeight(): number {
    return useSyncExternalStore(subscribe, read, () => 0);
}

function read() {
    return Math.ceil(document.querySelector('.shell-header')?.getBoundingClientRect().height ?? 0);
}

function subscribe(notify: () => void) {
    const observer = new ResizeObserver(notify);
    let frame = 0;
    // The header renders in the same commit as its readers, so it may not be in the document yet: look each frame.
    const watch = () => {
        const header = document.querySelector('.shell-header');
        if (header) observer.observe(header);
        else frame = requestAnimationFrame(watch);
    };
    watch();
    return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
    };
}
