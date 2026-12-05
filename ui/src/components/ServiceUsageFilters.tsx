import type { ServiceUsageFilters as Filters } from '@api/shared/zod/serviceUsage.schema';
import { type ReactNode, type Ref, useEffect, useRef, useState } from 'react';
import { ServiceUsageName } from '@/components/ServiceUsageName';
import type { ServiceUsage } from '@api/shared/dbTypes';
import { capitalize, lowerCase } from 'lodash-es';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronsUpDown } from 'lucide-react';
import { format, parseISO } from 'date-fns';

type Option = { value: string; label: string };

function useFilterPanel()
{
	const panel = useRef<HTMLDetailsElement>(null);

	useEffect(() =>
	{
		function closeOnOutsideClick(event: MouseEvent)
		{
			const details = panel.current;
			if (details?.open && event.target instanceof Node && !details.contains(event.target))
			{
				details.open = false;
			}
		}

		document.addEventListener('click', closeOnOutsideClick, true);
		return () => document.removeEventListener('click', closeOnOutsideClick, true);
	}, []);

	function close()
	{
		if (panel.current)
		{
			panel.current.open = false;
			panel.current.querySelector('summary')?.focus();
		}
	}

	return { panel, close };
}

function FilterPanel({ label, panel, children, width = 'w-48' }: { label: string; panel: Ref<HTMLDetailsElement>; children: ReactNode; width?: string })
{
	return (
		<details ref={panel} className={`relative max-w-full ${width}`}>
			<summary className="border-input bg-background flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md border px-4 py-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
				{label}
				<ChevronsUpDown className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
			</summary>
			<div className="bg-background absolute z-10 mt-2 w-56 rounded-md border p-3 shadow-md">{children}</div>
		</details>
	);
}

function MultiSelectFilter({
	label,
	options,
	selected,
	onApply,
	showServiceIcons = false,
}: {
	label: string;
	options: Option[];
	selected: string[];
	onApply: (values: string[]) => void;
	showServiceIcons?: boolean;
})
{
	const [search, setSearch] = useState('');
	const [draft, setDraft] = useState(selected);
	const { panel, close } = useFilterPanel();
	const searchTerm = search.trim().toLowerCase();
	const visibleOptions = options.filter(({ label, value }) => label.toLowerCase().includes(searchTerm) || value.toLowerCase().includes(searchTerm));

	function apply(values: string[])
	{
		setDraft(values);
		setSearch('');
		onApply(values);
		close();
	}

	return (
		<FilterPanel panel={panel} label={selected.length > 0 ? `${label} (${selected.length})` : label}>
			<div className="space-y-3">
				<Input
					type="search"
					aria-label={`Search ${label.toLowerCase()}`}
					placeholder="Search…"
					value={search}
					onChange={event => setSearch(event.target.value)}
				/>
				<fieldset className="max-h-48 overflow-y-auto" aria-label={label}>
					{visibleOptions.map(option => (
						<label key={option.value} className="hover:bg-muted flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm">
							<input
								type="checkbox"
								className="accent-primary"
								checked={draft.includes(option.value)}
								onChange={event =>
								{
									const { checked } = event.target;
									setDraft(current => (checked ? [...current, option.value] : current.filter(value => value !== option.value)));
								}}
							/>
							{showServiceIcons ? <ServiceUsageName service={option.value} /> : option.label}
						</label>
					))}
					{visibleOptions.length === 0 && <p className="text-muted-foreground px-2 text-sm">No matches</p>}
				</fieldset>
				<div className="flex justify-end gap-2">
					<Button type="button" variant="outline" size="sm" onClick={() => apply([])}>
						Reset
					</Button>
					<Button type="button" size="sm" onClick={() => apply(options.filter(option => draft.includes(option.value)).map(option => option.value))}>
						Apply
					</Button>
				</div>
			</div>
		</FilterPanel>
	);
}

function DateRangeFilter({
	minDate,
	maxDate,
	selected,
	onApply,
}: {
	minDate?: string;
	maxDate?: string;
	selected: Filters['date'];
	onApply: (date: Filters['date']) => void;
})
{
	const [start, setStart] = useState(selected?.start ?? '');
	const [end, setEnd] = useState(selected?.end ?? '');
	const { panel, close } = useFilterPanel();
	const canApplyDate = Boolean(minDate && maxDate && start && end && start >= minDate && end <= maxDate && start <= end);
	const label = selected ? `${format(parseISO(selected.start), 'MMM d, yyyy')} - ${format(parseISO(selected.end), 'MMM d, yyyy')}` : 'Date range';

	return (
		<FilterPanel panel={panel} label={label} width="w-64">
			<form
				className="space-y-3"
				onSubmit={event =>
				{
					event.preventDefault();
					if (canApplyDate)
					{
						onApply({ start, end });
						close();
					}
				}}>
				<label className="block space-y-1 text-sm font-medium">
					<span>Date from</span>
					<Input
						type="date"
						value={start}
						min={minDate}
						max={end || maxDate}
						disabled={!minDate}
						onChange={event => setStart(event.target.value)}
						required
					/>
				</label>
				<label className="block space-y-1 text-sm font-medium">
					<span>Date to</span>
					<Input
						type="date"
						value={end}
						min={start || minDate}
						max={maxDate}
						disabled={!maxDate}
						onChange={event => setEnd(event.target.value)}
						required
					/>
				</label>
				<div className="flex justify-end gap-2">
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={!start && !end && !selected}
						onClick={() =>
						{
							setStart('');
							setEnd('');
							onApply(undefined);
							close();
						}}>
						Reset
					</Button>
					<Button type="submit" size="sm" disabled={!canApplyDate}>
						Apply
					</Button>
				</div>
			</form>
		</FilterPanel>
	);
}

export function ServiceUsageFilters({
	rows,
	matchingCount,
	filters,
	onChange,
}: {
	rows: ServiceUsage[];
	matchingCount: number | null;
	filters: Filters;
	onChange: (filters: Filters) => void;
})
{
	const dates = rows.map(row => row.date).sort();
	const minDate = dates[0];
	const maxDate = dates.at(-1);
	const services = [...new Set(rows.map(row => row.service))].sort().map(value => ({ value, label: capitalize(lowerCase(value)) }));
	const regions = [...new Set(rows.map(row => row.region))].sort().map(value => ({ value, label: value }));

	return (
		<section aria-label="Service usage filters" className="bg-muted/30 mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4">
			<span aria-live="polite" className="text-foreground text-base font-semibold whitespace-nowrap tabular-nums">
				Showing {matchingCount?.toLocaleString('en-US') ?? '–'} / {rows.length.toLocaleString('en-US')} rows
			</span>
			<div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-4">
				<span className="text-sm font-semibold">Filters:</span>
				<DateRangeFilter minDate={minDate} maxDate={maxDate} selected={filters.date} onApply={date => onChange({ ...filters, date })} />
				<MultiSelectFilter
					label="Services"
					options={services}
					selected={filters.service}
					onApply={service => onChange({ ...filters, service })}
					showServiceIcons
				/>
				<MultiSelectFilter label="Regions" options={regions} selected={filters.region} onApply={region => onChange({ ...filters, region })} />
			</div>
		</section>
	);
}
