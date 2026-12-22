// Cloudflare Pages Function: /api/logs
// Bindings required in Cloudflare Pages Settings -> Functions:
//   - DB (D1 Database)
//   - PHOTOS (R2 Bucket)

export async function onRequestGet({ request, env }) {
  try {
    if (!env.DB) {
      return Response.json({ ok: false, error: 'D1 binding (DB) not configured' }, { status: 503 });
    }
    const url = new URL(request.url);
    const nis = url.searchParams.get('nis');

    let stmt;
    if (nis) {
      stmt = env.DB.prepare(
        'SELECT nis, day, activity_id, note, photo_key, created_at, updated_at FROM activity_logs WHERE nis = ?'
      ).bind(nis);
    } else {
      stmt = env.DB.prepare(
        'SELECT nis, day, activity_id, note, photo_key, created_at, updated_at FROM activity_logs'
      );
    }

    const { results } = await stmt.all();
    return Response.json({ ok: true, logs: results || [] });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) {
      return Response.json({ ok: false, error: 'D1 binding (DB) not configured' }, { status: 503 });
    }

    const body = await request.json();
    const { nis, day, activity_id, note = '', photoData = null } = body;

    if (!nis || !day || !activity_id) {
      return Response.json({ ok: false, error: 'Missing nis, day, or activity_id' }, { status: 400 });
    }

    let photoKey = null;
    if (photoData && typeof photoData === 'string' && photoData.startsWith('data:image/') && env.PHOTOS) {
      const [meta, base64] = photoData.split(',');
      const mimeMatch = meta.match(/data:(image\/[a-zA-Z0-9+.-]+);base64/);
      const contentType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
      const ext = contentType.split('/')[1] || 'jpg';
      photoKey = `${nis}_d${day}_${activity_id}.${ext}`;

      const binaryStr = atob(base64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }

      await env.PHOTOS.put(photoKey, bytes.buffer, {
        httpMetadata: { contentType },
      });
    }

    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO activity_logs (nis, day, activity_id, note, photo_key, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(nis, day, activity_id) DO UPDATE SET
         note = excluded.note,
         photo_key = COALESCE(excluded.photo_key, activity_logs.photo_key),
         updated_at = excluded.updated_at`
    )
      .bind(nis, Number(day), activity_id, note, photoKey, now, now)
      .run();

    return Response.json({
      ok: true,
      photo_key: photoKey,
      photo_url: photoKey ? `/api/photo/${encodeURIComponent(photoKey)}` : null,
      updated_at: now,
    });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}
