/** Sample data for the demo. Nothing is sent anywhere: requests live in memory until the page reloads. */

export type RequestStatus = 'Approved' | 'In review' | 'Needs info' | 'Submitted' | 'Withdrawn';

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

export type Neighborhood = 'Downtown' | 'Riverside' | 'Oak Hill' | 'Harbor';

export type Park = {
    id: string;
    name: string;
    neighborhood: Neighborhood;
    address: string;
    acres: number;
    description: string;
    features: ('shelter' | 'restrooms' | 'dogs')[];
};

/** The city's parks. The first five are featured on the parks page. */
export const PARKS: Park[] = [
    {
        id: 'riverside',
        name: 'Riverside Park',
        neighborhood: 'Riverside',
        address: '100 River Road, by the north footbridge',
        acres: 42,
        description: 'Lawns along the river, two shelters and a boat launch.',
        features: ['shelter', 'restrooms', 'dogs'],
    },
    {
        id: 'oak-hill',
        name: 'Oak Hill Commons',
        neighborhood: 'Oak Hill',
        address: '2200 Summit Avenue',
        acres: 18,
        description: 'A hilltop meadow with the best view of the city.',
        features: ['shelter', 'restrooms'],
    },
    {
        id: 'harbor',
        name: 'Harbor Green',
        neighborhood: 'Harbor',
        address: '1 Pier Street, at the end of the ferry terminal parking lot',
        acres: 9,
        description: 'A waterfront lawn next to the ferry, popular with food trucks.',
        features: ['restrooms', 'dogs'],
    },
    {
        id: 'main-street',
        name: 'Main Street Plaza',
        neighborhood: 'Downtown',
        address: '300 Main Street',
        acres: 2,
        description: 'A paved plaza in front of City Hall, wired for events.',
        features: ['restrooms'],
    },
    {
        id: 'founders',
        name: 'Founders Square',
        neighborhood: 'Downtown',
        address: '45 Founders Way',
        acres: 3,
        description: 'A shady square with a fountain and benches.',
        features: ['dogs'],
    },
    {
        id: 'mill-pond',
        name: 'Mill Pond Park',
        neighborhood: 'Riverside',
        address: '780 Mill Road',
        acres: 27,
        description: 'A pond with a walking loop and a picnic shelter.',
        features: ['shelter', 'dogs'],
    },
    {
        id: 'cedar-grove',
        name: 'Cedar Grove',
        neighborhood: 'Oak Hill',
        address: '1540 Cedar Lane',
        acres: 12,
        description: 'Wooded trails and a small amphitheater.',
        features: ['restrooms'],
    },
    {
        id: 'lighthouse',
        name: 'Lighthouse Point',
        neighborhood: 'Harbor',
        address: '9 Lighthouse Road',
        acres: 6,
        description: 'A rocky point with a lawn around the old lighthouse.',
        features: [],
    },
    {
        id: 'ash-street',
        name: 'Ash Street Playground',
        neighborhood: 'Downtown',
        address: '612 Ash Street',
        acres: 1,
        description: 'A playground with a splash pad.',
        features: ['restrooms'],
    },
    {
        id: 'willow-bend',
        name: 'Willow Bend',
        neighborhood: 'Riverside',
        address: '1900 River Road',
        acres: 15,
        description: 'A quiet bend in the river with fishing docks.',
        features: ['dogs'],
    },
    {
        id: 'summit-fields',
        name: 'Summit Fields',
        neighborhood: 'Oak Hill',
        address: '2600 Summit Avenue',
        acres: 35,
        description: 'Four sports fields and a concession stand.',
        features: ['shelter', 'restrooms'],
    },
    {
        id: 'dockside',
        name: 'Dockside Lawn',
        neighborhood: 'Harbor',
        address: '20 Wharf Street',
        acres: 4,
        description: 'A lawn between the fish market and the marina.',
        features: ['restrooms', 'dogs'],
    },
    {
        id: 'library-garden',
        name: 'Library Garden',
        neighborhood: 'Downtown',
        address: '150 Elm Street, behind the central library',
        acres: 1,
        description: 'A walled garden for small, quiet gatherings.',
        features: [],
    },
    {
        id: 'heron-marsh',
        name: 'Heron Marsh Preserve',
        neighborhood: 'Riverside',
        address: '2400 River Road',
        acres: 88,
        description: 'Boardwalks through the marsh. Groups of up to 25 only.',
        features: ['restrooms'],
    },
    {
        id: 'chestnut',
        name: 'Chestnut Hill Park',
        neighborhood: 'Oak Hill',
        address: '1100 Chestnut Street',
        acres: 11,
        description: 'A sledding hill in winter and a picnic lawn in summer.',
        features: ['shelter', 'dogs'],
    },
    {
        id: 'seawall',
        name: 'Seawall Promenade',
        neighborhood: 'Harbor',
        address: 'Seawall Drive, from Pier Street to Beacon Street',
        acres: 5,
        description: 'A long promenade on the seawall.',
        features: ['dogs'],
    },
    {
        id: 'market-square',
        name: 'Market Square',
        neighborhood: 'Downtown',
        address: '1 Market Square',
        acres: 2,
        description: 'Home of the Saturday farmers market.',
        features: ['restrooms'],
    },
    {
        id: 'birch-meadow',
        name: 'Birch Meadow',
        neighborhood: 'Riverside',
        address: '1320 Birch Street',
        acres: 20,
        description: 'A wildflower meadow with a shelter for 60.',
        features: ['shelter', 'restrooms', 'dogs'],
    },
    {
        id: 'reservoir',
        name: 'Reservoir Park',
        neighborhood: 'Oak Hill',
        address: '3000 Reservoir Road',
        acres: 50,
        description: 'A path around the old reservoir and a dog park.',
        features: ['dogs'],
    },
    {
        id: 'beacon',
        name: 'Beacon Street Park',
        neighborhood: 'Harbor',
        address: '400 Beacon Street',
        acres: 3,
        description: 'A neighborhood park with a basketball court.',
        features: ['restrooms'],
    },
    {
        id: 'civic-lawn',
        name: 'Civic Center Lawn',
        neighborhood: 'Downtown',
        address: '500 Civic Center Drive',
        acres: 4,
        description: 'The lawn in front of the civic center, used for concerts.',
        features: ['restrooms'],
    },
    {
        id: 'otter-creek',
        name: 'Otter Creek Trailhead',
        neighborhood: 'Riverside',
        address: '3100 Creek Road',
        acres: 7,
        description: 'Parking and a picnic area at the start of the creek trail.',
        features: ['shelter', 'dogs'],
    },
    {
        id: 'maple-ridge',
        name: 'Maple Ridge',
        neighborhood: 'Oak Hill',
        address: '1800 Maple Ridge Road',
        acres: 22,
        description: 'Ridge trails with a fall color overlook.',
        features: [],
    },
    {
        id: 'ferry-landing',
        name: 'Ferry Landing Park',
        neighborhood: 'Harbor',
        address: '2 Pier Street',
        acres: 2,
        description: 'A small park where the ferry lands.',
        features: ['restrooms'],
    },
    {
        id: 'sculpture-walk',
        name: 'Sculpture Walk',
        neighborhood: 'Downtown',
        address: 'Along Second Avenue, from Main Street to the river',
        acres: 3,
        description: 'A path lined with public art.',
        features: ['dogs'],
    },
];

