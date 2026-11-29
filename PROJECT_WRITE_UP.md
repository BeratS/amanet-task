# Amanet project write-up

![Amanet architecture showing the Next.js dashboard, Firebase services, and the Claude drafting flow](./amanet-architecture.png)

## Decisions I made and why

- I used the shared Firestore feed as the first listening source. It let me test keyword and hashtag discovery against real posts and discussions inside the app.
- I used Firebase Authentication to require sign-in for posting and replying while letting visitors browse. Firestore keeps posts, comments, and one level of replies linked and timestamped.
- I used TanStack AI with Claude to draft responses from the selected discussion and the relevant Amanet service guide. A person reviews each draft before using it, especially when a conversation involves grief or another sensitive life event.

## What I would build with another month

- Make Amanet an installable progressive web app (PWA) with offline access to the service guides.
- Add friend requests and private one-to-one chat, with notifications for new messages and replies.
- Let members invite people outside Amanet by email with a link to sign up.
- Support photo and file uploads in posts and chats, with file size limits and visibility controls.
- Add blocking and reporting so people can manage unwanted contact.
- Connect one approved external source with links and timestamps. Add browser tests for sign-in, posting, search, and AI drafting.

## Where AI helped and where it got things wrong

AI helped split large components, connect Firebase and Claude, and draft test cases. An early Claude request sent a sampling parameter that Haiku 5.5 rejected. The route initially surfaced that as a generic 502. Checking the provider docs and retesting with live requests helped isolate and fix the issue.
