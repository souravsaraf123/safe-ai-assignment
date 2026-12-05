import { ArrowDown, ArrowUp, ChevronsUpDown, CircleCheck, CircleAlert, TriangleAlert } from 'lucide-react';
import { ServiceUsageName } from '@/components/ServiceUsageName';
import type { ServiceUsage } from '@api/shared/dbTypes';
import { type ReactNode, useState } from 'react';
import { format, parseISO } from 'date-fns';

const numberFormat = new Intl.NumberFormat('en-US');
const costFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const percentFormat = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 });

const severityStyles = {
	low: { icon: CircleCheck, color: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300', label: 'Low' },
	elevated: { icon: TriangleAlert, color: 'bg-amber-500/15 text-amber-800 dark:text-amber-300', label: 'Elevated' },
	high: { icon: CircleAlert, color: 'bg-red-500/10 text-red-800 dark:text-red-300', label: 'High' },
};

function SeverityValue({ value, severity, context }: { value: number; severity: keyof typeof severityStyles; context: string })
{
	const { icon: Icon, color, label } = severityStyles[severity];

	return (
		<span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium ${color}`} title={`${label} · ${context}`}>
			<Icon className="size-3.5" aria-hidden="true" />
			{numberFormat.format(value)}
			<span className="sr-only">
				, {label.toLowerCase()} ({context})
			</span>
		</span>
	);
}

function renderErrors({ errors, requests }: ServiceUsage)
{
	if (errors == null) return '-';
	if (!requests) return numberFormat.format(errors);

	const rate = errors / requests;
	const severity = rate < 0.003 ? 'low' : rate < 0.01 ? 'elevated' : 'high';
	return <SeverityValue value={errors} severity={severity} context={`${percentFormat.format(rate)} error rate`} />;
}

function renderLatency({ p95Ms }: ServiceUsage)
{
	if (p95Ms == null) return '-';

	const severity = p95Ms < 150 ? 'low' : p95Ms < 400 ? 'elevated' : 'high';
	return <SeverityValue value={p95Ms} severity={severity} context="P95 latency" />;
}

const columns = [
	{ key: 'date', label: 'Date', value: (row: ServiceUsage) => (row.date == null ? '-' : format(parseISO(row.date), 'MMM d, yyyy')) },
	{ key: 'service', label: 'Service', value: (row: ServiceUsage) => (row.service == null ? '-' : <ServiceUsageName service={row.service} />) },
	{ key: 'region', label: 'Region', value: (row: ServiceUsage) => row.region ?? '-' },
	{ key: 'requests', label: 'Requests', value: (row: ServiceUsage) => (row.requests == null ? '-' : numberFormat.format(row.requests)), numeric: true },
	{ key: 'errors', label: 'Errors', value: renderErrors, numeric: true },
	{ key: 'p95Ms', label: 'P95 latency (ms)', value: renderLatency, numeric: true },
	{ key: 'costUsd', label: 'Cost (USD)', value: (row: ServiceUsage) => (row.costUsd == null ? '-' : costFormat.format(Number(row.costUsd))), numeric: true },
] satisfies { key: keyof ServiceUsage; label: string; value: (row: ServiceUsage) => ReactNode; numeric?: boolean }[];

type Column = (typeof columns)[number];
type Sort = { column: Column; direction: 'ascending' | 'descending' };

export function ServiceUsageTable({ rows }: { rows: ServiceUsage[] })
{
	const [sort, setSort] = useState<Sort | null>(null);

	if (rows.length === 0)
	{
		return <p className="text-muted-foreground">No service usage records found.</p>;
	}

	const sortedRows = sort
		? [...rows].sort((first, second) =>
			{
				const { column, direction } = sort;
				const left = first[column.key];
				const right = second[column.key];

				if (left == null || right == null)
					{
					return Number(left == null) - Number(right == null);
				}

				const comparison = column.numeric ? Number(left) - Number(right) : String(left).localeCompare(String(right), 'en-US', { sensitivity: 'base' });
				return direction === 'ascending' ? comparison : -comparison;
			})
		: rows;

	return (
		<div className="overflow-x-auto rounded-lg border" role="region" aria-labelledby="service-usage-heading" tabIndex={0}>
			<table aria-labelledby="service-usage-heading" className="w-full border-collapse text-sm whitespace-nowrap">
				<thead className="bg-muted">
					<tr>
						{columns.map(column =>
						{
							const { key, label, numeric } = column;
							const direction = sort?.column.key === key ? sort.direction : undefined;
							const SortArrow = direction === 'ascending' ? ArrowUp : direction === 'descending' ? ArrowDown : ChevronsUpDown;
							const nextDirection = direction === 'ascending' ? 'descending' : 'ascending';

							return (
								<th key={key} scope="col" aria-sort={direction} className="border-b font-semibold">
									<button
										type="button"
										className={`hover:bg-muted-foreground/10 focus-visible:outline-primary flex w-full cursor-pointer items-center gap-1.5 px-4 py-3 focus-visible:outline-2 focus-visible:-outline-offset-2 ${numeric ? 'justify-end' : 'justify-start'}`}
										onClick={() => setSort(direction === 'descending' ? null : { column, direction: nextDirection })}>
										{label}
										<SortArrow className={`size-4 shrink-0 ${direction ? 'text-primary' : 'text-muted-foreground'}`} aria-hidden="true" />
									</button>
								</th>
							);
						})}
					</tr>
				</thead>
				<tbody className="divide-y">
					{sortedRows.map(row => (
						<tr key={row.id} className="even:bg-muted/40">
							{columns.map(({ label, value, numeric }) => (
								<td key={label} className={`px-4 py-2.5 ${numeric ? 'text-right tabular-nums' : ''}`}>
									{value(row)}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