export const LOCATIONS = PARKS.map((park) => ({ value: park.id, label: park.name }));

export const AMENITIES = ['Electricity', 'Water', 'Restrooms', 'Parking', 'Picnic tables'];

export type Message = { from: string; date: string; text: string; unread?: boolean };

export const REVIEWERS = [
    { name: 'Alex Kim', color: 'info' as const },
    { name: 'Priya Natarajan', color: 'success' as const },
    { name: 'Sam Ortega', color: 'warning' as const },
];

/** Messages about a request, from the permit desk. */
export function messagesFor(request: PermitRequest): Message[] {
    const messages: Message[] = [
        {
            from: 'Alex Kim',
            date: 'Mar 3',
            text: `Thanks for your ${request.permit.toLowerCase()} request. We have started our review.`,
        },
    ];
    if (request.status === 'Needs info')
        messages.push({
            from: 'Priya Natarajan',
            date: 'Mar 5',
            text: 'Please upload a site plan showing where tents and vehicles will go.',
            unread: true,
        });
    if (request.status === 'Approved')
        messages.push({
            from: 'Sam Ortega',
            date: 'Mar 9',
            text: 'Your permit is approved. Print it and bring it on the day.',
            unread: true,
        });
    return messages;
}

export function labelOf(options: { value: string; label: string }[], value: string | undefined) {
    return options.find((option) => option.value === value)?.label ?? '';
}
