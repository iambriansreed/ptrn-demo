import { Button } from '@ptrn/react/Button';
import { Card } from '@ptrn/react/Card';
import { CharacterCount, characterCountHintId, isOverCharacterCount } from '@ptrn/react/CharacterCount';
import { Field } from '@ptrn/react/Field';
import { Flex } from '@ptrn/react/Flex';
import { Modal } from '@ptrn/react/Modal';
import { SelectField } from '@ptrn/react/SelectField';
import { SwitchOption } from '@ptrn/react/SwitchOption';
import { Textarea } from '@ptrn/react/Textarea';
import { Txt } from '@ptrn/react/Txt';
import { isDarkTheme, LIGHT_THEMES, lightThemeOf, type LightTheme, withDarkMode } from '@ptrn/react/utils/uiContext';
import { type ReactNode, useId, useRef, useState } from 'react';

import { useNotify } from '../notify';
import { useTheme } from '../theme';

const THEME_NAMES: Record<LightTheme, string> = {
    default: 'Default',
    'project-theme': 'Project theme',
    forest: 'Forest',
    lagoon: 'Lagoon',
    plum: 'Plum',
    berry: 'Berry',
    clay: 'Clay',
};

export function Settings({ requestCount, onClearRequests }: { requestCount: number; onClearRequests: () => void }) {
    const [theme, setTheme] = useTheme();
    const dark = isDarkTheme(theme);
    const [email, setEmail] = useState(true);
    const [text, setText] = useState(false);
    const [confirming, setConfirming] = useState(false);
    // Once the requests are gone the delete button is disabled and cannot take focus back from the dialog, so focus goes
    // to the section it was in.
    const dataSection = useRef<HTMLElement>(null);
    const deleted = useRef(false);
    const notify = useNotify();
    const id = useId();
    const [weekStart, setWeekStart] = useState('sunday');
    const [signature, setSignature] = useState<string>();

    return (
        <Flex direction="column" gap="32">
            <Txt as="h1" variant="heading-h1">
                Settings
            </Txt>

            <Section
                title="Appearance"
                description="Every theme comes from @ptrn/styles, in a light and a dark version."
            >
                <SelectField
                    label="Theme"
                    name="theme"
                    options={LIGHT_THEMES.map((value) => ({ value, label: THEME_NAMES[value] }))}
                    value={lightThemeOf(theme)}
                    onChange={(value) => value && setTheme(withDarkMode(value as LightTheme, dark))}
                />
                <SwitchOption
                    name="dark"
                    value="dark"
                    label="Dark mode"
                    description="Use the dark version of the theme."
                    checked={dark}
                    onChange={(on) => setTheme(withDarkMode(theme, on))}
                />
            </Section>

            <Section title="Calendar" description="How dates are shown when you pick one.">
                <SelectField
                    label="Week starts on"
                    name="week-start"
                    native
                    options={[
                        { value: 'sunday', label: 'Sunday' },
                        { value: 'monday', label: 'Monday' },
                    ]}
                    value={weekStart}
                    onChange={(value) => value && setWeekStart(value)}
                />
            </Section>

            <Section title="Email signature" description="Added to the end of every message you send a reviewer.">
                <Field label="Signature" controlId={`${id}-signature`}>
                    <Textarea
                        id={`${id}-signature`}
                        name="signature"
                        value={signature}
                        onChange={setSignature}
                        aria-describedby={characterCountHintId(`${id}-signature`)}
                        // A standalone CharacterCount does not mark its control, so say it is over the limit here.
                        invalid={isOverCharacterCount(signature, 120)}
                    />
                </Field>
                <CharacterCount id={`${id}-signature`} value={signature} maxLength={120} />
            </Section>

            <Section title="Notifications" description="How we tell you a request has changed.">
                <SwitchOption name="email-updates" value="email" label="Email" checked={email} onChange={setEmail} />
                <SwitchOption
                    name="text-updates"
                    value="text"
                    label="Text message"
                    description="Standard message rates may apply."
                    checked={text}
                    onChange={setText}
                />
            </Section>

            <Section
                title="Your data"
                description={`You have ${requestCount} requests on file.`}
                innerRef={(element) => {
                    dataSection.current = element;
                }}
            >
                <Flex>
                    <Button
                        label="Delete all requests"
                        variant="secondary"
                        destructive
                        disabled={requestCount === 0}
                        onClick={() => setConfirming(true)}
                    />
                </Flex>
            </Section>

            <Modal
                open={confirming}
                header="Delete all requests?"
                description="Confirm deleting every request."
                cancelButton="Keep them"
                callToAction={{
                    label: 'Delete requests',
                    destructive: true,
                    onClick: () => {
                        deleted.current = true;
                        onClearRequests();
                        setConfirming(false);
                        notify('Your requests were deleted.');
                    },
                }}
                onClose={() => setConfirming(false)}
                returnFocus={() => (deleted.current ? dataSection.current : null)}
            >
                <Txt>Requests that are still in review are withdrawn. This cannot be undone.</Txt>
            </Modal>
        </Flex>
    );
}

function Section({
    title,
    description,
    innerRef,
    children,
}: {
    title: string;
    description: string;
    /** Makes the card focusable from script, for focus to land on when a control in it goes away. */
    innerRef?: (element: HTMLElement | null) => void;
    children: ReactNode;
}) {
    return (
        <Card variant="outlined" innerRef={innerRef} tabIndex={innerRef ? -1 : undefined}>
            <Flex direction="column" gap="20" padding="24">
                <Flex direction="column" gap="4">
                    <Txt as="h2" variant="heading-h3">
                        {title}
                    </Txt>
                    <Txt variant="body-small">{description}</Txt>
                </Flex>
                {children}
            </Flex>
        </Card>
    );
}
