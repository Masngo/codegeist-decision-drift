import api, { route } from '@forge/api';
import { logWarn } from '../utils/logger.js';

export async function fetchConfluencePageSummary(pageId) {
  try {
    const res = await api.asUser().requestConfluence(
      route`/wiki/api/v2/pages/${pageId}?body-format=storage`
    );
    if (!res.ok) {
      return null;
    }
    const data = await res.json();
    return {
      id: data.id,
      title: data.title || `Page ${pageId}`,
      updatedAt: data.version?.createdAt || new Date().toISOString(),
      url: data._links?.webui ? `${data._links?.base || ''}${data._links.webui}` : '#'
    };
  } catch (err) {
    logWarn('confluenceService', 'Failed to fetch Confluence page summary', { pageId, error: err.message });
    return null;
  }
}
