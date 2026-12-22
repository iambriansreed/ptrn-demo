import { ButtonGroup } from '@ptrn/react/ButtonGroup';
import { Card } from '@ptrn/react/Card';
import { CheckboxGroupField } from '@ptrn/react/CheckboxGroupField';
import { CheckboxOption } from '@ptrn/react/CheckboxOption';
import { ChipGroup } from '@ptrn/react/ChipGroup';
import { ComboBox } from '@ptrn/react/ComboBox';
import { type DateMemorableValue, dateMemorableToDate } from '@ptrn/react/DateMemorable';
import { DateMemorableField } from '@ptrn/react/DateMemorableField';
import { DatePickerField } from '@ptrn/react/DatePickerField';
import { DatePickerRange, type DatePickerRangeValue } from '@ptrn/react/DatePickerRange';
import { Divider } from '@ptrn/react/Divider';
import { Field } from '@ptrn/react/Field';
import { Flex } from '@ptrn/react/Flex';
import { InlineAlert } from '@ptrn/react/InlineAlert';
import { InputField } from '@ptrn/react/InputField';
import { InputNumberField } from '@ptrn/react/InputNumberField';
import { InputPhoneField } from '@ptrn/react/InputPhoneField';
import { OTPInputField } from '@ptrn/react/OTPInputField';
import { Portal } from '@ptrn/react/Portal';
import { ProgressCircle } from '@ptrn/react/ProgressCircle';
import { ProgressionStepper } from '@ptrn/react/ProgressionStepper';
import { RadioGroupField } from '@ptrn/react/RadioGroupField';
import { Scrim } from '@ptrn/react/Scrim';
import { SelectField } from '@ptrn/react/SelectField';
import { Slider } from '@ptrn/react/Slider';
import { TextareaField } from '@ptrn/react/TextareaField';
import { TimePickerField } from '@ptrn/react/TimePickerField';
import { Txt } from '@ptrn/react/Txt';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';

import { AMENITIES, GROUP_SIZES, labelOf, LOCATIONS, type PermitRequest, PERMITS } from '../data';
import { useNotify } from '../notify';
import { navigate } from '../route';

/** The code the demo "texts" you. */
const DEMO_CODE = '123456';
/** Permits that run over several days pick a date range instead of one date. */
const MULTI_DAY = ['filming', 'special-event'];

type Form = {
    name?: string;
    email?: string;
    phone?: string;
    birthDate?: DateMemorableValue;
    textUpdates: boolean;
    code?: string;
    permit?: string;
    range?: DatePickerRangeValue;
    vehicles?: number;
    setup: number;
    amenities: string[];
    location?: string;
    date?: string;
    time?: string;
    size?: string;
    notes?: string;
    agreements: string[];
};

const STEPS = [
    { name: 'Contact', subtext: 'Who is asking' },
    { name: 'Verify', subtext: 'Confirm your phone or email' },
    { name: 'Event', subtext: 'What, where and when' },
    { name: 'Review', subtext: 'Check and send' },
];

/** The sentences someone agrees to, as the checkbox labels themselves. Option labels wrap. */
const AGREEMENTS = [
    { value: 'rules', label: 'I will follow the park rules and leave the site as I found it.' },
    { value: 'contact', label: 'The city may contact me about this request.' },
];

/** Each step's required fields, with the message shown when one is left empty. */
const yearsSince = (date: Date) => {
    const now = new Date();
    const years = now.getFullYear() - date.getFullYear();
    const before =
        now.getMonth() < date.getMonth() || (now.getMonth() === date.getMonth() && now.getDate() < date.getDate());
    return before ? years - 1 : years;
};

function problems(step: number, form: Form): Partial<Record<keyof Form, string>> {
    const found: Partial<Record<keyof Form, string>> = {};
    if (step === 0) {
        if (!form.name?.trim()) found.name = 'Enter your full name.';
        if (!form.email?.trim()) found.email = 'Enter your email address.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
            found.email = 'Enter an email address like name@example.com.';
        const born = dateMemorableToDate(form.birthDate);
        if (!born) found.birthDate = 'Enter your date of birth, such as April 28 1990.';
        else if (yearsSince(born) < 18) found.birthDate = 'You must be 18 or older to request a permit.';
    }
    if (step === 1 && form.code !== DEMO_CODE) found.code = `Enter the 6-digit code. In this demo it is ${DEMO_CODE}.`;
    if (step === 2) {
        if (!form.permit) found.permit = 'Choose the kind of permit.';
        if (!form.location) found.location = 'Choose where it will happen.';
        if (form.permit && MULTI_DAY.includes(form.permit)) {
            if (!form.range?.start || !form.range.end) found.range = 'Enter the first and last day, as mm/dd/yyyy.';
        } else if (!form.date) found.date = 'Enter the date, as mm/dd/yyyy.';
        if (!form.size) found.size = 'Choose how many people will come.';
    }
    if (step === 3 && !form.agreements.includes('rules'))
        found.agreements = 'Agree to the park rules to send the request.';
    return found;
}

