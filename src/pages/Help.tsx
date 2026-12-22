import { SvgCheckCircle } from '@ptrn/icons/CheckCircle';
import { SvgCancel } from '@ptrn/icons/Cancel';
import { Accordion } from '@ptrn/react/Accordion';
import { Button } from '@ptrn/react/Button';
import { Flex } from '@ptrn/react/Flex';
import { List } from '@ptrn/react/List';
import { ListCollection } from '@ptrn/react/ListCollection';
import { NavigationInPage } from '@ptrn/react/NavigationInPage';
import { NavigationSide } from '@ptrn/react/NavigationSide';
import { PageControl } from '@ptrn/react/PageControl';
import { Prose } from '@ptrn/react/Prose';
import { Search } from '@ptrn/react/Search';
import { Txt } from '@ptrn/react/Txt';
import { useEffect, useState } from 'react';

import { useHeaderHeight } from '../headerHeight';
import { href, navigate, useRoute } from '../route';

export const HELP_TOPICS = [
    { id: 'getting-started', label: 'Getting started' },
    { id: 'fees', label: 'Fees' },
    { id: 'park-rules', label: 'Park rules' },
    { id: 'faq', label: 'Questions' },
] as const;

const ARTICLES = [
    { label: 'How to request a picnic shelter', topic: 'getting-started' },
    { label: 'What a site plan is', topic: 'getting-started' },
    { label: 'Fee waivers for nonprofits', topic: 'fees' },
    { label: 'Paying your permit fee', topic: 'fees' },
    { label: 'Amplified sound rules', topic: 'park-rules' },
    { label: 'Bringing vehicles into a park', topic: 'park-rules' },
    { label: 'Rain dates', topic: 'faq' },
    { label: 'Changing the date of a permit', topic: 'faq' },
];

const TOUR = [
    { heading: 'Pick a park', body: 'Browse parks by neighborhood and check which dates are free.' },
    { heading: 'Send a request', body: 'Tell us who you are, what you are planning and when.' },
    { heading: 'Upload documents', body: 'Some permits need a site plan or proof of insurance.' },
    { heading: 'Get your permit', body: 'We email you within 3 business days. Pay the fee and you are set.' },
];

