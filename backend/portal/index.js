import postgres from "npm:postgres@3.4.7";
const db = postgres(Deno.env.get("SUPABASE_DB_URL"), {
  prepare: false,
  max: 1,
  idle_timeout: 10,
  connect_timeout: 7,
});
const allowed = ["https://mmfratelli.com", "https://www.mmfratelli.com"];
const hash = async (v) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)),
    ),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
function check(value, status = 400) {
  if (!value) throw new Response(null, { status });
}
// Possession of the high-entropy receipt grants access only to its own workspace.
async function run(req) {
  check(req.method === "POST", 405);
  check(req.headers.get("content-type")?.startsWith("application/json"), 415);
  const reader = req.body?.getReader();
  check(reader);
  const bytes = new Uint8Array(49000);
  let n = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (n + value.length > bytes.length) {
      await reader.cancel();
      check(false, 413);
    }
    bytes.set(value, n);
    n += value.length;
  }
  let body;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes.subarray(0, n)));
  } catch {
    check(false);
  }
  check(typeof body?.token === "string" && /^[a-f0-9]{32}$/.test(body.token));
  const key = await hash(body.token);
  const [r] =
    await db`select id,project,state,preferred::text,period,scheduled::text,slot,case when state='completed' then fratelli_visits.timeline(id) - 'revision' end as progress from fratelli_visits.requests where token_hash=${key}`;
  check(r, 404);
  if (body.action === "summary") return r;
  if (body.action === "open") {
    const [data] =
      await db`select revision,sealed from fratelli_visits.portal where request_id=${r.id}`;
    return { request: r, revision: 0, ...data };
  }
  const { action, revision, sealed } = body;
  check(
    action === "save" &&
      Number.isSafeInteger(revision) &&
      revision >= 0 &&
      revision < 2147483647,
  );
  check(
    typeof sealed === "string" &&
      sealed.length >= 40 &&
      sealed.length <= 48000 &&
      /^[a-zA-Z0-9+/]+={0,2}$/.test(sealed),
  );
  const [result] =
    revision === 0
      ? await db`insert into fratelli_visits.portal(request_id,revision,sealed) values(${r.id},1,${sealed}) on conflict do nothing returning revision`
      : await db`update fratelli_visits.portal set sealed=${sealed},revision=revision+1,updated_at=now() where request_id=${r.id} and revision=${revision} returning revision`;
  check(result, 409);
  return result;
}
Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const headers = {
    "Access-Control-Allow-Origin": allowed.includes(origin)
      ? origin
      : allowed[0],
    Vary: "Origin",
    "Access-Control-Allow-Headers": "authorization,content-type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Cache-Control": "no-store",
  };
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  try {
    check(!origin || allowed.includes(origin), 403);
    return Response.json(await run(req), { headers });
  } catch (e) {
    const status =
      e instanceof Response ? e.status : e.code === "23505" ? 409 : 500;
    return Response.json({ error: status }, { status, headers });
  }
});
