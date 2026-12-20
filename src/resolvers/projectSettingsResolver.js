import * as ForgeResolver from '@forge/resolver';
import { getProjectPolicy, saveProjectPolicy } from '../services/cacheService.js';

const Resolver = ForgeResolver.default?.default || ForgeResolver.default || ForgeResolver;
const resolver = new Resolver();

resolver.define('getPolicy', async (req) => {
  const projectKey = req.context?.extension?.project?.key || 'GLOBAL';
  return { projectKey, policy: await getProjectPolicy(projectKey) };
});

resolver.define('updatePolicy', async (req) => {
  const projectKey = req.payload?.projectKey || req.context?.extension?.project?.key || 'GLOBAL';
  const policy = await saveProjectPolicy(projectKey, req.payload?.policy || {});
  return { ok: true, projectKey, policy };
});

export const handler = resolver.getDefinitions();
