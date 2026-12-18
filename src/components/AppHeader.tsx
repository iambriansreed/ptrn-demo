import { SvgLightbulb } from '@ptrn/icons/Lightbulb';
import { SvgLightbulbOutline } from '@ptrn/icons/LightbulbOutline';
import { SvgPark } from '@ptrn/icons/Park';
import { Button } from '@ptrn/react/Button';
import { Flex } from '@ptrn/react/Flex';
import { Link } from '@ptrn/react/Link';
import { isDarkTheme, withDarkMode } from '@ptrn/react/utils/uiContext';

import { HREF, type Route } from '../route';
import { useTheme } from '../theme';

const NAV: { route: Route; label: string }[] = [
    { route: 'requests', label: 'Requests' },
    { route: 'new', label: 'New request' },
    { route: 'settings', label: 'Settings' },
];

export function AppHeader({ route }: { route: Route }) {
    const [theme, setTheme] = useTheme();
    const dark = isDarkTheme(theme);

    return (
        <header className="shell-header">
            <Flex align="center" justify="space-between" gap="16" wrap="wrap" className="shell-bar">
                <Flex align="center" gap="8">
                    <span className="brand-mark" aria-hidden="true">
                        <SvgPark />
                    </span>
                    <Link href={HREF.requests} label="Permit Center" size="large" variant="subtle" />
                </Flex>
                <Flex align="center" gap="16" wrap="wrap">
                    <nav aria-label="Main">
                        <Flex as="ul" gap="16" className="nav-list">
                            {NAV.map((item) => (
                                <li key={item.route}>
                                    <Link
                                        href={HREF[item.route]}
                                        label={item.label}
                                        variant="subtle"
                                        aria-current={item.route === route ? 'page' : undefined}
                                    />
                                </li>
                            ))}
                        </Flex>
                    </nav>
                    <Button
                        label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                        icon={dark ? <SvgLightbulbOutline /> : <SvgLightbulb />}
                        iconOnly
                        variant="tertiary"
                        onClick={() => setTheme(withDarkMode(theme, !dark))}
                    />
                </Flex>
            </Flex>
        </header>
    );
}
