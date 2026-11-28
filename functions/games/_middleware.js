import { sign } from '../lib/sign.js';

export async function onRequest({ request, env, next }) {
  const match = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)pass=(\d+)\.([0-9a-f]{64})(?:;|$)/);
  if (env.SIGNING_KEY && match && Number(match[1]) > Date.now() &&
      match[2] === await sign(match[1], env.SIGNING_KEY)) {
    const res = await next();
    const copy = new Response(res.body, res);
    copy.headers.set('Cache-Control', 'private, no-store');
    return copy;
  }
  return new Response(null, { status: 302, headers: { Location: new URL('/', request.url).href, 'Cache-Control': 'no-store' } });
}
