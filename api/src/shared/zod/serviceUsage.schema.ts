import { serviceUsageTable } from '@api/db/tables/serviceUsage.table';
import { createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

export const selectServiceUsageSchema = createSelectSchema(serviceUsageTable);

export const serviceUsageFilterSchema = z.strictObject({
	service: z.array(z.string().trim().min(1)),
	region: z.array(z.string().trim().min(1)),
	date: z
		.object({ start: z.iso.date(), end: z.iso.date() })
		.refine(({ start, end }) => start <= end, {
			path: ['end'],
			message: 'End date must be on or after start date',
		})
		.optional(),
});

export type ServiceUsageFilters = z.infer<typeof serviceUsageFilterSchema>;
