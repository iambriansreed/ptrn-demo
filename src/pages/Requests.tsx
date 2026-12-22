import { SvgAdd } from '@ptrn/icons/Add';
import { SvgMoreVert } from '@ptrn/icons/MoreVert';
import { BannerAlert } from '@ptrn/react/BannerAlert';
import { Card } from '@ptrn/react/Card';
import { EmptyState } from '@ptrn/react/EmptyState';
import { Fab } from '@ptrn/react/Fab';
import { Flex } from '@ptrn/react/Flex';
import { Grid } from '@ptrn/react/Grid';
import { Link } from '@ptrn/react/Link';
import { MenuButton } from '@ptrn/react/MenuButton';
import { ProgressCircle } from '@ptrn/react/ProgressCircle';
import { Search } from '@ptrn/react/Search';
import { SegmentedControl } from '@ptrn/react/SegmentedControl';
import { Skeleton } from '@ptrn/react/Skeleton';
import { SkeletonText } from '@ptrn/react/SkeletonText';
import { Table } from '@ptrn/react/Table';
import { Tag } from '@ptrn/react/Tag';
import { Txt } from '@ptrn/react/Txt';
import { useEffect, useState } from 'react';

import type { PermitRequest, RequestStatus } from '../data';
import { href, navigate } from '../route';

/** The requests "load" once per page load, so the skeletons show. */
let loaded = false;

const SHOW = {
    all: () => true,
    open: (status: RequestStatus) => ['Submitted', 'In review', 'Needs info'].includes(status),
    approved: (status: RequestStatus) => status === 'Approved',
};

const STATUS_COLOR = {
    Approved: 'success',
    'In review': 'info',
    'Needs info': 'warning',
    Submitted: 'base',
    Withdrawn: 'error',
} as const satisfies Record<RequestStatus, string>;

export function Requests({ requests }: { requests: PermitRequest[] }) {
    const [query, setQuery] = useState('');
    const [show, setShow] = useState<keyof typeof SHOW>('all');
    const [bannerOpen, setBannerOpen] = useState(true);
    const [loading, setLoading] = useState(!loaded);

    useEffect(() => {
        if (!loading) return;
        const timer = setTimeout(() => {
            loaded = true;
            setLoading(false);
        }, 800);
        return () => clearTimeout(timer);
    }, [loading]);

    const wanted = query.trim().toLowerCase();
    const shown = requests.filter(
        (request) =>
            SHOW[show](request.status) &&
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
                <Stat loading={loading} label="In review" value={count('In review') + count('Submitted')} />
                <Stat loading={loading} label="Need your attention" value={count('Needs info')} />
                <Stat loading={loading} label="Approved" value={count('Approved')} />
            </Grid>

            <Card variant="outlined">
                <Flex direction="column" gap="24" padding="24">
                    <Flex align="center" justify="space-between" gap="16" wrap="wrap">
                        <Txt as="h2" variant="heading-h3">
                            All requests
                        </Txt>
                        <Search
                            name="request-search"
                            aria-label="Search requests"
                            placeholder="Search by permit, place or status"
                            hideSubmitButton
                            value={query}
                            onChange={(next) => setQuery(next ?? '')}
                        />
                    </Flex>
                    <SegmentedControl
                        label="Show"
                        value={show}
                        onChange={(next) => setShow(next as keyof typeof SHOW)}
                        options={[
                            { value: 'all', label: 'All' },
                            { value: 'open', label: 'Open' },
                            { value: 'approved', label: 'Approved' },
                        ]}
                    />
                    {loading ? (
                        <Flex direction="column" gap="16">
                            <ProgressCircle label="Loading your requests" labelPosition="right" />
                            <SkeletonText lines={4} />
                        </Flex>
                    ) : shown.length > 0 ? (
                        <Table
                            title="Permit requests"
                            data={shown}
                            pageSize={5}
                            columns={[
                                {
                                    key: 'id',
                                    label: 'Request',
                                    width: '120px',
                                    sort: 'string',
                                    formatter: (row) => <Link href={href('request', { id: row.id })} label={row.id} />,
                                },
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
                                {
                                    key: 'actions',
                                    label: 'Actions',
                                    width: '90px',
                                    align: 'center',
                                    formatter: (row) => (
                                        <MenuButton
                                            label={`Actions for ${row.id}`}
                                            icon={<SvgMoreVert />}
                                            iconOnly
                                            variant="tertiary"
                                            placement="bottom-end"
                                            items={[
                                                { label: 'View', href: href('request', { id: row.id }) },
                                                {
                                                    label: 'Upload documents',
                                                    href: href('request', { id: row.id, topic: 'documents' }),
                                                },
                                                {
                                                    label: 'Withdraw',
                                                    disabled: row.status === 'Approved' || row.status === 'Withdrawn',
                                                    href: href('request', { id: row.id, topic: 'withdraw' }),
                                                },
                                            ]}
                                        />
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

            <Fab label="New request" icon={<SvgAdd />} container="page" onClick={() => navigate('new')} />
        </Flex>
    );
}

function Stat({ loading, label, value }: { loading: boolean; label: string; value: number }) {
    return (
        <Card variant="outlined">
            <Flex direction="column" gap="4" padding="20">
                <Skeleton variant="rectangular" width={56} height={44}>
                    {loading ? undefined : <Txt variant="display-semibold-medium">{String(value)}</Txt>}
                </Skeleton>
                <Txt variant="labels-base" skeletonLines={loading ? 1 : 0}>
                    {label}
                </Txt>
            </Flex>
        </Card>
    );
}
