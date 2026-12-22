import { SvgPark } from '@ptrn/icons/Park';
import { Footer } from '@ptrn/react/Footer';
import { Identifier } from '@ptrn/react/Identifier';
import { Txt } from '@ptrn/react/Txt';
import { version } from '@ptrn/react/package.json';

import { href } from '../route';

const REQUIRED_LINKS = [
    'About Riverton Parks and Recreation',
    'Accessibility support',
    'FOIA requests',
    'No FEAR Act data',
    'Office of the Inspector General',
    'Performance reports',
    'Privacy policy',
];

export function AppFooter() {
    return (
        <>
            <Footer
                variant="medium"
                agency="Riverton Parks and Recreation (demo)"
                logo={
                    <span className="brand-mark" aria-hidden="true">
                        <SvgPark />
                    </span>
                }
                links={[
                    { label: 'Requests', href: href('requests') },
                    { label: 'Parks', href: href('parks') },
                    { label: 'Help', href: href('help') },
                    { label: 'Accessibility', href: href('help', { topic: 'faq' }) },
                ]}
                contactHeading="Permit desk"
                phone="(555) 010-0199"
                email="permits@example.com"
                social={[
                    { network: 'x', href: '#', label: 'Riverton Parks on X' },
                    { network: 'facebook', href: '#', label: 'Riverton Parks on Facebook' },
                    { network: 'youtube', href: '#', label: 'Riverton Parks on YouTube' },
                ]}
            >
                <Txt variant="body-small">{`Permit Center is a demo of the ptrn design system, built with @ptrn/react ${version}.`}</Txt>
            </Footer>
            <Identifier
                domain="demo.ptrn.iambrian.com"
                agencies={[{ name: 'Riverton Parks and Recreation, a fictional agency' }]}
                links={REQUIRED_LINKS.map((label) => ({ label, href: href('help') }))}
                usaGov={false}
            />
        </>
    );
}
