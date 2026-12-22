// Cloudflare Pages Function: /api/logs
// Binding required in Cloudflare Pages Settings -> Functions:
//   - DB (D1 Database)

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
        'SELECT nis, day, activity_id, note, photo_data, created_at, updated_at FROM activity_logs WHERE nis = ?'
      ).bind(nis);
    } else {
      stmt = env.DB.prepare(
        'SELECT nis, day, activity_id, note, photo_data, created_at, updated_at FROM activity_logs'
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

    const cleanPhoto =
      photoData && typeof photoData === 'string' && photoData.startsWith('data:image/')
        ? photoData
        : null;

    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO activity_logs (nis, day, activity_id, note, photo_data, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(nis, day, activity_id) DO UPDATE SET
         note = excluded.note,
         photo_data = COALESCE(excluded.photo_data, activity_logs.photo_data),
         updated_at = excluded.updated_at`
    )
      .bind(nis, Number(day), activity_id, note, cleanPhoto, now, now)
      .run();

    return Response.json({
      ok: true,
      updated_at: now,
    });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}
