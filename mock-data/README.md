# Firestore sample data

`firestore.json` shows four fictional conversations and their discussion. The
top-level keys are collection names. Each key inside a collection is a Firestore
document ID, and its object contains the document fields.

- A comment has a `conversationId` matching a post ID and a `parentId` of `null`.
- A reply uses the same `conversationId` and sets `parentId` to the top-level
  comment's document ID.
- Store `createdAt` as a Firestore Timestamp. The ISO strings in this fixture
  represent those values. App writes use a server timestamp.
- The fixture uses fictional `authorId` values. App writes use the signed-in
  user's Firebase UID.

To try the data through the app, create a post first, then add its comment and
reply. The app assigns document IDs and timestamps. The fixture is a reference
for local development and is not loaded by the app.
