import type { Conversation } from "../data";

export function makeDemoResponse(conversation: Conversation, prompt: string) {
  const lowerPrompt = prompt.toLowerCase();
  if (lowerPrompt.includes("private message")) {
    return "Start with a public reply acknowledging what they shared. If they invite a private conversation, ask whether they would like to continue there.";
  }
  let reply: string;

  if (lowerPrompt.includes("different wording")) {
    if (conversation.category === "bereavement") {
      return "I’m thinking of you and your family. It’s completely understandable to take this one step at a time. Please don’t feel you need to have all the answers right now.";
    }
    if (conversation.category === "baby") {
      return "What a lovely new chapter—congratulations! There’s plenty to figure out as you go. When the time feels right, some parents find it helpful to talk through ways to look after their family’s financial future.";
    }
    if (conversation.category === "home") {
      return "Huge congratulations on the new home! It sounds like an exciting next chapter. If it’s useful down the road, I’m happy to share a few ways people think about protecting their family alongside a mortgage.";
    }
    return "Congratulations on making the leap! Building something of your own takes real courage. When you have a moment, it can be worth thinking about the financial plans that support both you and your family.";
  }

  if (conversation.category === "bereavement") {
    reply =
      "I’m so sorry for your loss. It makes sense that the practical questions can feel like a lot, especially while you’re still grieving. There’s no need to figure everything out at once. When it feels right, a trusted financial professional can help you understand your family’s options—without any pressure to make decisions today.";
  } else if (conversation.category === "baby") {
    reply =
      "Congratulations on your new arrival! It’s amazing how quickly the practical questions start piling up. One thing some new parents find helpful is talking through how they’d want to protect their family financially if the unexpected happened. No rush at all—just one of those conversations to have when you’re ready.";
  } else if (conversation.category === "home") {
    reply =
      "Congratulations on your first home! There’s so much to learn, and it sounds like you’re already asking the right questions. Some homeowners like to explore how life insurance could help protect the people sharing their mortgage if life takes an unexpected turn. Happy to share a few things to consider if that’d be useful.";
  } else {
    reply =
      "Taking the leap into your own business is a huge milestone—congratulations! Alongside all the exciting launch details, some founders find it helpful to think about how their family would be supported if something unexpected happened. It’s a personal conversation, and there’s no one-size-fits-all answer.";
  }

  if (lowerPrompt.includes("shorter") || lowerPrompt.includes("brief")) {
    reply =
      conversation.category === "bereavement"
        ? "I’m so sorry for your loss. Take all the time you need—there’s no rush to figure everything out. When it feels right, a trusted professional can help you explore your family’s options, with no pressure."
        : "Congratulations on this big new chapter! When you’re ready, it may be worth exploring how life insurance could help protect your family financially. Happy to share a few things to consider—no pressure.";
  } else if (
    lowerPrompt.includes("without sounding") ||
    lowerPrompt.includes("salesy") ||
    lowerPrompt.includes("mention life insurance")
  ) {
    reply =
      conversation.category === "bereavement"
        ? "Given what they’ve shared, it’s best not to introduce a product or ask for a sales conversation here. Lead with compassion and let them know there’s no rush. If they later bring up their own family’s planning, you could gently ask permission before offering any information."
        : `Start by responding to what they actually shared, then make any mention of life insurance optional and permission-based. For example: “${reply.split(" Happy to")[0]} If it’s ever helpful, I’d be glad to share a few things to consider—no pressure at all.”`;
  } else if (lowerPrompt.includes("natural")) {
    reply =
      conversation.category === "bereavement"
        ? "I’m really sorry about your dad. Sorting through all of that while you’re grieving sounds like a lot. Please take it at your own pace—there’s no rush to have every answer."
        : reply.replace(
            "It’s amazing how quickly the practical questions start piling up. ",
            "",
          );
  }

  const analysis =
    conversation.category === "bereavement"
      ? "This is a sensitive moment. Lead with empathy, avoid any product mention or sales ask, and give them room to share only what they choose."
      : "They’re sharing a meaningful life change and inviting practical advice. Acknowledge the moment first; mention life insurance only as an optional consideration, and ask permission before offering more.";

  if (
    lowerPrompt.includes("shorter") ||
    lowerPrompt.includes("natural") ||
    lowerPrompt.includes("salesy") ||
    lowerPrompt.includes("mention life insurance") ||
    lowerPrompt.includes("public reply")
  ) {
    return reply;
  }

  return `A little context: ${analysis}\n\nSuggested reply:\n“${reply}”`;
}
