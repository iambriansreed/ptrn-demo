import { BannerOfficial } from '@ptrn/react/BannerOfficial';
import { SiteAlert } from '@ptrn/react/SiteAlert';
import { Snackbar } from '@ptrn/react/Snackbar';
import { UIProvider } from '@ptrn/react/UIProvider';
import { useCallback, useEffect, useRef, useState } from 'react';

import { AppFooter } from './components/AppFooter';
import { AppHeader } from './components/AppHeader';
import { MobileNav } from './components/MobileNav';
import { type PermitRequest, type RequestStatus, SAMPLE_REQUESTS } from './data';
import { useHeaderHeight } from './headerHeight';
import { NotifyContext } from './notify';
import { Account } from './pages/Account';
import { Help } from './pages/Help';
import { NewRequest } from './pages/NewRequest';
import { Parks } from './pages/Parks';
import { RequestDetail } from './pages/RequestDetail';
import { Requests } from './pages/Requests';
import { Settings } from './pages/Settings';
import { type Page, type Route, useRoute } from './route';
import { initialTheme } from './theme';

const TITLES: Record<Page, string> = {
    requests: 'Your requests',
    request: 'Request',
    new: 'Request a permit',
    parks: 'Parks',
    help: 'Help',
    account: 'Your account',
    settings: 'Settings',
};

export function App() {
    return (
        <UIProvider defaultTheme={initialTheme()}>
            <Shell />
        </UIProvider>
    );
}

function Shell() {
    const route = useRoute();
    const [requests, setRequests] = useState<PermitRequest[]>(SAMPLE_REQUESTS);
    const [message, setMessage] = useState<string>();
    const main = useRef<HTMLElement>(null);
    const firstRender = useRef(true);
    const notify = useCallback((text: string) => setMessage(text), []);
    const headerHeight = useHeaderHeight();

    // The CSS reads the sticky header's height for scroll-padding-top and the sticky help topics.
    useEffect(() => {
        document.documentElement.style.setProperty('--shell-header-height', `${headerHeight}px`);
    }, [headerHeight]);

    // A new page is announced like a page load: its title changes and focus moves to the content.
    useEffect(() => {
        document.title = `${route.page === 'request' ? `Request ${route.id}` : TITLES[route.page]} - Permit Center`;
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        // Instant, not the smooth scrolling ptrn's base styles set: a smooth scroll can be cut short by the new page's
        // layout and leave the page part way down.
        main.current?.focus({ preventScroll: true });
        scrollTo({ top: 0, behavior: 'instant' });
    }, [route.page, route.id]);

    const setStatus = (id: string, status: RequestStatus) =>
        setRequests((current) => current.map((request) => (request.id === id ? { ...request, status } : request)));

    return (
        <NotifyContext.Provider value={notify}>
            <div className="shell">
                <SiteAlert
                    slim
                    body="This is a demo. Permit Center and the City of Riverton are not real, and nothing you enter is sent anywhere."
                />
                <BannerOfficial domain="gov" />
                <AppHeader route={route} />
                <main className="shell-main" ref={main} tabIndex={-1}>
                    <CurrentPage route={route} requests={requests} setRequests={setRequests} setStatus={setStatus} />
                </main>
                <AppFooter />
                <MobileNav
                    route={route}
                    needsInfo={requests.filter((request) => request.status === 'Needs info').length}
                />
                <Snackbar
                    open={message !== undefined}
                    text={message ?? ''}
                    timeout={6000}
                    onClose={() => setMessage(undefined)}
                />
            </div>
        </NotifyContext.Provider>
    );
}

function CurrentPage({
    route,
    requests,
    setRequests,
    setStatus,
}: {
    route: Route;
    requests: PermitRequest[];
    setRequests: (update: (current: PermitRequest[]) => PermitRequest[]) => void;
    setStatus: (id: string, status: RequestStatus) => void;
}) {
    switch (route.page) {
        case 'request':
            return (
                <RequestDetail
                    key={route.id}
                    request={requests.find((request) => request.id === route.id)}
                    onWithdraw={(id) => setStatus(id, 'Withdrawn')}
                />
            );
        case 'new':
            return (
                <NewRequest
                    nextId={`PC-${1059 + requests.length - SAMPLE_REQUESTS.length}`}
                    onSubmit={(request) => setRequests((current) => [request, ...current])}
                />
            );
        case 'parks':
            return <Parks />;
        case 'help':
            return <Help query={route.query} />;
        case 'account':
            return <Account />;
        case 'settings':
            return <Settings requestCount={requests.length} onClearRequests={() => setRequests(() => [])} />;
        default:
            return <Requests requests={requests} />;
    }
}
