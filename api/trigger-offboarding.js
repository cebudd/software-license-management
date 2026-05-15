/**
 * POST /api/trigger-offboarding
 *
 * Same-origin proxy that fires Elementum's create_offboarding webhook
 * after exchanging client credentials for an OAuth bearer token.
 *
 * Request body (from browser):
 *   { "email": "emily.rodriguez@company.com" }
 *
 * Response body (to browser):
 *   { ok: true, status: 200, elementum: <upstream response>, executionId: "..." }
 *
 * All sensitive config (client id, client secret, webhook URL) lives in
 * environment variables. Nothing secret is exposed to the browser.
 */

export default async function handler(req, res) {
  // CORS-friendly defaults (in case you want to call this from another origin later)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed. Use POST." });
  }

  // Pull config from env. Fail fast with a clear message if anything's missing.
  const {
    ELEMENTUM_CLIENT_ID,
    ELEMENTUM_CLIENT_SECRET,
    ELEMENTUM_TOKEN_URL = "https://api.elementum.io/oauth/token",
    ELEMENTUM_AUDIENCE = "https://api.elementum.io",
    ELEMENTUM_WEBHOOK_URL
  } = process.env;

  const missing = [];
  if (!ELEMENTUM_CLIENT_ID) missing.push("ELEMENTUM_CLIENT_ID");
  if (!ELEMENTUM_CLIENT_SECRET) missing.push("ELEMENTUM_CLIENT_SECRET");
  if (!ELEMENTUM_WEBHOOK_URL) missing.push("ELEMENTUM_WEBHOOK_URL");
  if (missing.length) {
    return res.status(500).json({
      ok: false,
      error: "Server is missing environment variables: " + missing.join(", "),
      hint: "Set them with `vercel env add` or in the Vercel dashboard, then redeploy."
    });
  }

  // Parse the incoming body. Vercel's Node runtime parses JSON automatically
  // when Content-Type is application/json, but we handle both cases defensively.
  let incoming = req.body;
  if (typeof incoming === "string") {
    try { incoming = JSON.parse(incoming); } catch (e) { incoming = {}; }
  }
  const email = incoming && (incoming.email || incoming.Email);
  if (!email) {
    return res.status(400).json({
      ok: false,
      error: "Request body must include an 'email' field. Got: " + JSON.stringify(incoming)
    });
  }

  // ----------------------------------------------------------------
  // Step 1: Client Credentials grant — exchange ID + secret for a Bearer token
  // ----------------------------------------------------------------
  let accessToken;
  try {
    const tokenResp = await fetch(ELEMENTUM_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: ELEMENTUM_CLIENT_ID,
        client_secret: ELEMENTUM_CLIENT_SECRET,
        audience: ELEMENTUM_AUDIENCE,
        grant_type: "client_credentials"
      })
    });

    const tokenBody = await tokenResp.text();
    if (!tokenResp.ok) {
      return res.status(502).json({
        ok: false,
        stage: "oauth",
        status: tokenResp.status,
        error: "OAuth token request failed",
        upstream: safeJson(tokenBody)
      });
    }
    const tokenJson = safeJson(tokenBody);
    accessToken = tokenJson && tokenJson.access_token;
    if (!accessToken) {
      return res.status(502).json({
        ok: false,
        stage: "oauth",
        error: "Token endpoint returned 2xx but no access_token in body",
        upstream: tokenJson
      });
    }
  } catch (err) {
    return res.status(502).json({
      ok: false,
      stage: "oauth",
      error: "OAuth token request threw: " + err.message
    });
  }

  // ----------------------------------------------------------------
  // Step 2: Fire the create_offboarding webhook with the bearer token
  // ----------------------------------------------------------------
  try {
    const webhookResp = await fetch(ELEMENTUM_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + accessToken
      },
      body: JSON.stringify({ email: email })
    });

    const webhookBody = await webhookResp.text();
    const parsed = safeJson(webhookBody);

    if (!webhookResp.ok) {
      return res.status(502).json({
        ok: false,
        stage: "webhook",
        status: webhookResp.status,
        error: "Elementum webhook returned non-2xx",
        upstream: parsed
      });
    }

    return res.status(200).json({
      ok: true,
      status: webhookResp.status,
      executionId: parsed && parsed.workflowExecutionId,
      elementum: parsed
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      stage: "webhook",
      error: "Webhook request threw: " + err.message
    });
  }
}

// Try JSON.parse, fall back to the raw string. Keeps error responses readable
// when the upstream returns plain text or HTML instead of JSON.
function safeJson(s) {
  if (typeof s !== "string") return s;
  try { return JSON.parse(s); } catch (e) { return s; }
}
