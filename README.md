# Amanet Insurance Service

Amanet Insurance Service is a single-page conversation dashboard for exploring
shared conversations about four life events and preparing thoughtful,
human-reviewed responses.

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

Firestore stores the shared posts, comments, and single-level replies. The feed
starts empty on a new database. It uses the Firebase web configuration in
`.env` locally and `apphosting.yaml` on App Hosting. The Firebase project must
have anonymous sign-in enabled and the Firestore rules in this repository
published for guests to use the shared feed.

The service links open Markdown guides from `services/`.

## Sign-in and sign-up

The `/login` and `/signup` routes use Firebase Authentication. Enable the
Email/Password provider in the Firebase project. New accounts continue to
`/welcome` and returning users go to the dashboard. Creating an account from
a guest session keeps the same Firebase user ID.
