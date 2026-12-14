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
function str(v, max, min = 1) {
  check(
    typeof v === "string" && v.trim().length >= min && v.length <= max &&
      !v.includes("\0"),
  );
  return v.trim();
}
function day(v) {
  check(
    /^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v)) &&
      new Date(v).toISOString().slice(0, 10) === v,
  );
  return v;
}
const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Cairo" }).format(
    new Date(),
  );
const fields =
  "id,created_at,updated_at,customer,phone,city,project,brief,preferred,period,state,scheduled,slot,team,note,version"
    .split(",");
async function manager(req) {
  const auth = req.headers.get("Authorization") || "";
  check(/^Bearer [\w.-]+$/.test(auth), 401);
  const res = await fetch(Deno.env.get("SUPABASE_URL") + "/auth/v1/user", {
    headers: { apikey: Deno.env.get("SUPABASE_ANON_KEY"), Authorization: auth },
  });
  check(res.ok, 401);
  const user = await res.json();
  const payload = JSON.parse(
    atob(auth.split(".")[1].replaceAll("-", "+").replaceAll("_", "/")),
  );
  check(
    user.id === payload.sub && payload.aal === "aal2" && payload.session_id,
    403,
  );
  const rows =
    await db`select 1 from fratelli_visits.managers m join auth.sessions s on s.user_id=m.user_id where m.user_id=${user.id} and s.id=${payload.session_id}`;
  check(rows.length, 403);
  return user.id;
}
async function run(req) {
  if (req.method === "GET") {
    await db`select 1 from fratelli_visits.requests limit 0`;
    return { ready: true };
  }
  check(req.method === "POST", 405);
  check(req.headers.get("content-type")?.startsWith("application/json"), 415);
  const text = await req.text();
  check(text.length <= 16000, 413);
  let b;
  try {
    b = JSON.parse(text);
  } catch {
    check(false);
  }
  check(b && typeof b === "object");
  if (b.action === "request" || b.action === "status") {
    check(typeof b.token === "string" && /^[a-f0-9]{32}$/.test(b.token));
    const key = await hash(b.token);
    if (b.action === "status") {
      const [row] =
        await db`select id,state,preferred::text,period,scheduled::text,slot from fratelli_visits.requests where token_hash=${key}`;
      check(row, 404);
      return row;
    }
    const data = {
      customer: str(b.name, 90, 2),
      phone: str(b.phone, 16, 8),
      city: str(b.city, 100, 2),
      project: str(b.type, 120),
      brief: str(b.details, 10000, 0),
      preferred: day(b.day),
      period: b.period,
    };
    check(
      b.consent === true && /^[+]?[0-9]{8,15}$/.test(data.phone) &&
        [0, 1, 2, 3].includes(data.period),
    );
    const digest = await hash(JSON.stringify(data));
    const bucket = await hash(
      (req.headers.get("cf-connecting-ip") ||
        req.headers.get("x-forwarded-for")?.split(",").pop() || "shared") +
        today(),
    );
    return await db.begin(async (sql) => {
      await sql`select pg_advisory_xact_lock(150011521)`;
      const [old] =
        await sql`select id,state,payload_hash from fratelli_visits.requests where token_hash=${key}`;
      if (old) {
        check(old.payload_hash === digest, 409);
        return { id: old.id, state: old.state };
      }
      check(
        data.preferred >= today() &&
          Date.parse(data.preferred) - Date.parse(today()) <= 90 * 86400000,
      );
      const [rate] =
        await sql`select count(*) filter(where phone=${data.phone}) as n,count(*) filter(where origin_hash=${bucket}) as m from fratelli_visits.requests where created_at>now()-interval '1 hour'`;
      check(+rate.n < 4 && +rate.m < 40, 429);
      const [row] = await sql`insert into fratelli_visits.requests ${
        sql({
          ...data,
          token_hash: key,
          payload_hash: digest,
          origin_hash: bucket,
        })
      } returning id,state`;
      return row;
    });
  }
  const actor = await manager(req);
  if (b.action === "list") {
    const offset = Number(b.offset || 0);
    check(Number.isSafeInteger(offset) && offset >= 0);
    return {
      items: await db`select ${
        db(fields)
      },fratelli_visits.timeline(id) as progress from fratelli_visits.requests order by created_at desc,id limit 100 offset ${offset}`,
    };
  }
  if (b.action === "progress") {
    check(typeof b.id==="string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(b.id));
    check(Number.isSafeInteger(b.revision)&&b.revision>=0&&b.revision<2147483647);
    check(Number.isInteger(b.stage)&&b.stage>=0&&b.stage<=6);
    const eta=b.estimated===null?null:day(b.estimated);
    check(!eta || (b.stage>0 && b.stage<6 && eta>=today()));
    const [row]=await db`select fratelli_visits.advance(${b.id},${actor},${b.revision},${b.stage},${eta}) as revision`;
    check(row.revision>0,409);
    return row;
  }
  check(
    b.action === "change" && /^[0-9a-f-]{36}$/.test(b.id) &&
      Number.isInteger(b.version),
  );
  check(["pending", "confirmed", "cancelled", "completed"].includes(b.state));
  return await db.begin(async (sql) => {
    const [current] =
      await sql`select state,scheduled::text,slot,team from fratelli_visits.requests where id=${b.id} and version=${b.version} for update`;
    check(current && ["pending", "confirmed"].includes(current.state), 409);
    let { scheduled, slot, team } = current;
    if (b.state === "confirmed") {
      scheduled = day(b.scheduled);
      slot = b.slot;
      team = str(b.team, 70);
      check(scheduled >= today() && [1, 2, 3].includes(slot));
    } else if (b.state === "completed") {
      check(current.state === "confirmed" && scheduled <= today());
    } else if (b.state === "pending") {
      scheduled = null;
      slot = null;
      team = "";
    }
    const note = str(b.note, 600, 0);
    const [row] =
      await sql`update fratelli_visits.requests set state=${b.state},scheduled=${scheduled},slot=${slot},team=${team},note=${note},version=version+1,updated_at=now() where id=${b.id} returning id,version`;
    await sql`insert into fratelli_visits.changes(request_id,version,actor,state,scheduled,slot,team) values(${row.id},${row.version},${actor},${b.state},${scheduled},${slot},${team})`;
    return row;
  });
}
Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const headers = {
    "Access-Control-Allow-Origin": allowed.includes(origin)
      ? origin
      : allowed[0],
    "Vary": "Origin",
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
    const status = e instanceof Response
      ? e.status
      : e.code === "23505"
      ? 409
      : 500;
    return Response.json({ error: status }, { status, headers });
  }
});
