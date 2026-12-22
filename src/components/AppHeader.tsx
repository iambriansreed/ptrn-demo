import { SvgLightbulb } from '@ptrn/icons/Lightbulb';
import { SvgLightbulbOutline } from '@ptrn/icons/LightbulbOutline';
import { SvgPark } from '@ptrn/icons/Park';
import { Button } from '@ptrn/react/Button';
import { Flex } from '@ptrn/react/Flex';
import { MenuLanguage } from '@ptrn/react/MenuLanguage';
import { NavigationTop } from '@ptrn/react/NavigationTop';
import { isDarkTheme, withDarkMode } from '@ptrn/react/utils/uiContext';

import { useNotify } from '../notify';
import { HELP_TOPICS } from '../pages/Help';
import { href, navigate, type Route } from '../route';
import { useTheme } from '../theme';

export function AppHeader({ route }: { route: Route }) {
    const [theme, setTheme] = useTheme();
    const notify = useNotify();
    const dark = isDarkTheme(theme);
    const on = (...pages: Route['page'][]) => pages.includes(route.page);

    return (
        <header className="shell-header">
            <Flex justify="flex-end" align="center" gap="8" className="shell-utility">
                <MenuLanguage
                    variant="tertiary"
                    languages={[
                        { label: 'English', lang: 'en', current: true },
                        { label: 'Español', lang: 'es' },
                        { label: 'Tiếng Việt', lang: 'vi' },
                    ]}
                    onChange={(_lang, _item, event) => {
                        event?.preventDefault();
                        notify('Translations are not part of the demo.');
                    }}
                />
                <Button
                    label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                    icon={dark ? <SvgLightbulbOutline /> : <SvgLightbulb />}
                    iconOnly
                    variant="tertiary"
                    onClick={() => setTheme(withDarkMode(theme, !dark))}
                />
            </Flex>
            <NavigationTop
                title="Permit Center"
                href={href('requests')}
                logo={
                    <span className="brand-mark" aria-hidden="true">
                        <SvgPark />
                    </span>
                }
                items={[
                    { label: 'Requests', href: href('requests'), current: on('requests', 'request') },
                    { label: 'New request', href: href('new'), current: on('new') },
                    { label: 'Parks', href: href('parks'), current: on('parks') },
                    {
                        label: 'Help',
                        current: on('help'),
                        items: HELP_TOPICS.map((topic) => ({
                            label: topic.label,
                            href: href('help', { topic: topic.id }),
                        })),
                    },
                ]}
                secondaryItems={[
                    { label: 'Account', href: href('account'), current: on('account') },
                    { label: 'Settings', href: href('settings'), current: on('settings') },
                ]}
                onSearch={(query) => navigate('help', { query })}
            />
        </header>
    );
}
