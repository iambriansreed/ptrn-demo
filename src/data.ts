/** Sample data for the demo. Nothing is sent anywhere: requests live in memory until the page reloads. */

export type RequestStatus = 'Approved' | 'In review' | 'Needs info' | 'Submitted';

export type PermitRequest = {
    id: string;
    permit: string;
    location: string;
    /** `mm/dd/yyyy`, the format the date picker reads and writes. */
    date: string;
    status: RequestStatus;
};

export const PERMITS = [
    { value: 'shelter', label: 'Park shelter' },
    { value: 'block-party', label: 'Block party' },
    { value: 'food-truck', label: 'Food truck' },
    { value: 'filming', label: 'Filming' },
    { value: 'special-event', label: 'Special event' },
];

export const LOCATIONS = [
    { value: 'riverside', label: 'Riverside Park' },
    { value: 'oak-hill', label: 'Oak Hill Commons' },
    { value: 'harbor', label: 'Harbor Green' },
    { value: 'main-street', label: 'Main Street Plaza' },
];

export const GROUP_SIZES = [
    { value: 'small', label: 'Up to 25 people' },
    { value: 'medium', label: '25 to 100 people' },
    { value: 'large', label: 'More than 100 people', description: 'Needs a site plan before approval.' },
];

export const SAMPLE_REQUESTS: PermitRequest[] = [
    { id: 'PC-1042', permit: 'Park shelter', location: 'Riverside Park', date: '06/14/2027', status: 'Approved' },
    { id: 'PC-1043', permit: 'Block party', location: 'Main Street Plaza', date: '07/04/2027', status: 'In review' },
    { id: 'PC-1047', permit: 'Food truck', location: 'Harbor Green', date: '05/22/2027', status: 'Needs info' },
    { id: 'PC-1051', permit: 'Filming', location: 'Oak Hill Commons', date: '08/09/2027', status: 'Submitted' },
    { id: 'PC-1055', permit: 'Park shelter', location: 'Oak Hill Commons', date: '06/28/2027', status: 'Approved' },
    { id: 'PC-1058', permit: 'Special event', location: 'Riverside Park', date: '09/12/2027', status: 'In review' },
];

export function labelOf(options: { value: string; label: string }[], value: string | undefined) {
    return options.find((option) => option.value === value)?.label ?? '';
}
