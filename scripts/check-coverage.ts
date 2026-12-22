/**
 * Fails when a component in @ptrn/react's catalog is not imported anywhere under src/. The demo exists to exercise every
 * component, so a new component in a ptrn release shows up here until the demo uses it.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const catalog = JSON.parse(readFileSync(require.resolve('@ptrn/react/catalog.json'), 'utf8')) as {
    components: { name: string }[];
};

const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory() ? files(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : [],
    );
const source = files('src')
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n');

/** Components a demo cannot import on their own: each is rendered inside the one named. */
const RENDERED_BY: Record<string, string> = {
    TabList: 'TabGroup',
    FileUploadItem: 'FileUpload',
    ValidationChecklist: 'PasswordField (requirements)',
    InputMask: 'Input (mask)',
    StylesProvider: 'UIProvider',
    DateMemorable: 'DateMemorableField',
    DatePicker: 'DatePickerField',
    InputNumber: 'InputNumberField',
    InputPhone: 'InputPhoneField',
    OTPInput: 'OTPInputField',
    Password: 'PasswordField',
    TimePicker: 'TimePickerField',
};

const missing = catalog.components
    .map((component) => component.name)
    .filter((name) => !RENDERED_BY[name] && !new RegExp(`from '@ptrn/react/${name}'`).test(source));

const total = catalog.components.length;
if (missing.length) {
    console.error(`${missing.length} of ${total} components are not used: ${missing.join(', ')}`);
    process.exit(1);
}
console.log(`All ${total} components are used (${Object.keys(RENDERED_BY).length} through another component).`);
