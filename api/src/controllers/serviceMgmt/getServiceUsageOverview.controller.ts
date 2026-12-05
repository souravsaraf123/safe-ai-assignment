import { serviceUsageTable } from '@api/db/tables/serviceUsage.table';
import { avg, countDistinct, isNotNull, sum } from 'drizzle-orm';
import { db } from '@api/db/connection';
import _ from 'lodash';

export async function getServiceUsageOverview()
{
	const [services, [costTotals]] = await Promise.all([
		db
			.select({
				service: serviceUsageTable.service,
				requests: sum(serviceUsageTable.requests).mapWith(Number),
				errors: sum(serviceUsageTable.errors).mapWith(Number),
				averageP95Ms: avg(serviceUsageTable.p95Ms),
			})
			.from(serviceUsageTable)
			.groupBy(serviceUsageTable.service)
			.orderBy(serviceUsageTable.service),
		db
			.select({
				totalCostUsd: sum(serviceUsageTable.costUsd).mapWith(Number),
				daysWithCost: countDistinct(serviceUsageTable.date),
			})
			.from(serviceUsageTable)
			.where(isNotNull(serviceUsageTable.costUsd)),
	]);

	const measuredServices = services.flatMap(({ service, averageP95Ms }) => (averageP95Ms === null ? [] : [{ service, averageP95Ms: Number(averageP95Ms) }]));
	const [mostUsed] = _.orderBy(services, service => service.requests, 'desc');
	const [mostErrors] = _.orderBy(services, service => service.errors, 'desc');
	const [fastest] = _.orderBy(measuredServices, service => service.averageP95Ms, 'asc');
	const [slowest] = _.orderBy(measuredServices, service => service.averageP95Ms, 'desc');

	return {
		mostUsed: mostUsed ? { service: mostUsed.service, requests: mostUsed.requests } : null,
		mostErrors: mostErrors ? { service: mostErrors.service, errors: mostErrors.errors } : null,
		fastest: fastest ?? null,
		slowest: slowest ?? null,
		cost: costTotals?.daysWithCost ? { averageDailyCostUsd: costTotals.totalCostUsd / costTotals.daysWithCost } : null,
	};
}
