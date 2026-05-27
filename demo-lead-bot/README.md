# AI Lead-Bot Demo — Sales Call Tool

A live, polished demo of an AI receptionist that you can pull up on any Zoom screen-share to close roofing contractor deals. Built with Next.js + the Claude API. Deploys to Vercel free tier in 5 minutes.

## What you'll show on a sales call

A roofer prospect sees a fake roofing company website (Summit Peak Roofing, Denver) with a chat widget in the corner. You demo Sarah — the AI receptionist — qualifying a homeowner end-to-end:

- Greets in a natural human tone
- Qualifies the lead (issue, urgency, address, insurance vs cash, contact info)
- Books an inspection
- Handles emergencies (active leak → escalate immediately)
- Knows when NOT to push (out of service area, commercial, just shopping)
- Stays in character if asked "are you a bot?"

Then you click **"Show Behind the Scenes"** and reveal what would have happened in their CRM: lead routed to AccuLynx, owner SMS sent, calendar booked, confirmation text sent, review request queued.

That's the sale.

## Setup (5 minutes, one time)

### 1. Install dependencies

```bash
cd demo-lead-bot
npm install
```

### 2. Get an Anthropic API key

Go to https://console.anthropic.com → API Keys → Create Key. Add $5–10 in credits (you'll burn pennies per demo).

### 3. Add your key locally

```bash
cp .env.example .env
# Edit .env and paste your key after ANTHROPIC_API_KEY=
```

### 4. Run it

```bash
npm run dev
```

Open http://localhost:3000. Open the chat widget. Click a scenario button. Watch the magic.

## Deploy to Vercel (recommended for sales calls)

Localhost is fine but Vercel gives you a permanent URL you can pull up on any device.

1. Push this folder to a GitHub repo
2. Go to https://vercel.com/new and import the repo
3. Add `ANTHROPIC_API_KEY` as an environment variable
4. Click Deploy → you get a URL like `summit-peak-demo.vercel.app`

Bookmark that URL. Open it the moment you're about to start a sales call.

## Sales call playbook

**Setup (30 seconds before the call):**
1. Open the Vercel URL in a fresh tab
2. Hit **Restart** to clear any old conversation
3. Hide the "Demo Controls" panel out of frame if you can (it's labeled "for sales calls" but still distracting)

**On the call:**
1. Share your screen showing the fake roofer website
2. Say: *"Imagine this is your site. Someone visits at 9pm on a Saturday. Here's what happens."*
3. Type a real-sounding question into the chat: *"My roof is leaking RIGHT NOW into my kitchen, can someone help?"*
4. Let them watch Sarah handle it
5. Once the booking is confirmed, click **"Show Behind the Scenes"**
6. Then ask: *"How long does it take your team to respond to a web lead today?"*

The honest answer is usually "a day, maybe two." That's the gap you're selling against.

## Customizing for a specific prospect (advanced)

If you want to *really* close, before a big call you can rebrand the demo for the prospect's company. Edit `lib/system-prompt.ts`:

```typescript
export const COMPANY_NAME = "Acme Roofing";       // their company
export const COMPANY_CITY = "Austin, TX";          // their city
export const COMPANY_OWNER = "Dave";               // owner's first name
```

Restart the dev server (or redeploy to Vercel) and the chat widget now demos *their* business. Massively more impactful than a generic demo.

You can also tweak the system prompt itself — service area, pricing range, brand voice, FAQs — to match their actual operation.

## Cost per demo

- **Per turn:** ~$0.005 with Opus 4.7 (first turn) / ~$0.0005 with prompt caching on subsequent turns
- **Per full demo conversation:** ~$0.05–0.15
- **Want it cheaper / faster?** Open `app/api/chat/route.ts` and change:
  ```typescript
  const MODEL = "claude-opus-4-7";
  ```
  to:
  ```typescript
  const MODEL = "claude-haiku-4-5";
  ```
  Haiku is ~5x cheaper and noticeably snappier on screen-shares, with slightly less natural conversational nuance.

## Tech notes

- **Streaming** — responses stream token-by-token for that real chat feel
- **Prompt caching** — the ~1.5K-token system prompt is cached after the first turn, dropping cost by ~90% on every subsequent message
- **No database** — conversation state lives in browser memory only. Each demo is a fresh session.
- **No persistence of leads** — this is a *demo*. In production you'd POST the qualified lead to the client's CRM (AccuLynx, JobNimbus, GoHighLevel) at the end of the conversation.
