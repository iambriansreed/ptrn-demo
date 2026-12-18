import { Snackbar } from '@ptrn/react/Snackbar';
import { StylesProvider } from '@ptrn/react/StylesProvider';
import { UIProvider } from '@ptrn/react/UIProvider';
import { useEffect, useRef, useState } from 'react';

import { AppFooter } from './components/AppFooter';
import { AppHeader } from './components/AppHeader';
import { type PermitRequest, SAMPLE_REQUESTS } from './data';
import { NewRequest } from './pages/NewRequest';
import { Requests } from './pages/Requests';
import { Settings } from './pages/Settings';
import { type Route, useRoute } from './route';
import { initialTheme } from './theme';

const TITLES: Record<Route, string> = {
    requests: 'Your requests',
    new: 'Request a permit',
    settings: 'Settings',
};

export function App() {
    return (
        <UIProvider defaultTheme={initialTheme()}>
            <StylesProvider />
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

    // A new page is announced like a page load: its title changes and focus moves to the content.
    useEffect(() => {
        document.title = `${TITLES[route]} - Permit Center`;
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        main.current?.focus();
        scrollTo({ top: 0 });
    }, [route]);

    return (
        <div className="shell">
            <AppHeader route={route} />
            <main className="shell-main" ref={main} tabIndex={-1}>
                {route === 'requests' && <Requests requests={requests} />}
                {route === 'new' && (
                    <NewRequest
                        nextId={`PC-${1059 + requests.length - SAMPLE_REQUESTS.length}`}
                        onSubmit={(request) => {
                            setRequests((current) => [request, ...current]);
                            setMessage(`Request ${request.id} was sent. We will email you within 3 business days.`);
                        }}
                    />
                )}
                {route === 'settings' && (
                    <Settings
                        requestCount={requests.length}
                        onClearRequests={() => {
                            setRequests([]);
                            setMessage('Your requests were deleted.');
                        }}
                    />
                )}
            </main>
            <AppFooter />
            <Snackbar
                open={message !== undefined}
                text={message ?? ''}
                timeout={6000}
                onClose={() => setMessage(undefined)}
            />
        </div>
    );
}
