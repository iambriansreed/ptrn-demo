import { useSyncExternalStore } from 'react';

/** The pages. Routing is the URL hash, so the built site works from any static host with no rewrites. */
export type Page = 'requests' | 'request' | 'new' | 'parks' | 'help' | 'account' | 'settings';

export type Route = { page: Page; id?: string; query?: string; topic?: string };

type Options = { id?: string; query?: string; topic?: string };

const PATHS: Record<Exclude<Page, 'request'>, string> = {
    requests: '/',
    new: '/new',
    parks: '/parks',
    help: '/help',
    account: '/account',
    settings: '/settings',
};

/** The href of a page; `id` is a request id, `query` a help search, `topic` a help section or request tab. */
export function href(page: Page, options: Options = {}): string {
    const params = new URLSearchParams();
    if (options.query) params.set('q', options.query);
    if (options.topic) params.set('topic', options.topic);
    const search = params.size ? `?${params}` : '';
    if (page === 'request') return `#/requests/${encodeURIComponent(options.id ?? '')}${search}`;
    return `#${PATHS[page]}${search}`;
}

function parse(hash: string): Route {
    const [path, search = ''] = hash.replace(/^#/, '').split('?');
    const params = new URLSearchParams(search);
    const query = params.get('q') ?? undefined;
    const topic = params.get('topic') ?? undefined;
    const request = /^\/requests\/(.+)$/.exec(path);
    if (request) return { page: 'request', id: decodeURIComponent(request[1]), topic };
    const page = (Object.keys(PATHS) as (keyof typeof PATHS)[]).find((key) => PATHS[key] === (path || '/'));
    return { page: page ?? 'requests', query, topic };
}

let cachedHash: string | undefined;
let cachedRoute: Route = { page: 'requests' };

function current(): Route {
    // useSyncExternalStore needs the same object back while nothing changed.
    if (location.hash !== cachedHash) {
        cachedHash = location.hash;
        cachedRoute = parse(location.hash);
    }
    return cachedRoute;
}

function subscribe(onChange: () => void) {
    addEventListener('hashchange', onChange);
    return () => removeEventListener('hashchange', onChange);
}

export function useRoute(): Route {
    return useSyncExternalStore(subscribe, current);
}

export function navigate(page: Page, options?: Options) {
    location.hash = href(page, options);
}
