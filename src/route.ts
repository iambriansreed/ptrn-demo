import { useSyncExternalStore } from 'react';

/** The three pages. Routing is the URL hash, so the built site works from any static host with no rewrites. */
export type Route = 'requests' | 'new' | 'settings';

export const HREF: Record<Route, string> = { requests: '#/', new: '#/new', settings: '#/settings' };

function current(): Route {
    const match = (Object.keys(HREF) as Route[]).find((route) => HREF[route] === location.hash);
    return match ?? 'requests';
}

function subscribe(onChange: () => void) {
    addEventListener('hashchange', onChange);
    return () => removeEventListener('hashchange', onChange);
}

export function useRoute(): Route {
    return useSyncExternalStore(subscribe, current);
}

export function navigate(route: Route) {
    location.hash = HREF[route];
}
