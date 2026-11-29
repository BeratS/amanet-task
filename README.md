# Amanet Insurance Service

Amanet helps users find posts by keyword, hashtag, or quoted phrase and draft
thoughtful replies about four life events. Search covers the shared Firestore
feed. Signed-in users can create posts, comment, reply, and request AI drafts.

## Architecture

[![Amanet architecture showing the Next.js dashboard, Firebase services, and the Claude drafting flow](./amanet-architecture.png)](./amanet-architecture.png)

Next.js and React run the dashboard. Firebase Authentication handles sign-in,
and Cloud Firestore stores conversations, comments, and replies. The Next.js
chat route reads the selected discussion, adds the relevant Markdown service
guide, and sends that context to Claude through TanStack AI.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy the Firebase web app values into `.env.local` or `.env`.

```dotenv
NEXT_PUBLIC_FIREBASE_API_KEY=your_web_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

Enable Email/Password sign-in and deploy the repository's Firestore rules to
your Firebase project. For Firebase App Hosting, supply the same public Firebase
variables at build time.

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

Firestore stores timestamped posts, comments, and single-level replies. The
feed starts empty on a new database. With the repository's Firestore rules
deployed, visitors can read the shared feed and only signed-in accounts can
write to it. Profile contact details are private to the account holder.

The service links open Markdown guides from `services/`.

## Sign-in and sign-up

New accounts created at `/signup` continue to `/welcome`. Returning users sign
in at `/login` and go to the dashboard.

## Project notes

- [Browser test use case](./TEST_USE_CASE_EXAMPLE.md)
- [One-page project write-up](./PROJECT_WRITE_UP.md)
- [Firestore sample data](./mock-data/firestore.json)
