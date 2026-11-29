"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { AccountMenu } from "./account-menu";
import { ChatAssistant } from "./chat-assistant/chat-assistant";
import { ConversationFeed } from "./conversations/conversation-feed";
import { categories, type Conversation } from "./data";
import { FutureIdeas } from "./future-ideas";
import { ServiceSidebar } from "./service-sidebar";

export function Dashboard({ signedIn }: { signedIn: boolean }) {
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [selectionVersion, setSelectionVersion] = useState(0);

  const handleSelectConversation = useCallback(
    (conversation: Conversation) => {
      setSelectedConversation(conversation);
      setSelectionVersion((version) => version + 1);
    },
    [],
  );

  return (
    <main className="min-h-screen bg-[#f7f8f6] font-sans text-slate-800">
      <header className="sticky top-0 z-30 border-b border-[#e7eae5] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.svg"
              alt=""
              width={40}
              height={40}
              className="size-10 shrink-0 rounded-xl shadow-sm shadow-emerald-900/20"
            />
            <div className="leading-tight">
              <div className="text-[17px] font-bold tracking-tight text-slate-900">
                Amanet
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-800">
                Insurance Service
              </div>
            </div>
          </div>
          <nav aria-label="Main navigation" className="mr-auto ml-6">
            <div className="group relative">
              <a
                href="#services"
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                Services
                <ChevronDown
                  size={14}
                  className="transition-transform group-hover:rotate-180 group-focus-within:rotate-180"
                />
              </a>
              <div className="invisible pointer-events-none fixed left-4 right-4 top-[68px] z-50 w-auto translate-y-1 pt-2 opacity-0 transition duration-150 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 sm:absolute sm:left-0 sm:right-auto sm:top-full sm:w-72">
                <ul className="overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10">
                  {categories.map((category) => {
                    const Icon = category.icon;
                    return (
                      <li key={category.id}>
                        <Link
                          href={`/services/${category.serviceSlug}`}
                          className="group/item flex items-start gap-3 rounded-lg p-2.5 transition hover:bg-emerald-50 focus-visible:bg-emerald-50 focus-visible:outline-none"
                        >
                          <span
                            className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${category.chip}`}
                          >
                            <Icon
                              size={15}
                              className={category.iconColor}
                              aria-hidden="true"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-800 group-hover/item:text-emerald-800">
                              {category.service}
                              <ArrowRight
                                size={13}
                                className="shrink-0 text-slate-400 transition group-hover/item:translate-x-0.5 group-hover/item:text-emerald-700"
                                aria-hidden="true"
                              />
                            </span>
                            <span className="mt-1 block text-[11px] leading-4 text-slate-500">
                              {category.description}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </nav>
          <AccountMenu />
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <section className="mb-7 flex flex-col justify-between gap-5 rounded-3xl border border-[#e2e9df] bg-gradient-to-br from-[#eef5ed] via-white to-[#f7f2e9] px-5 py-6 shadow-sm sm:flex-row sm:items-center sm:px-8 sm:py-7">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-800">
              <span className="size-1.5 rounded-full bg-emerald-600" />
              Thoughtful outreach starts here
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Conversation Opportunities
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Discover meaningful conversations and find a considerate way to
              show up when life changes.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/90 bg-white/80 px-3.5 py-2 text-xs font-medium text-slate-600 shadow-sm">
            <span className="size-2 rounded-full bg-amber-400" />
            Shared feed
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
          <ServiceSidebar />
          <ConversationFeed
            signedIn={signedIn}
            selectedConversationId={selectedConversation?.id ?? null}
            onSelectConversation={handleSelectConversation}
          />
        </div>
      </div>

      {signedIn && (
        <ChatAssistant
          conversation={selectedConversation}
          selectionVersion={selectionVersion}
        />
      )}
      <FutureIdeas />
      <footer className="border-t border-slate-200/80 bg-white/70 px-4 py-4 text-center text-[10px] text-slate-400">
        Amanet Insurance Service{" "}
        <span className="mx-1.5 text-slate-300">·</span>
        Clear guidance, more thoughtful conversations
      </footer>
    </main>
  );
}
