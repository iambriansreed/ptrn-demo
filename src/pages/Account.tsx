import { Avatar } from '@ptrn/react/Avatar';
import { Badge } from '@ptrn/react/Badge';
import { BadgeDot } from '@ptrn/react/BadgeDot';
import { Button } from '@ptrn/react/Button';
import { Card } from '@ptrn/react/Card';
import { Checkbox } from '@ptrn/react/Checkbox';
import { Field } from '@ptrn/react/Field';
import { Flag, type FlagCode } from '@ptrn/react/Flag';
import { Flex } from '@ptrn/react/Flex';
import { Form } from '@ptrn/react/Form';
import { Input } from '@ptrn/react/Input';
import { InputField } from '@ptrn/react/InputField';
import { ListItem } from '@ptrn/react/ListItem';
import { PasswordField } from '@ptrn/react/PasswordField';
import { Radio } from '@ptrn/react/Radio';
import { RadioGroup } from '@ptrn/react/RadioGroup';
import { RadioOption } from '@ptrn/react/RadioOption';
import { SelectField } from '@ptrn/react/SelectField';
import { Switch } from '@ptrn/react/Switch';
import { ToggleOption } from '@ptrn/react/ToggleOption';
import { Txt } from '@ptrn/react/Txt';
import { type FormEvent, type ReactNode, useId, useState } from 'react';

import { useNotify } from '../notify';

const PASSWORD_RULES = [
    { label: 'At least 12 characters', test: (value: string) => value.length >= 12 },
    { label: 'One uppercase letter', test: '[A-Z]' },
    { label: 'One number', test: /\d/ },
];

const COUNTRIES: { value: FlagCode; label: string }[] = [
    { value: 'us', label: 'United States' },
    { value: 'ca', label: 'Canada' },
    { value: 'mx', label: 'Mexico' },
    { value: 'gb', label: 'United Kingdom' },
];

const NOTIFICATIONS = [
    { id: 'status', label: 'Request status changes', unread: 2 },
    { id: 'messages', label: 'New messages from reviewers', unread: 1 },
    { id: 'news', label: 'Park news', unread: 0 },
];

