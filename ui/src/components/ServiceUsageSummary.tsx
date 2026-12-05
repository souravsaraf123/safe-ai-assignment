import { Activity, CircleAlert, Gauge, Percent, Wallet } from 'lucide-react';
import type { ServiceUsage } from '@api/shared/dbTypes';

const countFormat = new Intl.NumberFormat('en-US');
const rateFormat = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 });
const latencyFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const costFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function ServiceUsageSummary({ rows }: { rows: ServiceUsage[] })
{
	let requests = 0;
	let errors = 0;
	let latencySum = 0;
	let latencyCount = 0;
	let costSum = 0;
	let costCount = 0;

	for (const row of rows)
	{
		requests += row.requests;
		errors += row.errors;
		if (row.p95Ms !== null)
		{
			latencySum += row.p95Ms;
			latencyCount++;
		}
		if (row.costUsd !== null)
		{
			costSum += Number(row.costUsd);
			costCount++;
		}
	}

	const metrics = [
		{
			label: 'Total requests',
			value: countFormat.format(requests),
			icon: Activity,
			color: 'border-sky-500/25 bg-sky-500/10 text-sky-800 dark:text-sky-300',
		},
		{
			label: 'Total errors',
			value: countFormat.format(errors),
			icon: CircleAlert,
			color: 'border-rose-500/25 bg-rose-500/10 text-rose-800 dark:text-rose-300',
		},
		{
			label: 'Error rate',
			value: requests > 0 ? rateFormat.format(errors / requests) : '–',
			icon: Percent,
			color: 'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300',
		},
		{
			label: 'Avg. reported P95',
			value: latencyCount ? `${latencyFormat.format(latencySum / latencyCount)} ms` : '–',
			count: latencyCount,
			icon: Gauge,
			color: 'border-violet-500/25 bg-violet-500/10 text-violet-800 dark:text-violet-300',
		},
		{
			label: 'Total reported cost',
			value: costCount ? costFormat.format(costSum) : '–',
			count: costCount,
			icon: Wallet,
			color: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
		},
	];

	return (
		<dl aria-label="Service usage summary" className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
			{metrics.map(({ label, value, count, icon: Icon, color }) => (
				<div key={label} className={`rounded-lg border px-3 py-2.5 ${color}`}>
					<dt className="flex items-center gap-1.5 text-xs font-semibold">
						<Icon className="size-3.5 shrink-0" aria-hidden="true" />
						{label}
					</dt>
					<dd className="text-foreground mt-1 text-lg leading-tight font-semibold tabular-nums">
						{value}
						{count !== undefined && count < rows.length && (
							<span className="text-muted-foreground block text-xs font-normal">
								{countFormat.format(count)} of {countFormat.format(rows.length)} records
							</span>
						)}
					</dd>
				</div>
			))}
		</dl>
	);
}
