import { serviceUsageTable } from '@api/db/tables/serviceUsage.table';
import { createSelectSchema } from 'drizzle-zod';

// Schema for selecting a user - can be used to validate API responses
export const selectServiceUsageSchema = createSelectSchema(serviceUsageTable);
