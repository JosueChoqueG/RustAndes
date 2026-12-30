import { Children, Fragment, isValidElement, useState, type ReactNode } from 'react';
import SearchableSelect, { type SelectOption } from './SearchableSelect';

interface FormSelectProps {
    name?: string;
    value?: string | number | null;
    defaultValue?: string | number | null;
    onChange?: (event: { target: { value: string } }) => void;
    required?: boolean;
    disabled?: boolean;
    className?: string;
    'aria-label'?: string;
    children?: ReactNode;
}

function textOf(node: ReactNode): string {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(textOf).join('');
    if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
    return '';
}

function collectOptions(children: ReactNode, out: SelectOption[]) {
    Children.toArray(children).forEach((child) => {
        if (!isValidElement<{ value?: string | number; children?: ReactNode }>(child)) return;
        if (child.type === Fragment) {
            collectOptions(child.props.children, out);
            return;
        }
        const label = textOf(child.props.children).replace(/\s+/g, ' ').trim();
        out.push({ value: child.props.value !== undefined ? String(child.props.value) : label, label });
    });
}

export default function FormSelect({
    name,
    value,
    defaultValue,
    onChange,
    required,
    disabled,
    'aria-label': ariaLabel,
    children,
}: FormSelectProps) {
    const [internal, setInternal] = useState(String(defaultValue ?? ''));
    const current = value !== undefined && value !== null ? String(value) : internal;

    const all: SelectOption[] = [];
    collectOptions(children, all);
    const empty = all.find((opt) => opt.value === '');
    const options = all.filter((opt) => opt.value !== '');

    const handleChange = (next: string) => {
        setInternal(next);
        onChange?.({ target: { value: next } });
    };

    return (
        <div className="relative w-full">
            <SearchableSelect
                name={name}
                value={current}
                onChange={handleChange}
                options={options}
                allLabel={empty ? empty.label : null}
                placeholder="Seleccionar..."
                searchPlaceholder="Buscar..."
                ariaLabel={ariaLabel ?? name}
                disabled={disabled}
                size="sm"
            />
            {required && (
                <input
                    tabIndex={-1}
                    aria-hidden="true"
                    required
                    value={current}
                    onChange={() => undefined}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
                />
            )}
        </div>
    );
}
