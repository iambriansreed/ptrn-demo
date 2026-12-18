import { Button } from '@ptrn/react/Button';
import { Card } from '@ptrn/react/Card';
import { CheckboxGroupField } from '@ptrn/react/CheckboxGroupField';
import { DatePickerField } from '@ptrn/react/DatePickerField';
import { Divider } from '@ptrn/react/Divider';
import { Flex } from '@ptrn/react/Flex';
import { InputField } from '@ptrn/react/InputField';
import { InputPhoneField } from '@ptrn/react/InputPhoneField';
import { ProgressionStepper } from '@ptrn/react/ProgressionStepper';
import { RadioGroupField } from '@ptrn/react/RadioGroupField';
import { SelectField } from '@ptrn/react/SelectField';
import { TextareaField } from '@ptrn/react/TextareaField';
import { TimePickerField } from '@ptrn/react/TimePickerField';
import { Txt } from '@ptrn/react/Txt';
import { type FormEvent, useEffect, useRef, useState } from 'react';

import { GROUP_SIZES, labelOf, LOCATIONS, type PermitRequest, PERMITS } from '../data';
import { navigate } from '../route';

type Form = {
    name?: string;
    email?: string;
    phone?: string;
    permit?: string;
    location?: string;
    date?: string;
    time?: string;
    size?: string;
    notes?: string;
    agreements: string[];
};

const STEPS = [
    { name: 'Contact', subtext: 'Who is asking' },
    { name: 'Event', subtext: 'What, where and when' },
    { name: 'Review', subtext: 'Check and send' },
];

/** The sentences someone agrees to, as the checkbox labels themselves. Option labels wrap. */
const AGREEMENTS = [
    { value: 'rules', label: 'I will follow the park rules and leave the site as I found it.' },
    { value: 'contact', label: 'The city may contact me about this request.' },
];

/** Each step's required fields, with the message shown when one is left empty. */
function problems(step: number, form: Form): Partial<Record<keyof Form, string>> {
    const found: Partial<Record<keyof Form, string>> = {};
    if (step === 0) {
        if (!form.name?.trim()) found.name = 'Enter your full name.';
        if (!form.email?.trim()) found.email = 'Enter your email address.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) found.email = 'Enter an email address like name@example.com.';
    }
    if (step === 1) {
        if (!form.permit) found.permit = 'Choose the kind of permit.';
        if (!form.location) found.location = 'Choose where it will happen.';
        if (!form.date) found.date = 'Enter the date, as mm/dd/yyyy.';
        if (!form.size) found.size = 'Choose how many people will come.';
    }
    if (step === 2 && !form.agreements.includes('rules')) found.agreements = 'Agree to the park rules to send the request.';
    return found;
}

