import { serviceUsageTable } from '@api/db/tables/serviceUsage.table';

export type ServiceUsage = typeof serviceUsageTable.$inferSelect;
export type NewServiceUsage = typeof serviceUsageTable.$inferInsert;
