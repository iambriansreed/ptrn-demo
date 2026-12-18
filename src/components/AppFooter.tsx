import { Link } from '@ptrn/react/Link';
import { Txt } from '@ptrn/react/Txt';
import { version } from '@ptrn/react/package.json';

export function AppFooter() {
    return (
        <footer className="shell-footer">
            <Txt variant="body-small">{`Permit Center is a demo of the ptrn design system, built with @ptrn/react ${version}.`}</Txt>
            <Link href="https://ptrn.iambrian.com" label="ptrn docs" size="small" trailingIcon="external" />
        </footer>
    );
}
