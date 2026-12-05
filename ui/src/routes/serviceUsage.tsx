import type { ServiceUsageFilters as Filters } from '@api/shared/zod/serviceUsage.schema';
import { ServiceUsageSummary } from '@/components/ServiceUsageSummary';
import { ServiceUsageFilters } from '@/components/ServiceUsageFilters';
import { ServiceUsageTable } from '@/components/ServiceUsageTable';
import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { api } from '@/lib/api';

const emptyFilters: Filters = { service: [], region: [] };

async function loadServiceUsage(filters: Filters, signal: AbortSignal)
{
	const response = await api.serviceUsageMgmt.getServiceUsage.$query({ json: filters }, { init: { signal } });
	if (response.status !== 200)
	{
		throw new Error('Could not load service usage.');
	}
	const { data } = await response.json();
	return data;
}

export const Route = createFileRoute('/serviceUsage')({
	loader: ({ abortController }) => loadServiceUsage(emptyFilters, abortController.signal),
	component: ServiceUsagePage,
});

function ServiceUsagePage()
{
	const allRows = Route.useLoaderData();
	const [filters, setFilters] = useState(emptyFilters);
	const isFiltered = Boolean(filters.service.length || filters.region.length || filters.date);
	const results = useQuery({
		queryKey: ['serviceUsage', filters],
		queryFn: ({ signal }) => loadServiceUsage(filters, signal),
		enabled: isFiltered,
		placeholderData: previous => previous ?? allRows,
		retry: false,
	});
	const rows = isFiltered ? (results.data ?? []) : allRows;
	const updating = isFiltered && results.isFetching;

	return (
		<main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
			<h1 id="service-usage-heading" className="mb-6 text-2xl font-semibold">
				Service usage
			</h1>
			<ServiceUsageFilters rows={allRows} filters={filters} onChange={setFilters} />
			{updating && (
				<p role="status" className="text-muted-foreground mb-3 text-sm">
					Updating service usage…
				</p>
			)}
			{isFiltered && results.isError && (
				<div role="alert" className="mb-3 flex items-center gap-3 text-sm">
					<span>Could not load filtered results.</span>
					<Button type="button" variant="outline" size="sm" onClick={() => void results.refetch()}>
						Retry
					</Button>
				</div>
			)}
			<div aria-busy={updating} hidden={isFiltered && !results.data}>
				<ServiceUsageSummary rows={rows} />
				<ServiceUsageTable rows={rows} />
			</div>
		</main>
	);
}
