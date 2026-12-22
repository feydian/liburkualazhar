// Cloudflare Pages Function: /api/photo/:key
export async function onRequestGet({ params, env }) {
  try {
    if (!env.PHOTOS) {
      return new Response('R2 binding (PHOTOS) not configured', { status: 503 });
    }
    const key = decodeURIComponent(params.key || '');
    if (!key) {
      return new Response('Missing photo key', { status: 400 });
    }
    const obj = await env.PHOTOS.get(key);
    if (!obj) {
      return new Response('Photo not found', { status: 404 });
    }
    const headers = new Headers();
    obj.writeHttpMetadata(headers);
    headers.set('etag', obj.httpEtag);
    headers.set('cache-control', 'public, max-age=86400');
    return new Response(obj.body, { headers });
  } catch (err) {
    return new Response(err.message, { status: 500 });
  }
}
