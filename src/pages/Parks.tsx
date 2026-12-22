import { SvgClose } from '@ptrn/icons/Close';
import { SvgPark } from '@ptrn/icons/Park';
import { Button } from '@ptrn/react/Button';
import { Calendar } from '@ptrn/react/Calendar';
import { Card } from '@ptrn/react/Card';
import { Chip } from '@ptrn/react/Chip';
import { Carousel } from '@ptrn/react/Carousel';
import { CheckboxGroup } from '@ptrn/react/CheckboxGroup';
import { EmptyState } from '@ptrn/react/EmptyState';
import { Flex } from '@ptrn/react/Flex';
import { InlineAlert } from '@ptrn/react/InlineAlert';
import { ListCollection } from '@ptrn/react/ListCollection';
import { ListItem } from '@ptrn/react/ListItem';
import { Menu } from '@ptrn/react/Menu';
import { Pagination } from '@ptrn/react/Pagination';
import { Select } from '@ptrn/react/Select';
import { Truncated } from '@ptrn/react/Truncated';
import { Txt } from '@ptrn/react/Txt';
import { type KeyboardEvent, useId, useMemo, useState } from 'react';

import { type Park, PARKS } from '../data';
import { href, navigate } from '../route';

const NEIGHBORHOODS = ['All', 'Downtown', 'Riverside', 'Oak Hill', 'Harbor'] as const;
type Neighborhood = (typeof NEIGHBORHOODS)[number];

const FEATURES = [
    { value: 'shelter', label: 'Picnic shelter' },
    { value: 'restrooms', label: 'Restrooms' },
    { value: 'dogs', label: 'Dogs allowed' },
];

const SORTS = [
    { value: 'name', label: 'Name, A to Z' },
    { value: 'largest', label: 'Largest first' },
    { value: 'smallest', label: 'Smallest first' },
];

const PER_PAGE = 4;
const FEATURED = PARKS.slice(0, 5);

/** Booked dates are fake: any date whose day of the month is a multiple of 3. */
const isBooked = (date: Date) => date.getDate() % 3 === 0;