export function NewRequest({ nextId, onSubmit }: { nextId: string; onSubmit: (request: PermitRequest) => void }) {
    const [step, setStep] = useState(0);
    const [form, setForm] = useState<Form>({ agreements: [], amenities: [], textUpdates: false, setup: 30 });
    const [sending, setSending] = useState(false);
    const notify = useNotify();
    const id = useId();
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
    const set =
        <K extends keyof Form>(key: K) =>
        (value: Form[K] | undefined) =>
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
        setSending(true);
        // A pretend round trip, long enough to see the scrim.
        setTimeout(() => {
            onSubmit({
                id: nextId,
                permit: labelOf(PERMITS, form.permit),
                location: labelOf(LOCATIONS, form.location),
                date: dateText(form),
                status: 'Submitted',
            });
            notify(`Request ${nextId} was sent. We will email you within 3 business days.`);
            navigate('requests');
        }, 1200);
    };
    const multiDay = Boolean(form.permit && MULTI_DAY.includes(form.permit));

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
                                    type="email"
                                    {...field('email')}
                                />
                                <InputPhoneField
                                    label="Phone"
                                    labelTrailing="Optional"
                                    name="phone"
                                    initialCountryCode="US"
                                    international
                                    value={form.phone}
                                    onChange={(next) => set('phone')(next)}
                                />
                                <DateMemorableField
                                    label="Date of birth"
                                    helperText="You must be 18 or older."
                                    name="birth-date"
                                    required
                                    value={form.birthDate}
                                    onChange={set('birthDate')}
                                    {...field('birthDate')}
                                />
                                <CheckboxOption
                                    name="text-updates"
                                    value="yes"
                                    label="Text me when my request changes"
                                    description="Uses the phone number above. Message rates may apply."
                                    checked={form.textUpdates}
                                    onChange={(on) => set('textUpdates')(on)}
                                />
                            </>
                        )}

                        {step === 1 && (
                            <>
                                <InlineAlert
                                    variant="informational"
                                    label={`We sent a code to ${form.phone || form.email}. In this demo the code is ${DEMO_CODE}.`}
                                />
                                <OTPInputField
                                    label="Verification code"
                                    name="code"
                                    length={6}
                                    required
                                    value={form.code ?? ''}
                                    onChange={(value) => set('code')(value)}
                                    {...field('code')}
                                />
                            </>
                        )}

                        {step === 2 && (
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
                                <Field
                                    label="Park"
                                    helperText="Start typing a park's name."
                                    required
                                    controlId={`${id}-park`}
                                    errorMessage={errors.location}
                                >
                                    <ComboBox
                                        id={`${id}-park`}
                                        name="location"
                                        required
                                        options={LOCATIONS}
                                        value={form.location ?? ''}
                                        onChange={(next) => set('location')(next || undefined)}
                                        invalid={Boolean(errors.location)}
                                    />
                                </Field>
                                <Flex gap="16" wrap="wrap">
                                    {multiDay ? (
                                        <DatePickerRange
                                            name="dates"
                                            label="Event dates"
                                            startLabel="First day"
                                            endLabel="Last day"
                                            helperText="mm/dd/yyyy"
                                            required
                                            value={form.range}
                                            onChange={set('range')}
                                            invalid={Boolean(errors.range)}
                                            errorMessage={errors.range}
                                        />
                                    ) : (
                                        <DatePickerField
                                            label="Date"
                                            name="date"
                                            required
                                            value={form.date}
                                            onChange={set('date')}
                                            {...field('date')}
                                        />
                                    )}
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
                                <InputNumberField
                                    label="Vehicles"
                                    helperText="Cars or trucks that need to drive onto the grass, up to 10."
                                    name="vehicles"
                                    min={0}
                                    max={10}
                                    value={form.vehicles}
                                    onChange={(next) => set('vehicles')(next)}
                                />
                                <Slider
                                    label="Setup time"
                                    name="setup"
                                    min={0}
                                    max={120}
                                    step={15}
                                    marks
                                    value={form.setup}
                                    onChange={(next) => set('setup')(next)}
                                    formatNumber={(value) => `${value} min`}
                                />
                                <Flex direction="column" gap="8">
                                    <Txt variant="labels-base" id={`${id}-amenities`}>
                                        Amenities you need
                                    </Txt>
                                    <ChipGroup
                                        aria-labelledby={`${id}-amenities`}
                                        overflow="wrap"
                                        items={AMENITIES.map((amenity) => ({
                                            label: amenity,
                                            selected: form.amenities.includes(amenity),
                                            onClick: () =>
                                                set('amenities')(
                                                    form.amenities.includes(amenity)
                                                        ? form.amenities.filter((each) => each !== amenity)
                                                        : [...form.amenities, amenity],
                                                ),
                                        }))}
                                    />
                                </Flex>
                            </>
                        )}

                        {step === 3 && (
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

                        <ButtonGroup
                            align="spread"
                            buttons={[
                                {
                                    label: step === 0 ? 'Cancel' : 'Back',
                                    variant: 'secondary',
                                    onClick: () => {
                                        setChecked(false);
                                        if (step === 0) navigate('requests');
                                        else setStep(step - 1);
                                    },
                                },
                                {
                                    label: step === STEPS.length - 1 ? 'Send request' : 'Continue',
                                    variant: 'primary',
                                    type: 'submit',
                                    disabled: sending,
                                },
                            ]}
                        />
                    </Flex>
                </form>
            </Card>

            {sending && (
                <Portal>
                    <Scrim visible blocking />
                    <div className="sending" role="status">
                        <ProgressCircle label="Sending your request" size="large" labelPosition="bottom" />
                    </div>
                </Portal>
            )}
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
        ['Date', [dateText(form), form.time && clockTime(form.time)].filter(Boolean).join(' at ')],
        ['Group size', labelOf(GROUP_SIZES, form.size)],
        ['Vehicles', String(form.vehicles ?? 0)],
        ['Setup time', `${form.setup} min`],
        ['Amenities', form.amenities.join(', ') || 'None'],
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

/** TimePicker's value is 24-hour `HH:mm`; show it the way the field does ("22:30" reads "10:30 PM"). */
function clockTime(value: string) {
    const [hours, minutes] = value.split(':').map(Number);
    return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
}

function dateText(form: Form) {
    if (form.permit && MULTI_DAY.includes(form.permit))
        return form.range ? `${form.range.start} to ${form.range.end}` : '';
    return form.date ?? '';
}
