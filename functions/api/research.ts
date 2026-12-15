import { handleResearchRequest } from '../../src/lib/research';

export async function onRequestGet({ request }: { request: Request }): Promise<Response> {
  return handleResearchRequest(request);
}
