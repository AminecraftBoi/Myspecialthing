import { sign } from '../lib/sign.js';

export async function onRequestPost({ request, env }) {
  if (!env.UNLOCK_CODE || !env.SIGNING_KEY) return new Response('Not configured', { status: 500 });
  if ((await request.text()) !== env.UNLOCK_CODE) return new Response(null, { status: 204 });
  const expires = String(Date.now() + 60 * 60 * 1000); // 1 hour
  const pass = `${expires}.${await sign(expires, env.SIGNING_KEY)}`;
  return new Response('OK', {
    headers: { 'Set-Cookie': `pass=${pass}; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Strict` }
  });
}
