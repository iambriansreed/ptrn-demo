import { SvgCheck } from '@ptrn/icons/Check';
import { SvgInfoOutline } from '@ptrn/icons/InfoOutline';
import { Accordion } from '@ptrn/react/Accordion';
import { Avatar } from '@ptrn/react/Avatar';
import { AvatarGroup } from '@ptrn/react/AvatarGroup';
import { BadgeDot } from '@ptrn/react/BadgeDot';
import { Breadcrumb } from '@ptrn/react/Breadcrumb';
import { Button } from '@ptrn/react/Button';
import { ButtonGroup } from '@ptrn/react/ButtonGroup';
import { CardSummary } from '@ptrn/react/CardSummary';
import { Dialog } from '@ptrn/react/Dialog';
import { Divider } from '@ptrn/react/Divider';
import { EmptyState } from '@ptrn/react/EmptyState';
import { FileUpload } from '@ptrn/react/FileUpload';
import { Flex } from '@ptrn/react/Flex';
import { InlineAlert } from '@ptrn/react/InlineAlert';
import { List } from '@ptrn/react/List';
import { ListItem } from '@ptrn/react/ListItem';
import { Popover } from '@ptrn/react/Popover';
import { ProcessList } from '@ptrn/react/ProcessList';
import { ProgressBar } from '@ptrn/react/ProgressBar';
import { Rating } from '@ptrn/react/Rating';
import { StepIndicator } from '@ptrn/react/StepIndicator';
import { TabGroup } from '@ptrn/react/TabGroup';
import { Tag } from '@ptrn/react/Tag';
import { TextareaField } from '@ptrn/react/TextareaField';
import { Tooltip } from '@ptrn/react/Tooltip';
import { Txt } from '@ptrn/react/Txt';
import { useEffect, useId, useRef, useState } from 'react';

import { type Message, messagesFor, type PermitRequest, REVIEWERS } from '../data';
import { useNotify } from '../notify';
import { href, navigate, useRoute } from '../route';

type Tab = 'details' | 'documents' | 'messages' | 'history';

type UploadFile = {
    id: string;
    fileName: string;
    fileSize: number;
    status?: 'complete' | 'error' | 'failed' | 'idle' | 'uploading';
    progress?: number;
    errorMessage?: string;
};

const REQUIRED_DOCUMENTS = 3;

const STEP = { Submitted: 1, 'In review': 2, 'Needs info': 2, Approved: 3, Withdrawn: 1 } as const;

