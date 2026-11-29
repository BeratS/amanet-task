import { useChat, type ConnectConnectionAdapter } from "@tanstack/ai-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Conversation } from "../data";
import { connectChat, messageText, type ChatMode } from "./chat-connection";

export function useChatAssistant(conversation: Conversation | null, selectionVersion: number) {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<ChatMode>("demo");
  const [copyError, setCopyError] = useState("");
  const [copied, setCopied] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const startedSelection = useRef(0);
  const regenerate = useRef(false);
  const chatId = useId();

  const connection: ConnectConnectionAdapter = {
    async *connect(...args) {
      function takeRegenerationRequest() {
        const requested = regenerate.current;
        regenerate.current = false;
        return requested;
      }
      yield* connectChat(conversation, takeRegenerationRequest, setMode, ...args);
    },
  };

  const {
    messages,
    isLoading,
    error: chatError,
    sendMessage: sendChatMessage,
    reload,
    clear,
  } = useChat({ connection, threadId: `${chatId}-${selectionVersion}` });
  const error = copyError || chatError?.message;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, isLoading, assistantOpen]);

  useEffect(() => {
    if (!conversation || selectionVersion === 0 || startedSelection.current === selectionVersion) return;

    startedSelection.current = selectionVersion;
    setAssistantOpen(true);
    setInput("");
    setCopyError("");
    regenerate.current = false;
    void sendChatMessage("Draft a thoughtful public reply that responds to what the author shared.");
  }, [conversation, selectionVersion, sendChatMessage]);

  useEffect(() => {
    if (!assistantOpen) return;

    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setAssistantOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [assistantOpen]);

  function sendMessage(prompt?: string) {
    const content = (prompt ?? input).trim();
    if (!content || !conversation || isLoading) return;

    setInput("");
    setCopyError("");
    void sendChatMessage(content);
  }

  function regenerateResponse() {
    if (!conversation || isLoading) return;
    setCopyError("");
    regenerate.current = true;
    void reload();
  }

  async function copyLatestResponse() {
    const latestResponse = [...messages]
      .reverse()
      .find((message) => message.role === "assistant");
    if (!latestResponse) return;

    try {
      await navigator.clipboard.writeText(messageText(latestResponse));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError("Could not copy the response. Please select and copy it manually.");
    }
  }

  function clearChat() {
    clear();
    setCopyError("");
  }

  return {
    assistantOpen,
    setAssistantOpen,
    input,
    setInput,
    mode,
    copied,
    chatEndRef,
    messages,
    isLoading,
    error,
    canRetry: !copyError,
    sendMessage,
    regenerateResponse,
    copyLatestResponse,
    reload,
    clearChat,
  };
}
