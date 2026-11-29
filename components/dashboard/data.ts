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
  isOwn: boolean;
  text: string;
  createdAt?: string;
};

export type Conversation = {
  id: string;
  author: string;
  createdAt?: string;
  postedAt?: string;
  category: CategoryId;
  text: string;
  initials: string;
  avatar: string;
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
