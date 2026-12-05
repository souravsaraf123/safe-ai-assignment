import { serviceUsageTable } from '@api/db/tables/serviceUsage.table';
import { db } from '@api/db/connection';

export async function getServiceUsage()
{
	const serviceUsage = await db.select().from(serviceUsageTable);
	return serviceUsage;
}
