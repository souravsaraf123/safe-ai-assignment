import type { ServiceUsage } from '@api/shared/dbTypes';
import { capitalize, lowerCase } from 'lodash-es';
import { format, parseISO } from 'date-fns';

const numberFormat = new Intl.NumberFormat('en-US');
const costFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const columns = [
	{ label: 'Date', value: (row: ServiceUsage) => (row.date == null ? '-' : format(parseISO(row.date), 'MMM d, yyyy')) },
	{ label: 'Service', value: (row: ServiceUsage) => (row.service == null ? '-' : capitalize(lowerCase(row.service))) },
	{ label: 'Region', value: (row: ServiceUsage) => row.region ?? '-' },
	{ label: 'Requests', value: (row: ServiceUsage) => (row.requests == null ? '-' : numberFormat.format(row.requests)), numeric: true },
	{ label: 'Errors', value: (row: ServiceUsage) => (row.errors == null ? '-' : numberFormat.format(row.errors)), numeric: true },
	{ label: 'P95 latency (ms)', value: (row: ServiceUsage) => (row.p95Ms == null ? '-' : numberFormat.format(row.p95Ms)), numeric: true },
	{ label: 'Cost (USD)', value: (row: ServiceUsage) => (row.costUsd == null ? '-' : costFormat.format(Number(row.costUsd))), numeric: true },
];

export function ServiceUsageTable({ rows }: { rows: ServiceUsage[] })
{
	if (rows.length === 0)
	{
		return <p className="text-muted-foreground">No service usage records found.</p>;
	}

	return (
		<div className="overflow-x-auto rounded-lg border" role="region" aria-labelledby="service-usage-heading" tabIndex={0}>
			<table aria-labelledby="service-usage-heading" className="w-full border-collapse text-sm whitespace-nowrap">
				<thead className="bg-muted">
					<tr>
						{columns.map(({ label, numeric }) => (
							<th key={label} scope="col" className={`border-b px-4 py-3 font-semibold ${numeric ? 'text-right' : 'text-left'}`}>
								{label}
							</th>
						))}
					</tr>
				</thead>
				<tbody className="divide-y">
					{rows.map(row => (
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
