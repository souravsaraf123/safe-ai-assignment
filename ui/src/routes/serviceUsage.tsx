import { ServiceUsageTable } from '@/components/ServiceUsageTable';
import { createFileRoute } from '@tanstack/react-router';
import { api } from '@/lib/api';

export const Route = createFileRoute('/serviceUsage')({
	loader: async ({ abortController }) =>
	{
		const response = await api.serviceUsageMgmt.getServiceUsage.$get(
			{},
			{
				init: { signal: abortController.signal },
			}
		);
		const { data } = await response.json();
		return data;
	},
	component: ServiceUsagePage,
});

function ServiceUsagePage()
{
	const rows = Route.useLoaderData();

	return (
		<main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
			<h1 id="service-usage-heading" className="mb-6 text-2xl font-semibold">
				Service usage
			</h1>
			<ServiceUsageTable rows={rows} />
		</main>
	);
}