export function Account() {
    const notify = useNotify();
    const id = useId();

    const [signInEmail, setSignInEmail] = useState<string>();
    const [signInPassword, setSignInPassword] = useState<string>();
    const [newPassword, setNewPassword] = useState<string>();
    const [newEmail, setNewEmail] = useState<string>();

    const [street, setStreet] = useState<string>('123 Main St');
    const [zip, setZip] = useState<string>();
    const [country, setCountry] = useState<string>('us');

    const [accountType, setAccountType] = useState('person');
    const [contactBy, setContactBy] = useState('email');
    const [reminders, setReminders] = useState({ week: true, day: true, hour: false });
    const [terms, setTerms] = useState(false);
    const [language, setLanguage] = useState<string>('en');
    const [notifications, setNotifications] = useState<Record<string, boolean>>({
        status: true,
        messages: true,
        news: false,
    });

    const submit = (message: string) => (event: FormEvent) => {
        event.preventDefault();
        notify(message);
    };

    return (
        <Flex direction="column" gap="40">
            <Txt as="h1" variant="heading-h1">
                Account
            </Txt>

            <Card variant="outlined">
                <Flex align="center" gap="16">
                    <BadgeDot color="secondary">
                        <Avatar name="Jordan Rivera" size="large" showIcon={false} />
                    </BadgeDot>
                    <Flex direction="column" gap="4">
                        <Txt as="h2" variant="heading-h4">
                            Jordan Rivera
                        </Txt>
                        <Txt variant="body-small">Signed in. Permit holder since 2024.</Txt>
                    </Flex>
                </Flex>
            </Card>

            <div className="account-forms">
                <Form legend="Sign in" requiredNote onSubmit={submit('You are signed in.')}>
                    <InputField
                        label="Email"
                        name="signin-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={signInEmail}
                        onChange={setSignInEmail}
                    />
                    <PasswordField
                        label="Password"
                        name="signin-password"
                        autoComplete="current-password"
                        required
                        value={signInPassword}
                        onChange={setSignInPassword}
                    />
                    <Flex>
                        <Button type="submit" label="Sign in" />
                    </Flex>
                </Form>

                <Form legend="Create an account" requiredNote onSubmit={submit('Your account was created.')}>
                    <InputField
                        label="Email"
                        name="new-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={newEmail}
                        onChange={setNewEmail}
                    />
                    <PasswordField
                        label="Password"
                        name="new-password"
                        autoComplete="new-password"
                        required
                        requirements={PASSWORD_RULES}
                        value={newPassword}
                        onChange={setNewPassword}
                    />
                    <ToggleOption label="I agree to the park rules" description="You can read them in Help.">
                        <Checkbox name="terms" value="agree" checked={terms} onChange={setTerms} />
                    </ToggleOption>
                    <Flex>
                        <Button type="submit" label="Create account" disabled={!terms} />
                    </Flex>
                </Form>
            </div>

            <Form large legend="Mailing address" onSubmit={submit('Your address was saved.')}>
                <InputField
                    label="Street"
                    name="street"
                    autoComplete="street-address"
                    value={street}
                    onChange={(next) => setStreet(next ?? '')}
                />
                <Field label="ZIP code" helperText="For example, 12345 or 12345-6789" controlId={`${id}-zip`}>
                    <Input
                        id={`${id}-zip`}
                        name="zip"
                        autoComplete="postal-code"
                        mask="zip"
                        value={zip}
                        onChange={setZip}
                    />
                </Field>
                <SelectField
                    label="Country"
                    name="country"
                    options={COUNTRIES.map((each) => ({
                        value: each.value,
                        label: each.label,
                        leading: <Flag code={each.value} size={20} aria-hidden="true" />,
                    }))}
                    value={country}
                    onChange={(next) => setCountry(next ?? 'us')}
                />
                <Flex>
                    <Button type="submit" label="Save address" />
                </Flex>
            </Form>

            <Section title="Account type">
                <div role="radiogroup" aria-label="Account type" className="option-stack">
                    <RadioOption
                        name="account-type"
                        value="person"
                        label="A person"
                        description="For your own picnics and parties."
                        checked={accountType === 'person'}
                        onChange={(on) => on && setAccountType('person')}
                    />
                    <RadioOption
                        name="account-type"
                        value="organization"
                        label="An organization"
                        description="For nonprofits and businesses. Fee waivers may apply."
                        checked={accountType === 'organization'}
                        onChange={(on) => on && setAccountType('organization')}
                    />
                </div>
            </Section>

            <Section title="Contact me by">
                <div role="radiogroup" aria-label="Contact me by">
                    {[
                        { value: 'email', label: 'Email' },
                        { value: 'text', label: 'Text message' },
                        { value: 'mail', label: 'Mail' },
                    ].map((each) => (
                        <ListItem
                            key={each.value}
                            label={each.label}
                            leading={
                                <Radio
                                    name="contact-by"
                                    value={each.value}
                                    aria-label={each.label}
                                    checked={contactBy === each.value}
                                    onChange={(on) => on && setContactBy(each.value)}
                                />
                            }
                        />
                    ))}
                </div>
            </Section>

            <Section title="Reminders before an event">
                {(
                    [
                        { key: 'week', label: 'One week before' },
                        { key: 'day', label: 'One day before' },
                        { key: 'hour', label: 'One hour before' },
                    ] as const
                ).map((each) => (
                    <ListItem
                        key={each.key}
                        label={each.label}
                        trailing={
                            <Switch
                                name={`reminder-${each.key}`}
                                value={each.key}
                                aria-label={each.label}
                                checked={reminders[each.key]}
                                onChange={(on) => setReminders((current) => ({ ...current, [each.key]: on }))}
                            />
                        }
                    />
                ))}
            </Section>

            <Section title="Language for emails">
                <RadioGroup
                    aria-label="Language for emails"
                    name="email-language"
                    value={language}
                    onChange={(next) => setLanguage(next ?? 'en')}
                    options={[
                        { value: 'en', label: 'English' },
                        { value: 'es', label: 'Español' },
                        { value: 'vi', label: 'Tiếng Việt' },
                    ]}
                />
            </Section>

            <Section title="Notifications">
                {NOTIFICATIONS.map((each) => (
                    <ListItem
                        key={each.id}
                        label={each.label}
                        leading={
                            <Checkbox
                                name="notifications"
                                value={each.id}
                                aria-label={each.label}
                                checked={notifications[each.id]}
                                onChange={(on) => setNotifications((current) => ({ ...current, [each.id]: on }))}
                            />
                        }
                        trailing={each.unread ? <Badge count={each.unread} color="primary" /> : undefined}
                    />
                ))}
            </Section>
        </Flex>
    );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    const headingId = useId();
    return (
        <section aria-labelledby={headingId}>
            <Flex direction="column" gap="8">
                <Txt as="h2" variant="heading-h4" id={headingId}>
                    {title}
                </Txt>
                {children}
            </Flex>
        </section>
    );
}
