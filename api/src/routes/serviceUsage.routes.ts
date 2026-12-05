import { getServiceUsage } from '@api/controllers/serviceMgmt/getServiceUsage.controller';
import { Hono } from 'hono';

export const serviceUsageRouter = new Hono().get('/getServiceUsage', async c =>
{
	const response = await getServiceUsage();
	return c.json({ data: response });
});
