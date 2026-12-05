import { serviceUsageTable } from '@api/db/tables/serviceUsage.table';
import { closeDb, db } from '@api/db/connection';
import { readFileSync } from 'node:fs';

async function main()
{
	let serviceUsage = readFileSync('service-usage.json', 'utf8');
	let serviceUsageData = JSON.parse(serviceUsage);
	await db.insert(serviceUsageTable).values(serviceUsageData);
	console.log(`Service Usage Table seeded successfully with ${serviceUsageData.length} rows`);

	await closeDb();
}

main().catch(console.error);
