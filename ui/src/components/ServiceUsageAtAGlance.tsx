import { ServiceUsageName } from '@/components/ServiceUsageName';
import { CircleAlert, Star, Wallet } from 'lucide-react';
import type { InferResponseType } from 'hono/client';
import type { api } from '@/lib/api';

const counts = new Intl.NumberFormat('en-US');
const latency = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

type Overview = InferResponseType<typeof api.serviceUsageMgmt.serviceUsageOverview.$get, 200>['data'];

export function ServiceUsageAtAGlance({ overview }: { overview: Overview })
{
	const { mostUsed, mostErrors, fastest, slowest, cost } = overview;
	const averageCost = cost?.averageDailyCostUsd != null ? currency.format(cost.averageDailyCostUsd) : '–';

	const highlights = [
		{
			label: 'Most used',
			service: mostUsed?.service,
			detail: mostUsed && `${counts.format(mostUsed.requests)} requests`,
			icon: Star,
			color: 'text-amber-700 dark:text-amber-300',
		},
		{
			label: 'Most errors',
			service: mostErrors?.service,
			detail: mostErrors && `${counts.format(mostErrors.errors)} errors`,
			icon: CircleAlert,
			color: 'text-red-700 dark:text-red-300',
		},
		{
			label: 'Fastest service',
			service: fastest?.service,
			detail: fastest && `${latency.format(fastest.averageP95Ms)} ms avg. P95`,
			icon: Star,
			color: 'text-amber-700 dark:text-amber-300',
		},
		{
			label: 'Slowest service',
			service: slowest?.service,
			detail: slowest && `${latency.format(slowest.averageP95Ms)} ms avg. P95`,
			icon: CircleAlert,
			color: 'text-red-700 dark:text-red-300',
		},
	];

	return (
		<section aria-labelledby="usage-at-a-glance" className="bg-card mb-6 rounded-lg border p-4 sm:p-5">
			<div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
				<h2 id="usage-at-a-glance" className="text-base font-semibold">
					Service usage at a glance
				</h2>
				<p className="text-muted-foreground text-xs">All services and dates</p>
			</div>
			<dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
				{highlights.map(({ label, service, detail, icon: Icon, color }) => (
					<div key={label}>
						<dt className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-medium">
							<Icon className={`size-3.5 shrink-0 ${color}`} aria-hidden="true" />
							{label}
						</dt>
						<dd className="text-sm font-semibold">
							{service ? <ServiceUsageName service={service} /> : '–'}
							{detail && <span className="text-muted-foreground mt-1 block text-xs font-normal tabular-nums">{detail}</span>}
						</dd>
					</div>
				))}
				<div>
					<dt className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-medium">
						<Wallet className="size-3.5 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
						Avg. daily reported cost
					</dt>
					<dd className="text-sm font-semibold tabular-nums">
						<span className="flex min-h-7 items-center">{averageCost}</span>
					</dd>
				</div>
			</dl>
		</section>
	);
}