export function NewRequest({ nextId, onSubmit }: { nextId: string; onSubmit: (request: PermitRequest) => void }) {
    const [step, setStep] = useState(0);
    const [form, setForm] = useState<Form>({ agreements: [] });
    const [checked, setChecked] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const formRef = useRef<HTMLFormElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const shownStep = useRef(step);

    // A new step starts like a new page: scrolled to the top, so the stepper shows, with focus on the step's heading.
    // Focus alone would not scroll, since the browser counts a heading under the sticky header as on screen.
    useEffect(() => {
        if (shownStep.current === step) return;
        shownStep.current = step;
        scrollTo({ top: 0 });
        headingRef.current?.focus({ preventScroll: true });
    }, [step]);

    // After a failed attempt, focus the first field with an error so keyboard and screen reader users land on it.
    useEffect(() => {
        if (!attempts) return;
        const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
        const control = invalid?.matches('input, button, textarea')
            ? invalid
            : invalid?.querySelector<HTMLElement>('input, button, textarea');
        control?.focus();
    }, [attempts]);

    const errors = checked ? problems(step, form) : {};
    const set = <K extends keyof Form>(key: K) => (value: Form[K] | undefined) =>
        setForm((current) => ({ ...current, [key]: value }));
    const field = (key: keyof Form) => ({ invalid: Boolean(errors[key]), errorMessage: errors[key] });

    const next = (event: FormEvent) => {
        event.preventDefault();
        if (Object.keys(problems(step, form)).length) {
            setChecked(true);
            setAttempts((count) => count + 1);
            return;
        }
        setChecked(false);
        if (step < STEPS.length - 1) {
            setStep(step + 1);
            return;
        }
        onSubmit({
            id: nextId,
            permit: labelOf(PERMITS, form.permit),
            location: labelOf(LOCATIONS, form.location),
            date: form.date ?? '',
            status: 'Submitted',
        });
        navigate('requests');
    };

    return (
        <Flex direction="column" gap="32">
            <Flex direction="column" gap="8">
                <Txt as="h1" variant="heading-h1">
                    Request a permit
                </Txt>
                <Txt variant="body-large">It takes about five minutes. We reply by email within 3 business days.</Txt>
            </Flex>

            <ProgressionStepper steps={STEPS} completedStep={step} />

            <Card variant="outlined">
                <form noValidate onSubmit={next} ref={formRef}>
                    <Flex direction="column" gap="24" padding="24">
                        <h2 ref={headingRef} tabIndex={-1} className="step-heading">
                            <Txt variant="heading-h3">{STEPS[step].name}</Txt>
                        </h2>

                        {step === 0 && (
                            <>
                                <InputField
                                    label="Full name"
                                    name="name"
                                    required
                                    value={form.name}
                                    onChange={set('name')}
                                    autoComplete="name"
                                    {...field('name')}
                                />
                                <InputField
                                    label="Email"
                                    name="email"
                                    required
                                    helperText="We send updates about your request here."
                                    value={form.email}
                                    onChange={set('email')}
                                    autoComplete="email"
                                    inputProps={{ inputMode: 'email' }}
                                    {...field('email')}
                                />
                                <InputPhoneField
                                    label="Phone"
                                    labelTrailing="Optional"
                                    name="phone"
                                    initialCountryCode="US"
                                    value={form.phone}
                                    onChange={set('phone')}
                                />
                            </>
                        )}

                        {step === 1 && (
                            <>
                                <SelectField
                                    label="Permit"
                                    name="permit"
                                    required
                                    options={PERMITS}
                                    value={form.permit}
                                    onChange={set('permit')}
                                    {...field('permit')}
                                />
                                <SelectField
                                    label="Location"
                                    name="location"
                                    required
                                    options={LOCATIONS}
                                    value={form.location}
                                    onChange={set('location')}
                                    {...field('location')}
                                />
                                <Flex gap="16" wrap="wrap">
                                    <DatePickerField
                                        label="Date"
                                        name="date"
                                        required
                                        value={form.date}
                                        onChange={set('date')}
                                        {...field('date')}
                                    />
                                    <TimePickerField
                                        label="Start time"
                                        labelTrailing="Optional"
                                        name="time"
                                        value={form.time}
                                        onChange={set('time')}
                                    />
                                </Flex>
                                <RadioGroupField
                                    label="Group size"
                                    name="size"
                                    required
                                    options={GROUP_SIZES}
                                    value={form.size}
                                    onChange={set('size')}
                                    {...field('size')}
                                />
                            </>
                        )}

                        {step === 2 && (
                            <>
                                <Summary form={form} />
                                <Divider />
                                <TextareaField
                                    label="Anything else we should know"
                                    labelTrailing="Optional"
                                    name="notes"
                                    maxLength={500}
                                    value={form.notes}
                                    onChange={set('notes')}
                                />
                                <CheckboxGroupField
                                    label="Agreements"
                                    name="agreements"
                                    required
                                    options={AGREEMENTS}
                                    value={form.agreements}
                                    onChange={(value) => set('agreements')(value ?? [])}
                                    {...field('agreements')}
                                />
                            </>
                        )}

                        <Flex justify="space-between" gap="16" wrap="wrap">
                            <Button
                                label={step === 0 ? 'Cancel' : 'Back'}
                                variant="secondary"
                                onClick={() => {
                                    setChecked(false);
                                    if (step === 0) navigate('requests');
                                    else setStep(step - 1);
                                }}
                            />
                            <Button
                                label={step === STEPS.length - 1 ? 'Send request' : 'Continue'}
                                variant="primary"
                                type="submit"
                            />
                        </Flex>
                    </Flex>
                </form>
            </Card>
        </Flex>
    );
}

function Summary({ form }: { form: Form }) {
    const rows = [
        ['Name', form.name],
        ['Email', form.email],
        ['Phone', form.phone || 'Not given'],
        ['Permit', labelOf(PERMITS, form.permit)],
        ['Location', labelOf(LOCATIONS, form.location)],
        ['Date', [form.date, form.time].filter(Boolean).join(' at ')],
        ['Group size', labelOf(GROUP_SIZES, form.size)],
    ];
    return (
        <dl className="summary">
            {rows.map(([term, detail]) => (
                <div key={term}>
                    <dt>
                        <Txt variant="labels-base">{term ?? ''}</Txt>
                    </dt>
                    <dd>
                        <Txt>{detail ?? ''}</Txt>
                    </dd>
                </div>
            ))}
        </dl>
    );
}
