import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import type { ServiceUsage } from '@api/shared/dbTypes';
import { capitalize, lowerCase } from 'lodash-es';
import { format, parseISO } from 'date-fns';
import { useState } from 'react';

const numberFormat = new Intl.NumberFormat('en-US');
const costFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const columns = [
	{ key: 'date', label: 'Date', value: (row: ServiceUsage) => (row.date == null ? '-' : format(parseISO(row.date), 'MMM d, yyyy')) },
	{ key: 'service', label: 'Service', value: (row: ServiceUsage) => (row.service == null ? '-' : capitalize(lowerCase(row.service))) },
	{ key: 'region', label: 'Region', value: (row: ServiceUsage) => row.region ?? '-' },
	{ key: 'requests', label: 'Requests', value: (row: ServiceUsage) => (row.requests == null ? '-' : numberFormat.format(row.requests)), numeric: true },
	{ key: 'errors', label: 'Errors', value: (row: ServiceUsage) => (row.errors == null ? '-' : numberFormat.format(row.errors)), numeric: true },
	{ key: 'p95Ms', label: 'P95 latency (ms)', value: (row: ServiceUsage) => (row.p95Ms == null ? '-' : numberFormat.format(row.p95Ms)), numeric: true },
	{ key: 'costUsd', label: 'Cost (USD)', value: (row: ServiceUsage) => (row.costUsd == null ? '-' : costFormat.format(Number(row.costUsd))), numeric: true },
] satisfies { key: keyof ServiceUsage; label: string; value: (row: ServiceUsage) => string; numeric?: boolean }[];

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
