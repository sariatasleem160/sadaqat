import { getDb } from "./mongodb";

export const PLAN_LIMITS = { free: 10, standard: 100, premium: Infinity };

export function getPlanLimit(plan) {
  return PLAN_LIMITS[plan] ?? PLAN_LIMITS.free;
}

// Only create the TTL index once per server process
let indexEnsured = false;
async function ensureTTLIndex(col) {
  if (indexEnsured) return;
  await col.createIndex({ createdAt: 1 }, { expireAfterSeconds: 90000 }); // 25h
  indexEnsured = true;
}

function utcDateString() {
  return new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
}

function nextMidnightUTC() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 1);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

/**
 * Atomically increment the user's daily text quota, then check if they exceeded it.
 * Returns { allowed, used, limit, remaining, resetsAt }.
 */
export async function checkAndIncrementQuota(email, plan) {
  const limit = getPlanLimit(plan);

  // Premium → unlimited, skip DB entirely
  if (!isFinite(limit)) {
    return { allowed: true, used: 0, limit: null, remaining: null, resetsAt: null };
  }

  const db  = await getDb();
  const col = db.collection("usage_quotas");
  await ensureTTLIndex(col);

  const today = utcDateString();

  // Increment first (upsert creates doc on first use)
  const result = await col.findOneAndUpdate(
    { email, date: today },
    { $inc: { textCount: 1 }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true, returnDocument: "after" }
  );

  const used = result.textCount;

  if (used > limit) {
    // Roll back the excess increment so the count stays accurate
    await col.updateOne({ email, date: today }, { $inc: { textCount: -1 } });
    return { allowed: false, used: limit, limit, remaining: 0, resetsAt: nextMidnightUTC() };
  }

  return {
    allowed:   true,
    used,
    limit,
    remaining: Math.max(0, limit - used),
    resetsAt:  nextMidnightUTC(),
  };
}

/**
 * Read-only quota status for UI display. Does NOT increment.
 */
export async function getQuotaStatus(email, plan) {
  const limit = getPlanLimit(plan);

  if (!isFinite(limit)) {
    return { used: 0, limit: null, remaining: null, plan, resetsAt: null };
  }

  const db  = await getDb();
  const col = db.collection("usage_quotas");
  const doc = await col.findOne({ email, date: utcDateString() });
  const used = doc?.textCount ?? 0;

  return {
    used,
    limit,
    remaining: Math.max(0, limit - used),
    plan,
    resetsAt: nextMidnightUTC(),
  };
}
