import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const genericError = "Username yoki parol noto‘g‘ri, yoxud email tasdiqlanmagan.";
const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed." });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) {
    console.error("username_login is missing required Supabase secrets");
    return json(500, { error: "Kirish xizmati hozircha sozlanmagan." });
  }

  try {
    const body = await req.json();
    const identifier = String(body?.identifier ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    if (!identifier || identifier.length > 254 || !password || password.length > 128) {
      return json(400, { error: genericError });
    }
    const isEmail = identifier.includes("@");
    if (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
      return json(401, { error: genericError });
    }
    if (!isEmail && !/^[a-z0-9_]{3,24}$/.test(identifier)) {
      return json(401, { error: genericError });
    }

    const forwarded = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateKey = await sha256(`lovestory-username_login:${forwarded}`);
    const rateResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/love_consume_username_login_attempt`, {
      method: "POST",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_key_hash: rateKey }),
    });
    if (!rateResponse.ok) throw new Error("Rate-limit service unavailable");
    if ((await rateResponse.json()) !== true) return json(429, { error: "Juda ko‘p urinish. 15 daqiqadan keyin qayta urinib ko‘ring." });

    const column = isEmail ? "email" : "username";
    const lookup = await fetch(
      `${supabaseUrl}/rest/v1/love_login_identities?${column}=eq.${encodeURIComponent(identifier)}&select=email,email_confirmed_at&limit=1`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } },
    );
    if (!lookup.ok) throw new Error("Private identity lookup failed");
    const rows = await lookup.json();
    const identity = Array.isArray(rows) ? rows[0] : null;
    // Same response for unknown account, unconfirmed email, and wrong password.
    if (!identity?.email || !identity.email_confirmed_at) return json(401, { error: genericError });

    const authResponse = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email: identity.email, password }),
    });
    const authResult = await authResponse.json().catch(() => ({}));
    if (!authResponse.ok || !authResult?.access_token || !authResult?.refresh_token) {
      return json(401, { error: genericError });
    }

    await fetch(`${supabaseUrl}/rest/v1/rpc/love_reset_username_login_attempts`, {
      method: "POST",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_key_hash: rateKey }),
    });
    return json(200, {
      access_token: authResult.access_token,
      refresh_token: authResult.refresh_token,
      expires_in: authResult.expires_in,
      token_type: authResult.token_type,
    });
  } catch (error) {
    console.error("username_login internal error:", error instanceof Error ? error.message : "unknown");
    return json(500, { error: "Kirishda vaqtinchalik xatolik. Keyinroq qayta urinib ko‘ring." });
  }
});
