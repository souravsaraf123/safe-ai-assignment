import type { ServiceUsage } from '@api/shared/dbTypes';
import { closeDb } from '@api/db/connection';
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { app } from '@api/app';

const endpoint = '/api/v1/serviceUsageMgmt/getServiceUsage';

after(closeDb);

function queryServiceUsage(filters: unknown)
{
	return app.request(endpoint, {
		method: 'QUERY',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(filters),
	});
}

async function getMatchingRows(filters: unknown): Promise<ServiceUsage[]>
{
	const response = await queryServiceUsage(filters);
	assert.equal(response.status, 200);
	const body = await response.json();
	assert.ok(body && typeof body === 'object' && 'data' in body);
	assert.ok(Array.isArray(body.data));
	return body.data;
}

test('rejects a date range whose end comes before its start', async () =>
{
	const response = await queryServiceUsage({
		service: [],
		region: [],
		date: { start: '2026-10-02', end: '2026-10-01' },
	});

	assert.equal(response.status, 400);
	const body = await response.json();
	assert.partialDeepStrictEqual(body, {
		success: false,
		error: { name: 'ZodError' },
	});
});

test('returns an empty array when the region has no matching rows', async () =>
{
	const rows = await getMatchingRows({ service: [], region: ['unknown-region'] });
	assert.deepEqual(rows, []);
});

test('returns 30 rows for one service across all dates', async () =>
{
	const rows = await getMatchingRows({ service: ['web-gateway'], region: [] });
	assert.equal(rows.length, 30);
	assert.ok(rows.every(row => row.service === 'web-gateway'));
	assert.equal(new Set(rows.map(row => row.date)).size, 30);
});

test('returns one row per service per day for three services across two inclusive dates', async () =>
{
	const service = ['auth-api', 'payments-api', 'search'];
	const dates = ['2026-10-01', '2026-10-02'];
	const rows = await getMatchingRows({
		service,
		region: [],
		date: { start: '2026-10-01', end: '2026-10-02' },
	});

	assert.equal(rows.length, 6);
	assert.deepEqual(rows.map(row => `${row.service}/${row.date}`).sort(), service.flatMap(name => dates.map(date => `${name}/${date}`)).sort());
});
