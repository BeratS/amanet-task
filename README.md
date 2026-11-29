# Amanet Insurance Service

Amanet Insurance Service is a single-page conversation dashboard for exploring
sample public conversations about four life events and preparing thoughtful,
human-reviewed responses.
Conversation cards are fictional demo data, not live social media results.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## AI responses

Without credentials, the assistant uses clearly labeled contextual demo
responses. To enable Claude responses, set your Anthropic API key in
`.env.local` or your existing `.env`:

```text
CLAUDE_API_KEY=your_api_key
```

The default model is Claude Haiku 5.5. An optional `CLAUDE_MODEL` variable can
override it. The API key is read only by the server-side chat route and must not
use a `NEXT_PUBLIC_` prefix. Restart the dev server after adding environment
variables.

The assistant is limited to the four life-event topics, never publishes or
messages anyone, and reminds users that every response needs human review.

## Conversation data

The demo feed's conversation types and sample records live in
`components/dashboard/data.ts`. The page route delegates to reusable dashboard
components: the dashboard shell, service sidebar, conversation feed, account
menu, and AI assistant. Replace the sample collection with an approved
public-data provider when one is available; keep provider credentials
server-side and preserve the human-review and no-auto-publishing safeguards.

The service links open Markdown-backed pages from `services/`. New posts are
added to the current browser session's demo feed only; they are not published
to a social platform.

## Sign-in and sign-up demo

The `/login` and `/signup` routes provide validated form examples only.
Successful signup validation opens the `/welcome` onboarding preview.
Authentication is not connected, and entered credentials are not transmitted
or persisted. The account menu's Help Center links to `/help`.
