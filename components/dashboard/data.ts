import {
  Baby,
  Heart,
  House,
  Sprout,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type CategoryId = "baby" | "home" | "bereavement" | "business";

export type ConversationComment = {
  id: string;
  author: string;
  text: string;
};

export type Conversation = {
  id: string;
  author: string;
  postedAt: string;
  category: CategoryId;
  text: string;
  sourceUrl: string | null;
  initials: string;
  avatar: string;
  isLocalDemo?: boolean;
  comments?: ConversationComment[];
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type Category = {
  id: CategoryId;
  label: string;
  serviceSlug: string;
  icon: LucideIcon;
  service: string;
  description: string;
  chip: string;
  iconColor: string;
};

export const categories: Category[] = [
  {
    id: "baby",
    label: "New baby",
    serviceSlug: "new-parents",
    icon: Baby,
    service: "Growing families",
    description:
      "Explore life cover options as your family grows and new responsibilities take shape.",
    chip: "bg-violet-50 text-violet-700 ring-violet-200",
    iconColor: "text-violet-600",
  },
  {
    id: "home",
    label: "Buying a house",
    serviceSlug: "mortgage-protection",
    icon: House,
    service: "Home & mortgage",
    description:
      "Consider how life insurance could help loved ones manage mortgage obligations.",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    iconColor: "text-emerald-700",
  },
  {
    id: "bereavement",
    label: "Losing a parent",
    serviceSlug: "family-planning",
    icon: Heart,
    service: "Family planning",
    description:
      "Sensitive, no-rush conversations about life cover and planning for your own family.",
    chip: "bg-rose-50 text-rose-700 ring-rose-200",
    iconColor: "text-rose-600",
  },
  {
    id: "business",
    label: "Starting a business",
    serviceSlug: "business-protection",
    icon: Sprout,
    service: "Business owners",
    description:
      "Talk through family financial protection alongside the commitments of a new business.",
    chip: "bg-sky-50 text-sky-700 ring-sky-200",
    iconColor: "text-sky-700",
  },
];

export const sampleConversations: Conversation[] = [
  {
    id: "7f3b2a1c-4d5e-4f60-8a11-223344556601",
    author: "Maya R.",
    postedAt: "18 min ago",
    category: "baby",
    text: "Our little girl arrived last week and I cannot stop thinking about how much has changed overnight. Parents, what was the one practical thing you wish you had figured out sooner?",
    sourceUrl: "https://example.com/sample-conversations/baby-01",
    comments: [
      {
        id: "baby-01-1",
        author: "Nina Patel",
        text: "A shared list of small tasks helped us say yes when friends asked what they could do.",
      },
      {
        id: "baby-01-2",
        author: "Owen Brooks",
        text: "We kept a note with feeding and appointment questions so we could find them even after a sleepless night.",
      },
    ],
    initials: "MR",
    avatar: "bg-rose-100 text-rose-700",
  },
  {
    id: "7f3b2a1c-4d5e-4f60-9b22-223344556602",
    author: "Jordan Lee",
    postedAt: "42 min ago",
    category: "home",
    text: "We just got the keys to our first place! The mortgage paperwork was a lot, but we're finally here. Now making a very long list of all the things nobody tells you about homeownership.",
    sourceUrl: "https://example.com/sample-conversations/home-01",
    comments: [
      {
        id: "home-01-1",
        author: "Riley Chen",
        text: "I wish we had labelled the breaker panel and found the water shutoff on day one.",
      },
    ],
    initials: "JL",
    avatar: "bg-blue-100 text-blue-700",
  },
  {
    id: "7f3b2a1c-4d5e-4f60-a333-223344556603",
    author: "Priya S.",
    postedAt: "1 hr ago",
    category: "business",
    text: "After years of planning, I handed in my notice and registered my little design studio today. Equal parts terrified and thrilled. Fellow founders, what was the first thing you put in place to feel a bit more secure?",
    sourceUrl: "https://example.com/sample-conversations/business-01",
    comments: [
      {
        id: "business-01-1",
        author: "Morgan Ellis",
        text: "Opening a separate account for studio expenses made the first few months easier to track.",
      },
    ],
    initials: "PS",
    avatar: "bg-fuchsia-100 text-fuchsia-700",
  },
  {
    id: "7f3b2a1c-4d5e-4f60-b444-223344556604",
    author: "Alex Morgan",
    postedAt: "2 hrs ago",
    category: "bereavement",
    text: "We lost Dad a few months ago. Going through his papers has made me realize how little I know about the practical side of looking after family. Taking things one day at a time.",
    sourceUrl: "https://example.com/sample-conversations/bereavement-01",
    comments: [
      {
        id: "bereavement-01-1",
        author: "Erin Walsh",
        text: "I'm sorry about your dad. It helped me to make a short list and tackle one thing at a time.",
      },
    ],
    initials: "AM",
    avatar: "bg-stone-200 text-stone-700",
  },
  {
    id: "e74b1d85-cfa3-4f06-8901-2db1a0735a05",
    author: "Chris W.",
    postedAt: "3 hrs ago",
    category: "baby",
    text: "Baby number two is on the way, and we're trying to get a little more organized this time around. If you've grown your family, what conversations helped you feel prepared?",
    sourceUrl: "https://example.com/sample-conversations/baby-02",
    comments: [
      {
        id: "baby-02-1",
        author: "Nina Patel",
        text: "Talking through who could help with school pickup made the first few weeks easier for us.",
      },
    ],
    initials: "CW",
    avatar: "bg-amber-100 text-amber-800",
  },
  {
    id: "558f9c20-9815-4db4-bf63-5021d04c6a06",
    author: "Sam Rivera",
    postedAt: "5 hrs ago",
    category: "home",
    text: "Offer accepted! It's a fixer-upper and we'll be learning as we go. We've got the budget for the mortgage sorted, but I know there's more to think about when you buy your first home.",
    sourceUrl: "https://example.com/sample-conversations/home-02",
    comments: [
      {
        id: "home-02-1",
        author: "Riley Chen",
        text: "Our repair list got much more manageable once we separated urgent jobs from cosmetic projects.",
      },
    ],
    initials: "SR",
    avatar: "bg-orange-100 text-orange-800",
  },
  {
    id: "d2a9404e-a317-4c7e-91f8-6530a20bca07",
    author: "Devon Park",
    postedAt: "Yesterday",
    category: "business",
    text: "My co-founder and I are turning our side project into a real company. We've been so focused on launch that we haven't really talked about how to protect our families if life takes an unexpected turn.",
    sourceUrl: "https://example.com/sample-conversations/business-02",
    comments: [
      {
        id: "business-02-1",
        author: "Morgan Ellis",
        text: "We set aside an afternoon to write down who would handle each responsibility if either of us needed time away.",
      },
    ],
    initials: "DP",
    avatar: "bg-teal-100 text-teal-800",
  },
  {
    id: "389cbe63-771a-493a-a9c2-04f3e8b5d008",
    author: "Taylor N.",
    postedAt: "Yesterday",
    category: "bereavement",
    text: "Since my mum passed, I've been helping my siblings sort through family finances. It's a lot to take in, and I want to make sure we're having the right conversations for our own families, when we're ready.",
    sourceUrl: "https://example.com/sample-conversations/bereavement-02",
    comments: [
      {
        id: "bereavement-02-1",
        author: "Erin Walsh",
        text: "My siblings and I started by sharing which tasks each of us felt ready to take on.",
      },
    ],
    initials: "TN",
    avatar: "bg-indigo-100 text-indigo-700",
  },
];

export const suggestedPrompts: Record<CategoryId, readonly [string, string, string]> = {
  baby: [
    "How can life cover support new parents?",
    "Does workplace cover count?",
    "How do parents choose an amount of cover?",
  ],
  home: [
    "How could life cover help with a mortgage?",
    "Who receives the payout?",
    "Should cover match the mortgage term?",
  ],
  bereavement: [
    "How can I offer support after a loss?",
    "When is it appropriate to discuss cover?",
    "What can families review when they feel ready?",
  ],
  business: [
    "How could life cover support a founder’s family?",
    "What existing cover should founders review?",
    "When should founders seek specialist advice?",
  ],
};

export const categoryTones: Record<CategoryId, string> = {
  baby: "bg-violet-50 text-violet-700 ring-violet-200",
  home: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  bereavement: "bg-rose-50 text-rose-700 ring-rose-200",
  business: "bg-sky-50 text-sky-700 ring-sky-200",
};

export function getCategory(id: CategoryId) {
  return categories.find((category) => category.id === id)!;
}