export function Parks() {
    const [neighborhood, setNeighborhood] = useState<Neighborhood>('All');
    const [features, setFeatures] = useState<string[]>([]);
    const [sort, setSort] = useState('name');
    const [page, setPage] = useState(1);
    const [date, setDate] = useState<Date>();
    const headingId = useId();

    const parks = useMemo(() => {
        const matches = PARKS.filter(
            (park) =>
                (neighborhood === 'All' || park.neighborhood === neighborhood) &&
                features.every((feature) => park.features.includes(feature as Park['features'][number])),
        );
        return [...matches].sort((a, b) =>
            sort === 'largest'
                ? b.acres - a.acres
                : sort === 'smallest'
                  ? a.acres - b.acres
                  : a.name.localeCompare(b.name),
        );
    }, [neighborhood, features, sort]);

    const numPages = Math.max(1, Math.ceil(parks.length / PER_PAGE));
    const shown = parks.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    const chooseNeighborhood = (next: Neighborhood) => {
        setNeighborhood(next);
        setPage(1);
    };

    // Menu has no keyboard handling of its own, so the listbox arrow keys are wired here.
    const onMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        const at = NEIGHBORHOODS.indexOf(neighborhood);
        const next = event.key === 'ArrowDown' ? at + 1 : event.key === 'ArrowUp' ? at - 1 : at;
        if (next === at || next < 0 || next >= NEIGHBORHOODS.length) return;
        event.preventDefault();
        chooseNeighborhood(NEIGHBORHOODS[next]);
    };

    return (
        <Flex direction="column" gap="32">
            <Flex direction="column" gap="8">
                <Txt as="h1" variant="heading-h1">
                    Parks
                </Txt>
                <Txt variant="body-large">Find a park for your event, then check which dates are free.</Txt>
            </Flex>

            <section aria-labelledby={`${headingId}-featured`}>
                <Flex direction="column" gap="16">
                    <Txt as="h2" variant="heading-h3" id={`${headingId}-featured`}>
                        Featured parks
                    </Txt>
                    <Carousel label="Featured parks" itemWidth="min(320px, 85%)">
                        {FEATURED.map((park) => (
                            <Card
                                key={park.id}
                                variant="outlined"
                                heading={park.name}
                                headingLevel={3}
                                media={
                                    <div className="park-media" aria-hidden="true">
                                        <SvgPark />
                                    </div>
                                }
                                footer={
                                    <Button
                                        label="Request this park"
                                        variant="secondary"
                                        onClick={() => navigate('new')}
                                    />
                                }
                            >
                                <Flex direction="column" gap="4">
                                    <Truncated label={park.address}>{park.address}</Truncated>
                                    <Txt variant="body-small">{`${park.acres} acres, ${park.neighborhood}`}</Txt>
                                </Flex>
                            </Card>
                        ))}
                    </Carousel>
                </Flex>
            </section>

            <section aria-labelledby={`${headingId}-all`}>
                <Flex direction="column" gap="16">
                    <Txt as="h2" variant="heading-h3" id={`${headingId}-all`}>
                        All parks
                    </Txt>
                    <div className="parks-layout">
                        <Flex direction="column" gap="20">
                            <Flex direction="column" gap="8">
                                <Txt as="h3" variant="labels-base" id={`${headingId}-hood`}>
                                    Neighborhood
                                </Txt>
                                <Menu
                                    role="listbox"
                                    aria-labelledby={`${headingId}-hood`}
                                    tabIndex={0}
                                    aria-activedescendant={`${headingId}-hood-${neighborhood}`}
                                    onKeyDown={onMenuKeyDown}
                                >
                                    {NEIGHBORHOODS.map((each) => (
                                        <ListItem
                                            key={each}
                                            id={`${headingId}-hood-${each}`}
                                            role="option"
                                            // The listbox takes focus and moves aria-activedescendant, so options stay out
                                            // of the tab order. ListItem makes every clickable item a tab stop otherwise.
                                            tabIndex={-1}
                                            aria-selected={each === neighborhood}
                                            label={each}
                                            onClick={() => chooseNeighborhood(each)}
                                        />
                                    ))}
                                </Menu>
                            </Flex>
                            <Flex direction="column" gap="8">
                                <Txt as="h3" variant="labels-base">
                                    Features
                                </Txt>
                                <CheckboxGroup
                                    aria-label="Features"
                                    name="features"
                                    options={FEATURES}
                                    value={features}
                                    onChange={(next) => {
                                        setFeatures(next ?? []);
                                        setPage(1);
                                    }}
                                />
                            </Flex>
                        </Flex>

                        <Flex direction="column" gap="16">
                            <Flex align="center" justify="space-between" gap="12" wrap="wrap">
                                <Txt aria-live="polite">{`${parks.length} ${parks.length === 1 ? 'park' : 'parks'}`}</Txt>
                                <Select
                                    aria-label="Sort parks"
                                    name="sort"
                                    options={SORTS}
                                    value={sort}
                                    onChange={(next) => setSort(next ?? 'name')}
                                />
                            </Flex>
                            {(neighborhood !== 'All' || features.length > 0) && (
                                <Flex gap="8" wrap="wrap" aria-label="Active filters" role="group">
                                    {neighborhood !== 'All' && (
                                        <Chip
                                            label={neighborhood}
                                            aria-label={`Remove filter: ${neighborhood}`}
                                            trailingIcon={<SvgClose />}
                                            onClick={() => chooseNeighborhood('All')}
                                        />
                                    )}
                                    {features.map((feature) => {
                                        const label = FEATURES.find((each) => each.value === feature)!.label;
                                        return (
                                            <Chip
                                                key={feature}
                                                label={label}
                                                aria-label={`Remove filter: ${label}`}
                                                trailingIcon={<SvgClose />}
                                                onClick={() => setFeatures(features.filter((each) => each !== feature))}
                                            />
                                        );
                                    })}
                                </Flex>
                            )}
                            {shown.length ? (
                                <>
                                    <ListCollection
                                        headingLevel={4}
                                        items={shown.map((park) => ({
                                            heading: park.name,
                                            href: href('new'),
                                            description: park.description,
                                            meta: [park.neighborhood, `${park.acres} acres`],
                                            tags: park.features.map(
                                                (feature) => FEATURES.find((each) => each.value === feature)!.label,
                                            ),
                                        }))}
                                    />
                                    <Pagination numPages={numPages} value={page} onChange={setPage} />
                                </>
                            ) : (
                                <EmptyState
                                    header="No parks match"
                                    body="Try another neighborhood or fewer features."
                                    callToAction={{
                                        label: 'Clear filters',
                                        onClick: () => {
                                            chooseNeighborhood('All');
                                            setFeatures([]);
                                        },
                                    }}
                                />
                            )}
                        </Flex>
                    </div>
                </Flex>
            </section>

            <section aria-labelledby={`${headingId}-dates`}>
                <Flex direction="column" gap="16">
                    <Txt as="h2" variant="heading-h3" id={`${headingId}-dates`}>
                        Check a date
                    </Txt>
                    <Txt>Pick a date to see whether the main lawn at Riverside Park is free.</Txt>
                    <div className="parks-calendar">
                        <Calendar
                            label="Riverside Park main lawn"
                            value={date}
                            onChange={setDate}
                            minDate={new Date()}
                        />
                    </div>
                    <div aria-live="polite">
                        {date &&
                            (isBooked(date) ? (
                                <InlineAlert
                                    variant="error"
                                    label={`${formatDate(date)} is booked. Try another date.`}
                                />
                            ) : (
                                <InlineAlert
                                    variant="success"
                                    label={`${formatDate(date)} is free. Send a request to hold it.`}
                                />
                            ))}
                    </div>
                </Flex>
            </section>
        </Flex>
    );
}

const formatDate = (date: Date) => date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
