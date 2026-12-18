import { SvgSearch } from '@ptrn/icons/Search';
import { BannerAlert } from '@ptrn/react/BannerAlert';
import { Card } from '@ptrn/react/Card';
import { EmptyState } from '@ptrn/react/EmptyState';
import { Flex } from '@ptrn/react/Flex';
import { Grid } from '@ptrn/react/Grid';
import { Input } from '@ptrn/react/Input';
import { Table } from '@ptrn/react/Table';
import { Tag } from '@ptrn/react/Tag';
import { Txt } from '@ptrn/react/Txt';
import { useState } from 'react';

import type { PermitRequest, RequestStatus } from '../data';
import { navigate } from '../route';

const STATUS_COLOR = {
    Approved: 'success',
    'In review': 'info',
    'Needs info': 'warning',
    Submitted: 'base',
} as const satisfies Record<RequestStatus, string>;

export function Requests({ requests }: { requests: PermitRequest[] }) {
    const [query, setQuery] = useState('');
    const [bannerOpen, setBannerOpen] = useState(true);

    const wanted = query.trim().toLowerCase();
    const shown = requests.filter((request) =>
        [request.id, request.permit, request.location, request.status].some((text) =>
            text.toLowerCase().includes(wanted),
        ),
    );
    const count = (status: RequestStatus) => requests.filter((request) => request.status === status).length;

    return (
        <Flex direction="column" gap="32">
            <Flex direction="column" gap="8">
                <Txt as="h1" variant="heading-h1">
                    Your requests
                </Txt>
                <Txt variant="body-large">Track the permits you asked for, and what each one still needs.</Txt>
            </Flex>

            {bannerOpen && (
                <BannerAlert
                    variant="informational"
                    header="Park shelters are open for summer"
                    body="Shelters at every park can be booked from May 1 through September 30."
                    callToAction={{ label: 'Book a shelter', onClick: () => navigate('new') }}
                    onClose={() => setBannerOpen(false)}
                />
            )}

            <Grid columns={3} gap="16" minColumnWidth="200px">
                <Stat label="In review" value={count('In review') + count('Submitted')} />
                <Stat label="Need your attention" value={count('Needs info')} />
                <Stat label="Approved" value={count('Approved')} />
            </Grid>

            <Card variant="outlined">
                <Flex direction="column" gap="24" padding="24">
                    <Flex align="center" justify="space-between" gap="16" wrap="wrap">
                        <Txt as="h2" variant="heading-h3">
                            All requests
                        </Txt>
                        {/* Input, not SearchBar: SearchBar is an autocomplete, and with no items it answers every query with "No results found". */}
                        <Input
                            name="request-search"
                            aria-label="Search requests"
                            placeholder="Search by permit, place or status"
                            leading={<SvgSearch />}
                            value={query}
                            onChange={(next) => setQuery(next ?? '')}
                            inputProps={{ enterKeyHint: 'search' }}
                        />
                    </Flex>
                    {shown.length > 0 ? (
                        <Table
                            title="Permit requests"
                            data={shown}
                            pageSize={5}
                            columns={[
                                { key: 'id', label: 'Request', width: '120px', sort: 'string' },
                                { key: 'permit', label: 'Permit', sort: 'string' },
                                { key: 'location', label: 'Location', sort: 'string' },
                                { key: 'date', label: 'Date', width: '130px', sort: 'date' },
                                {
                                    key: 'status',
                                    label: 'Status',
                                    width: '140px',
                                    formatter: (row) => (
                                        <Tag label={row.status} color={STATUS_COLOR[row.status]} variant="pill" />
                                    ),
                                },
                            ]}
                        />
                    ) : (
                        <EmptyState
                            header={requests.length ? 'No requests match' : 'No requests yet'}
                            body={
                                requests.length
                                    ? 'Try a different permit, place or status.'
                                    : 'When you ask for a permit, it shows up here.'
                            }
                            callToAction={
                                requests.length
                                    ? { label: 'Clear the search', onClick: () => setQuery('') }
                                    : { label: 'Request a permit', onClick: () => navigate('new') }
                            }
                        />
                    )}
                </Flex>
            </Card>
        </Flex>
    );
}

function Stat({ label, value }: { label: string; value: number }) {
    return (
        <Card variant="outlined">
            <Flex direction="column" gap="4" padding="20">
                <Txt variant="display-semibold-medium">{String(value)}</Txt>
                <Txt variant="labels-base">{label}</Txt>
            </Flex>
        </Card>
    );
}
