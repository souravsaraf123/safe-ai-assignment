import { check, date, integer, numeric, pgTable, text, unique, uuid } from 'drizzle-orm/pg-core';
import { auditFields } from '@api/db/auditFields';
import { sql } from 'drizzle-orm';

export const serviceUsageTable = pgTable(
	'service_usage',
	{
		id: uuid().primaryKey().defaultRandom(),
		date: date().notNull(),
		service: text().notNull(),
		region: text().notNull(),
		requests: integer().notNull(), // add constriant to check if requests is greater than 0
		errors: integer().notNull(), // add constriant to check if errors is greater than 0
		p95Ms: integer('p95_ms'), // add constriant to check if p95Ms is greater than 0
		costUsd: numeric('cost_usd'), // add constriant to check if costUsd is greater than 0
		...auditFields,
	},
	t => [
		unique('date_service_unique').on(t.date, t.service),
		check('requests_non_negative', sql`${t.requests} >= 0`),
		check('errors_non_negative', sql`${t.errors} >= 0`),
		check('p95Ms_non_negative', sql`${t.p95Ms} >= 0`),
		check('costUsd_non_negative', sql`${t.costUsd} >= 0`),
	]
);
