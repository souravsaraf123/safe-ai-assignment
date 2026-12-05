import { serviceUsageTable } from '@api/db/tables/serviceUsage.table';
import { NewServiceUsage } from '@api/shared/dbTypes';
import { closeDb, db } from '@api/db/connection';

import serviceUsageData from '../../../service-usage.json';

function getNonNegativeInteger(value: number | null): number
{
	if (value === null)
	{
		return 0;
	}
	if (value < 0)
	{
		return 0;
	}
	return Math.floor(value);
}

function getCostUsdString(value: number | null): string | null
{
	if (value === null)
	{
		return null;
	}
	if (value < 0)
	{
		return null;
	}
	return value.toFixed(2);
}

async function main()
{
	let dataTransformed: NewServiceUsage[] = serviceUsageData.map(item => ({
		date: item.date,
		service: item.service === 'Payments-API' ? 'web-gateway' : item.service, // Surgical update to handle the anomaly of 'Payments-API' being 'web-gateway'
		region: item.region,
		requests: getNonNegativeInteger(item.requests),
		errors: getNonNegativeInteger(item.errors),
		p95Ms: item.p95_ms === null ? null : getNonNegativeInteger(item.p95_ms),
		costUsd: getCostUsdString(item.cost_usd),
	}));

	let result = await db
		.insert(serviceUsageTable)
		.values(dataTransformed)
		.onConflictDoNothing({
			target: [serviceUsageTable.date, serviceUsageTable.service],
		});
	console.log(`Service Usage Table seeded successfully with ${result.rowCount} rows`);
}

main()
	.finally(closeDb)
	.catch(error =>
	{
		console.error(error);
		process.exitCode = 1;
	});
