import { getServiceUsageOverview } from '@api/controllers/serviceMgmt/getServiceUsageOverview.controller';
import { getServiceUsage } from '@api/controllers/serviceMgmt/getServiceUsage.controller';
import { serviceUsageFilterSchema } from '@api/shared/zod/serviceUsage.schema';
import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';

export const serviceUsageRouter = new Hono()
	.on('QUERY', '/getServiceUsage', zValidator('json', serviceUsageFilterSchema), async c =>
	{
		const requestBody = c.req.valid('json');
		const response = await getServiceUsage(requestBody);
		return c.json({ data: response });
	})
	.get('/serviceUsageOverview', async c =>
	{
		const data = await getServiceUsageOverview();
		return c.json({ data });
	});
