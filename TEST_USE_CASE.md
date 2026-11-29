# Test use case

## Find a conversation and draft a reply

**Prerequisites.** Open the Amanet dashboard with Firebase configured. Use a
signed-in account that can create posts. Live AI drafts require a configured
Claude API key. Signed-out feed testing requires the published public-read
Firestore rules.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Sign in and create a post in **Buying a house** with the text “We just bought our first home and want to understand life cover. #Mortgage”. | The post appears in the shared feed with its author and posting time. |
| 2 | In **Find conversations**, enter `#Mortgage "life cover"`. | The post appears with its original text and badges for both matched topics. |
| 3 | Search for an unrelated keyword such as `astronomy`, then restore the previous search. | The unrelated keyword shows the empty-results state. Restoring the previous search brings back the post. |
| 4 | Click **Draft a reply** on the matching post. | The chat opens with the selected post and drafts a public reply that addresses what the author shared. |
| 5 | Click **Draft private message**. | The assistant drafts a private message when the post gives a reason for private contact or explains why a public reply fits better. The draft stays in the chat for review. |
| 6 | Add a test comment while signed in, then open the dashboard in a private browser window. | With public reads enabled, the post and comment are visible while signed out. |
| 7 | On the signed-out dashboard, try **Create post**, **Sign in to comment**, and **Sign in to reply**. Return to the dashboard between actions. | Each action takes you to `/login`. The feed accepts posts, comments, and replies only from signed-in users. |

This workflow searches posts in the shared Firestore feed.