export function Help({ query: initialQuery }: { query?: string }) {
    const { topic } = useRoute();
    const [query, setQuery] = useState(initialQuery ?? '');
    const [step, setStep] = useState(0);
    const headerHeight = useHeaderHeight();

    useEffect(() => setQuery(initialQuery ?? ''), [initialQuery]);

    // The header links each topic as #/help?topic=<id>: scroll its section into view when it changes.
    useEffect(() => {
        if (topic) document.getElementById(`topic-${topic}`)?.scrollIntoView({ block: 'start' });
    }, [topic]);

    // A plural matches its singular ("fees" finds "fee"): drop a trailing s before matching.
    const needle = query.trim().toLowerCase().replace(/s$/, '');
    const results = needle ? ARTICLES.filter((article) => article.label.toLowerCase().includes(needle)) : [];

    return (
        <div className="help-layout">
            <aside className="help-side">
                <NavigationSide
                    aria-label="Help topics"
                    items={HELP_TOPICS.map((each) => ({
                        label: each.label,
                        href: href('help', { topic: each.id }),
                        current: each.id === topic,
                    }))}
                />
            </aside>

            <Flex direction="column" gap="32" className="help-main">
                <Flex direction="column" gap="8">
                    <Txt as="h1" variant="heading-h1">
                        Help
                    </Txt>
                    <Txt variant="body-large">Answers about park permits, fees and the rules for events.</Txt>
                </Flex>

                <Flex direction="column" gap="12">
                    <Search
                        aria-label="Search help"
                        name="help-search"
                        placeholder="Search help, such as fees"
                        value={query}
                        onChange={(next) => setQuery(next ?? '')}
                        items={ARTICLES.map((article) => ({ label: article.label }))}
                        onSubmit={(value) => navigate('help', { query: value })}
                    />
                    {query.trim() && (
                        <Txt aria-live="polite">
                            {results.length
                                ? `${results.length} ${results.length === 1 ? 'article matches' : 'articles match'} "${query.trim()}": ${results.map((each) => each.label).join(', ')}.`
                                : `Nothing matches "${query.trim()}".`}
                        </Txt>
                    )}
                </Flex>

                <section aria-labelledby="tour-heading" className="help-tour">
                    <Flex direction="column" gap="12">
                        <Txt as="h2" variant="heading-h3" id="tour-heading">
                            Quick tour
                        </Txt>
                        <div aria-live="polite">
                            <Txt as="h3" variant="heading-h5">
                                {`${step + 1}. ${TOUR[step].heading}`}
                            </Txt>
                            <Txt>{TOUR[step].body}</Txt>
                        </div>
                        <Flex align="center" gap="12">
                            <Button
                                label="Back"
                                variant="tertiary"
                                disabled={step === 0}
                                onClick={() => setStep(step - 1)}
                            />
                            <PageControl currentPage={step + 1} numPages={TOUR.length} />
                            <Button
                                label="Next"
                                variant="tertiary"
                                disabled={step === TOUR.length - 1}
                                onClick={() => setStep(step + 1)}
                            />
                        </Flex>
                    </Flex>
                </section>

                <div className="help-article">
                    <NavigationInPage
                        title="On this page"
                        headingLevel={2}
                        scrollOffset={headerHeight}
                        contentSelector=".help-prose"
                        headingSelector="h2"
                    />
                    <Prose as="article" className="help-prose">
                        <h2 id="topic-getting-started">Getting started</h2>
                        <p>
                            Most events in a city park need a permit: picnics of more than 25 people, weddings, races,
                            filming and anything with amplified sound. Send a request at least 14 days before the event.
                        </p>
                        <h2 id="topic-fees">Fees</h2>
                        <p>Fees are due after we approve your request.</p>
                        <table>
                            <caption>Permit fees</caption>
                            <thead>
                                <tr>
                                    <th scope="col">Permit</th>
                                    <th scope="col">Fee</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>Picnic shelter</td>
                                    <td>$75</td>
                                </tr>
                                <tr>
                                    <td>Special event</td>
                                    <td>$250</td>
                                </tr>
                                <tr>
                                    <td>Filming</td>
                                    <td>$400 a day</td>
                                </tr>
                            </tbody>
                        </table>
                        <h2 id="topic-park-rules">Park rules</h2>
                        <blockquote>
                            <p>Leave the park as you found it, or better.</p>
                        </blockquote>
                        <p>Every permit holder agrees to these rules:</p>
                    </Prose>
                </div>

                <List
                    items={[
                        { label: 'Bring your permit on the day', icon: <SvgCheckCircle />, iconColor: 'success' },
                        { label: 'Use the trash and recycling bins', icon: <SvgCheckCircle />, iconColor: 'success' },
                        { label: 'No glass bottles', icon: <SvgCancel />, iconColor: 'error' },
                        { label: 'No stakes in irrigated lawns', icon: <SvgCancel />, iconColor: 'error' },
                    ]}
                />

                <section aria-labelledby="topic-faq">
                    <Flex direction="column" gap="16">
                        <Txt as="h2" variant="heading-h3" id="topic-faq">
                            Questions
                        </Txt>
                        <Accordion
                            singleOpen
                            items={[
                                { title: 'How long does review take?', children: <Txt>Usually 3 business days.</Txt> },
                                {
                                    title: 'Can I get a refund?',
                                    children: <Txt>Yes, if you withdraw at least 7 days before the event.</Txt>,
                                },
                                {
                                    title: 'Do I need a permit for a small picnic?',
                                    children: <Txt>Not for fewer than 25 people without a shelter.</Txt>,
                                },
                            ]}
                        />
                    </Flex>
                </section>

                <section aria-labelledby="news-heading">
                    <Flex direction="column" gap="16">
                        <Txt as="h2" variant="heading-h3" id="news-heading">
                            Park news
                        </Txt>
                        <ListCollection
                            condensed
                            dateStyle="calendar"
                            headingLevel={3}
                            items={[
                                {
                                    heading: 'Harbor Park shelter reopens',
                                    date: '2026-12-02',
                                    meta: ['Parks department'],
                                },
                                { heading: 'Winter hours start', date: '2026-11-15', meta: ['Parks department'] },
                                {
                                    heading: 'New fee waiver for nonprofits',
                                    date: '2026-10-28',
                                    meta: ['Permit office'],
                                },
                            ]}
                        />
                    </Flex>
                </section>
            </Flex>
        </div>
    );
}
