import { SvgAccountCircle } from '@ptrn/icons/AccountCircle';
import { SvgAddCircle } from '@ptrn/icons/AddCircle';
import { SvgList } from '@ptrn/icons/List';
import { SvgPark } from '@ptrn/icons/Park';
import { BottomNavigation } from '@ptrn/react/BottomNavigation';

import { href, type Route } from '../route';

/**
 * The app-style bar for phones. app.css shows it only below 640px, where NavigationTop folds into its menu. Every option
 * has an href, so it is a landmark of links that change the page, not a tab list.
 */
export function MobileNav({ route, needsInfo }: { route: Route; needsInfo: number }) {
    const value = route.page === 'request' ? 'requests' : route.page;
    return (
        <div className="mobile-nav">
            <BottomNavigation
                label="Shortcuts"
                mode="fixed"
                variant="elevated"
                value={value}
                options={[
                    {
                        value: 'requests',
                        label: 'Requests',
                        href: href('requests'),
                        icon: <SvgList />,
                        badge: needsInfo || undefined,
                        badgeLabel: 'need info',
                    },
                    { value: 'new', label: 'New', href: href('new'), icon: <SvgAddCircle /> },
                    { value: 'parks', label: 'Parks', href: href('parks'), icon: <SvgPark /> },
                    { value: 'account', label: 'Account', href: href('account'), icon: <SvgAccountCircle /> },
                ]}
            />
        </div>
    );
}
