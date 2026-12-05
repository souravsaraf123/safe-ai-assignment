import type { ServiceUsageFilters } from '@api/shared/zod/serviceUsage.schema';
import { serviceUsageTable } from '@api/db/tables/serviceUsage.table';
import { and, between, inArray } from 'drizzle-orm';
import { db } from '@api/db/connection';

export async function getServiceUsage({ service, region, date }: ServiceUsageFilters) {
	return db
		.select()
		.from(serviceUsageTable)
		.where(
			and(
				service.length ? inArray(serviceUsageTable.service, service) : undefined,
				region.length ? inArray(serviceUsageTable.region, region) : undefined,
				date ? between(serviceUsageTable.date, date.start, date.end) : undefined
			)
		);
}