export function RequestDetail({
    request,
    onWithdraw,
}: {
    request: PermitRequest | undefined;
    onWithdraw: (id: string) => void;
}) {
    const route = useRoute();
    const notify = useNotify();
    const [tab, setTab] = useState<Tab>(route.topic === 'documents' ? 'documents' : 'details');
    const [withdrawing, setWithdrawing] = useState(route.topic === 'withdraw');
    const [messages, setMessages] = useState<Message[]>(() => (request ? messagesFor(request) : []));
    const [reply, setReply] = useState<string>();
    const [files, setFiles] = useState<UploadFile[]>([]);
    const [rating, setRating] = useState(0);
    const headingId = useId();

    useEffect(() => {
        if (route.topic === 'documents') setTab('documents');
        if (route.topic === 'withdraw') setWithdrawing(true);
    }, [route.topic]);

    if (!request) {
        return (
            <EmptyState
                header="We can't find that request"
                body="It may have been deleted. Your requests are listed on the requests page."
                callToAction={{ label: 'Go to your requests', onClick: () => navigate('requests') }}
            />
        );
    }

    const unread = messages.filter((message) => message.unread).length;
    const received = files.filter((file) => file.status === 'complete').length;
    const canWithdraw = request.status !== 'Approved' && request.status !== 'Withdrawn';

    return (
        <Flex direction="column" gap="32">
            <Breadcrumb
                items={[
                    { label: 'Requests', href: href('requests') },
                    { label: request.id, href: href('request', { id: request.id }) },
                ]}
            />
            <Flex direction="column" gap="8">
                <Flex align="center" gap="12" wrap="wrap">
                    <Txt as="h1" variant="heading-h1">
                        {`${request.permit}, ${request.id}`}
                    </Txt>
                    <Tag
                        label={request.status}
                        variant="pill"
                        color={request.status === 'Approved' ? 'success' : 'info'}
                    />
                </Flex>
            </Flex>

            {request.status !== 'Withdrawn' && (
                <StepIndicator
                    steps={['Submitted', 'In review', 'Approved']}
                    currentStep={STEP[request.status]}
                    counters="small"
                    headingLevel={2}
                />
            )}

            <CardSummary heading="Key information">
                <ul>
                    <li>{`Where: ${request.location}`}</li>
                    <li>{`When: ${request.date}`}</li>
                    <li>{nextStep(request)}</li>
                </ul>
            </CardSummary>

            {request.status === 'Needs info' && (
                <Flex direction="column" gap="8">
                    <InlineAlert variant="warning" label="We need a site plan before we can review this request." />
                    <Flex>
                        <Popover
                            placement="bottom-start"
                            header="Site plans"
                            content="A drawing of the park that shows where tents, tables, vehicles and generators will go. A photo of a hand drawing is fine."
                            callToAction={{ label: 'Got it', onClick: () => {} }}
                        >
                            {(triggerProps) => (
                                <Button {...triggerProps} label="What is a site plan?" variant="tertiary" />
                            )}
                        </Popover>
                    </Flex>
                </Flex>
            )}

            <Flex direction="column" gap="24">
                <TabGroup
                    label="Request details"
                    value={tab}
                    onChange={(next) => setTab(next as Tab)}
                    options={[
                        { value: 'details', label: 'Details' },
                        { value: 'documents', label: 'Documents' },
                        { value: 'messages', label: 'Messages', badge: unread || undefined, badgeLabel: 'unread' },
                        { value: 'history', label: 'History' },
                    ].map((option) => ({ ...option, id: `tab-${option.value}`, panelId: `panel-${option.value}` }))}
                />

                {/* One panel, for the selected tab: each tab's panelId becomes its aria-controls. */}
                <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0}>
                    {tab === 'details' && (
                        <Flex direction="column" gap="20">
                            <dl className="summary">
                                {[
                                    ['Request', request.id],
                                    ['Permit', request.permit],
                                    ['Location', request.location],
                                    ['Date', request.date],
                                    ['Status', request.status],
                                ].map(([term, detail]) => (
                                    <div key={term}>
                                        <dt>
                                            <Txt variant="labels-base">{term}</Txt>
                                        </dt>
                                        <dd>
                                            <Txt>{detail}</Txt>
                                        </dd>
                                    </div>
                                ))}
                                <div>
                                    <dt>
                                        <Flex align="center" gap="4">
                                            <Txt variant="labels-base">Fee</Txt>
                                            <Tooltip label="Fees are due after approval.">
                                                {(triggerProps) => (
                                                    <Button
                                                        {...triggerProps}
                                                        label="About fees"
                                                        icon={<SvgInfoOutline />}
                                                        iconOnly
                                                        variant="tertiary"
                                                    />
                                                )}
                                            </Tooltip>
                                        </Flex>
                                    </dt>
                                    <dd>
                                        <Txt>$75</Txt>
                                    </dd>
                                </div>
                            </dl>
                            <Flex direction="column" gap="8">
                                <Txt as="h3" variant="heading-h5">
                                    Reviewers
                                </Txt>
                                <AvatarGroup
                                    max={2}
                                    items={REVIEWERS.map((reviewer) => ({
                                        name: reviewer.name,
                                        color: reviewer.color,
                                        showIcon: false,
                                    }))}
                                />
                            </Flex>
                        </Flex>
                    )}

                    {tab === 'documents' && (
                        <Flex direction="column" gap="20">
                            <ProgressBar
                                label="Documents received"
                                completion={Math.round(
                                    (Math.min(received, REQUIRED_DOCUMENTS) / REQUIRED_DOCUMENTS) * 100,
                                )}
                                successColor
                            />
                            <Documents files={files} setFiles={setFiles} notify={notify} />
                        </Flex>
                    )}

                    {tab === 'messages' && (
                        <Flex direction="column" gap="20">
                            <div role="list" aria-label="Messages">
                                {messages.map((message, index) => (
                                    <div role="listitem" key={index}>
                                        <ListItem
                                            truncate={false}
                                            label={message.text}
                                            subText={`${message.from}, ${message.date}`}
                                            leading={
                                                message.unread ? (
                                                    <BadgeDot color="secondary">
                                                        <Avatar name={message.from} showIcon={false} />
                                                    </BadgeDot>
                                                ) : (
                                                    <Avatar name={message.from} showIcon={false} />
                                                )
                                            }
                                            onClick={
                                                message.unread
                                                    ? () =>
                                                          setMessages((current) =>
                                                              current.map((each, at) =>
                                                                  at === index ? { ...each, unread: false } : each,
                                                              ),
                                                          )
                                                    : undefined
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                            <TextareaField
                                label="Reply"
                                name="reply"
                                maxLength={500}
                                showCharacterCount
                                value={reply}
                                onChange={setReply}
                            />
                            <Flex>
                                <Button
                                    label="Send"
                                    disabled={!reply?.trim()}
                                    onClick={() => {
                                        setMessages((current) => [
                                            ...current,
                                            { from: 'You', date: 'Today', text: reply!.trim() },
                                        ]);
                                        setReply('');
                                        notify('Your reply was sent.');
                                    }}
                                />
                            </Flex>
                        </Flex>
                    )}

                    {tab === 'history' && (
                        <List
                            icon={<SvgCheck />}
                            iconColor="success"
                            items={[
                                { label: 'Request sent', description: 'Mar 2' },
                                { label: 'Review started', description: 'Mar 3' },
                                ...(request.status === 'Needs info'
                                    ? [{ label: 'Site plan requested', description: 'Mar 5' }]
                                    : []),
                                ...(request.status === 'Approved' ? [{ label: 'Approved', description: 'Mar 9' }] : []),
                            ]}
                        />
                    )}
                </div>
            </Flex>

            <Divider />

            <section aria-labelledby={`${headingId}-next`}>
                <Flex direction="column" gap="16">
                    <Txt as="h2" variant="heading-h3" id={`${headingId}-next`}>
                        What happens next
                    </Txt>
                    <ProcessList
                        headingLevel={3}
                        items={[
                            {
                                heading: 'We review your request',
                                content:
                                    'A reviewer checks the date, the place and your documents, usually within 3 business days.',
                            },
                            {
                                heading: 'You pay the fee',
                                content: 'Once approved, pay online or at the permit desk. Fees are listed in Help.',
                            },
                            {
                                heading: 'You get your permit',
                                content: 'Print it or keep it on your phone, and show it if a ranger asks.',
                            },
                        ]}
                    />
                </Flex>
            </section>

            <Flex direction="column" gap="16">
                <Txt as="h2" variant="heading-h3">
                    Questions about this permit
                </Txt>
                <Accordion
                    items={[
                        {
                            title: 'Can I change the date?',
                            children: (
                                <Txt>Yes. Reply in Messages with the new date at least 7 days before the event.</Txt>
                            ),
                        },
                        {
                            title: 'What if it rains?',
                            children: (
                                <Txt>Your permit is good for one rain date within 30 days. Tell us in Messages.</Txt>
                            ),
                        },
                        {
                            title: 'Do I need insurance?',
                            children: <Txt>Only for events of more than 100 people or with vehicles.</Txt>,
                        },
                    ]}
                />
            </Flex>

            {request.status === 'Approved' && (
                <Flex direction="column" gap="8">
                    <Txt as="h2" variant="heading-h3">
                        How was applying?
                    </Txt>
                    <Rating
                        value={rating}
                        onChange={(value) => {
                            setRating(value);
                            notify(`Thanks for rating us ${value} out of 5.`);
                        }}
                    />
                </Flex>
            )}

            {canWithdraw && (
                <>
                    <Divider />
                    <Flex>
                        <Button
                            label="Withdraw request"
                            variant="secondary"
                            destructive
                            onClick={() => setWithdrawing(true)}
                        />
                    </Flex>
                </>
            )}

            <Dialog
                open={withdrawing && canWithdraw}
                onClose={() => setWithdrawing(false)}
                aria-labelledby={`${headingId}-withdraw`}
            >
                <Flex direction="column" gap="16" padding="24">
                    <Txt as="h2" variant="heading-h4" id={`${headingId}-withdraw`}>
                        {`Withdraw ${request.id}?`}
                    </Txt>
                    <Txt>We stop reviewing it and free the date for others. You can send a new request later.</Txt>
                    <ButtonGroup
                        align="end"
                        buttons={[
                            { label: 'Keep it', variant: 'secondary', onClick: () => setWithdrawing(false) },
                            {
                                label: 'Withdraw',
                                destructive: true,
                                onClick: () => {
                                    onWithdraw(request.id);
                                    setWithdrawing(false);
                                    notify(`Request ${request.id} was withdrawn.`);
                                },
                            },
                        ]}
                    />
                </Flex>
            </Dialog>
        </Flex>
    );
}

function nextStep(request: PermitRequest) {
    switch (request.status) {
        case 'Needs info':
            return 'Next: upload a site plan in Documents.';
        case 'Approved':
            return 'Next: pay the fee and print your permit.';
        case 'Withdrawn':
            return 'You withdrew this request.';
        default:
            return 'Next: we review it within 3 business days.';
    }
}

/** FileUpload with simulated uploads: each file climbs to 100% over two seconds, and one named with "fail" fails. */
function Documents({
    files,
    setFiles,
    notify,
}: {
    files: UploadFile[];
    setFiles: (update: (current: UploadFile[]) => UploadFile[]) => void;
    notify: (message: string) => void;
}) {
    const timers = useRef(new Map<string, ReturnType<typeof setInterval>>());

    useEffect(() => {
        const running = timers.current;
        return () => running.forEach((timer) => clearInterval(timer));
    }, []);

    const start = (file: UploadFile) => {
        const timer = setInterval(() => {
            setFiles((current) =>
                current.map((each) => {
                    if (each.id !== file.id) return each;
                    const progress = Math.min(100, (each.progress ?? 0) + 10);
                    if (progress < 100) return { ...each, progress, status: 'uploading' };
                    clearInterval(timers.current.get(file.id));
                    return /fail/i.test(each.fileName)
                        ? { ...each, progress, status: 'failed', errorMessage: 'The upload failed. Try again.' }
                        : { ...each, progress, status: 'complete' };
                }),
            );
        }, 200);
        timers.current.set(file.id, timer);
    };

    return (
        <FileUpload
            dragAndDrop
            multipleFiles
            acceptedFileTypes={['application/pdf', 'image/png', 'image/jpeg']}
            maxFileSize={5}
            uploadSubtitle="PDF, PNG or JPEG, up to 5 MB each"
            files={files}
            onUpload={(uploads) => {
                const added = uploads.map(({ file: _file, ...entry }) => ({
                    ...entry,
                    status: 'uploading' as const,
                    progress: 0,
                }));
                setFiles((current) => [...current, ...added]);
                added.forEach(start);
            }}
            onError={(errors) =>
                notify(`${errors.length === 1 ? 'One file' : `${errors.length} files`} could not be added.`)
            }
            onCancel={({ id, fileName }) => {
                clearInterval(timers.current.get(id));
                setFiles((current) => current.filter((each) => each.id !== id));
                notify(`Removed ${fileName}.`);
            }}
        />
    );
}
