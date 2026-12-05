import { date, integer, numeric, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { auditFields } from '@api/db/auditFields';

export const serviceUsageTable = pgTable('service_usage', {
	id: uuid().primaryKey().defaultRandom(),
	date: date().notNull(),
	service: text().notNull(),
	region: text().notNull(),
	requests: integer().notNull(),
	errors: integer().notNull(),
	p95Ms: integer('p95_ms'),
	costUsd: numeric('cost_usd').notNull(),
	...auditFields,
});
