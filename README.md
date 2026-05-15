# SLM Demo — Workday Mock + Elementum Webhook Proxy

A small Vercel project that hosts the Workday-style mock screens for the Software License Management demo, and proxies the "Submit Termination" action into Elementum's `create_offboarding` webhook via OAuth client-credentials.

## What's in here

```
.
├── public/                            # Static files served by Vercel
│   ├── index.html                     # Redirects to /workday-myteam.html
│   ├── workday-myteam.html            # Manager's team list — entry point
│   ├── workday-terminate.html         # Termination form — Submit fires the webhook
│   ├── email-1-tableau-provisioned.html
│   ├── email-2-day30-warning.html
│   └── email-3-day60-revoked.html
├── api/
│   └── trigger-offboarding.js         # Serverless function: OAuth + webhook
├── package.json
├── vercel.json
├── .env                               # Local credentials (gitignored)
├── .env.example                       # Template
├── .gitignore
└── shot-list-talk-track.md            # Demo plan (not deployed)
```

## How the request flows

```
Browser (workday-terminate.html)
    │  POST /api/trigger-offboarding   { email }
    ▼
Vercel serverless function (api/trigger-offboarding.js)
    │  POST https://api.elementum.io/oauth/token   (client_credentials)
    ◄  { access_token }
    │  POST https://jw-dev-se.elementum.io/api/v1/webhooks/...   { email }
    │      Authorization: Bearer <access_token>
    ◄  { workflowExecutionId, started: true }
    │
    ▼
Browser shows success state with execution id
```

## First-time setup

You'll need Node 18+ and the Vercel CLI.

```bash
# Install Vercel CLI globally if you don't have it
npm i -g vercel

# From the project root
cd "/Users/cbudd/Documents/Claude/Projects/Software License Management Video"

# Login to Vercel (browser opens)
vercel login
```

## Run locally

```bash
vercel dev
```

That starts a local server (defaults to http://localhost:3000) that mirrors the Vercel runtime — static files served from `/public`, the serverless function available at `/api/trigger-offboarding`. It picks up environment variables from `.env` automatically.

Click around to confirm:
1. `http://localhost:3000` redirects to `/workday-myteam.html`
2. Clicking Emily's row goes to `/workday-terminate.html`
3. Submit Termination → Confirmation → success state shows `✓ HTTP 200 · Workflow started · execution id: <uuid>`

If the success state shows an error instead, open DevTools → Console for the proxy response payload (it tells you which stage failed and why).

## Deploy to Vercel

First-time deploy:

```bash
vercel
```

Answer the prompts (link to a new project, accept defaults). This deploys a preview URL.

### Set the production environment variables

The `.env` file is only for local dev. For the deployed site, the secrets need to live in Vercel:

```bash
vercel env add ELEMENTUM_CLIENT_ID
vercel env add ELEMENTUM_CLIENT_SECRET
vercel env add ELEMENTUM_WEBHOOK_URL
vercel env add ELEMENTUM_TOKEN_URL        # optional, defaults to https://api.elementum.io/oauth/token
vercel env add ELEMENTUM_AUDIENCE         # optional, defaults to https://api.elementum.io
```

For each one, pick **Production** (and **Preview** if you want preview deployments to work too). Paste the value when prompted.

Or do it in the Vercel dashboard: Project → Settings → Environment Variables.

### Deploy to production

```bash
vercel --prod
```

You'll get a real URL like `https://slm-demo-workday-mock.vercel.app` to use during the recording.

## Recording day checklist

- [ ] `vercel --prod` ran cleanly and you have a production URL
- [ ] Open the URL in your browser and click through end-to-end. Confirm the success state shows a real workflow execution id.
- [ ] In Elementum, confirm the IT App Revocation record was created for `emily.rodriguez@company.com`.
- [ ] Rotate the OAuth credentials in Elementum once the recording is done — see "Cleanup" below.

## Cleanup after recording

The OAuth Client ID and Secret were exchanged in chat while building this. Rotate them.

1. In Elementum: go to **OAuth** → create a new token → delete the old `Budd Webhook Oauth Token` and `Budd-WebhookToken` entries → copy the new Client Secret.
2. Update Vercel: `vercel env rm ELEMENTUM_CLIENT_SECRET` then `vercel env add ELEMENTUM_CLIENT_SECRET` with the new value.
3. Redeploy: `vercel --prod`.

## Diagnostics

If Submit shows an error in the UI:

| Error in success card | What it means | Fix |
|---|---|---|
| `[oauth] OAuth token request failed` | Client ID/Secret wrong, or audience mismatched | Verify env vars; re-run the curl test below |
| `[webhook] HTTP 401` | Token issued OK but webhook rejected it | The webhook may not require auth at all — `[oauth]` is doing extra work. Check that "Open the webhook URL to the public" is on, or that the token's scopes include webhook trigger access |
| `[webhook] HTTP 404` | Wrong webhook URL or trigger was deleted | Verify `ELEMENTUM_WEBHOOK_URL` |
| `Network error` | Vercel function isn't deployed, or the route doesn't exist | `vercel --prod` and check `/api/trigger-offboarding` |

Manual OAuth test:

```bash
curl -s -X POST https://api.elementum.io/oauth/token \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": "<id>",
    "client_secret": "<secret>",
    "audience": "https://api.elementum.io",
    "grant_type": "client_credentials"
  }'
```

Manual webhook test:

```bash
curl -s -X POST https://jw-dev-se.elementum.io/api/v1/webhooks/7e220bb1-a79e-44d9-b5d0-9c44ad44ed9b \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <access_token>" \
  -d '{"email":"emily.rodriguez@company.com"}'
```
