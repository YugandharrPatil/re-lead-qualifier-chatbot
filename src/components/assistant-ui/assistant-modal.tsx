"use client";

import {
  AssistantModalPrimitive,
  ComposerPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  useAui,
} from "@assistant-ui/react";
import { Bot, MessageSquare, RotateCcw, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentToolUIs } from "./tool-uis";

function ClearChatButton() {
  const aui = useAui();

  const handleClear = () => {
    try {
      aui.thread.reset();
    } catch (err) {
      console.warn("Could not reset thread:", err);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground"
      onClick={handleClear}
      title="Clear conversation"
      aria-label="Clear conversation"
    >
      <RotateCcw className="h-4 w-4" />
    </Button>
  );
}

export function AssistantModal() {
  return (
    <AssistantModalPrimitive.Root>
      <AssistantModalPrimitive.Anchor className="fixed right-6 bottom-6 z-50">
        <AssistantModalPrimitive.Trigger asChild>
          <Button
            size="icon"
            className="h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-2xl transition-all duration-200 hover:scale-105"
            aria-label="Open Real Estate Chat Assistant"
          >
            <MessageSquare className="h-6 w-6" />
          </Button>
        </AssistantModalPrimitive.Trigger>
      </AssistantModalPrimitive.Anchor>

      <AssistantModalPrimitive.Content
        sideOffset={16}
        className="fade-in-0 zoom-in-95 fixed right-6 bottom-24 z-50 flex h-[600px] w-[92vw] max-w-[440px] animate-in flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-2xl duration-200"
      >
        <AgentToolUIs />
        {/* Header */}
        <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm leading-none">
                Taylor • Premier Realty
              </h3>
              <p className="mt-1 text-muted-foreground text-xs">
                Instant Speed-to-Lead Assistant
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <ClearChatButton />
            <AssistantModalPrimitive.Trigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </Button>
            </AssistantModalPrimitive.Trigger>
          </div>
        </div>

        {/* Chat Thread */}
        <ThreadPrimitive.Root className="flex flex-1 flex-col overflow-hidden">
          <ThreadPrimitive.Viewport className="flex-1 space-y-4 overflow-y-auto p-4">
            <ThreadPrimitive.Empty>
              <div className="flex h-full flex-col items-center justify-center px-4 py-8 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Bot className="h-6 w-6" />
                </div>
                <h4 className="font-medium text-foreground text-sm">
                  Hi there! 👋
                </h4>
                <p className="mt-1 max-w-[260px] text-muted-foreground text-xs">
                  Interested in buying, selling, or booking a private property
                  tour? Ask away!
                </p>
                <div className="mt-4 flex w-full max-w-[280px] flex-col gap-2">
                  <ThreadPrimitive.Suggestion
                    prompt="I'm looking for a 3-bedroom home under $650k in Austin"
                    method="replace"
                    autoSend
                    asChild
                  >
                    <button
                      type="button"
                      className="rounded-lg border bg-background px-3 py-2 text-left text-muted-foreground text-xs transition-colors hover:bg-muted hover:text-foreground"
                    >
                      🏡 3-bed home under $650k
                    </button>
                  </ThreadPrimitive.Suggestion>
                  <ThreadPrimitive.Suggestion
                    prompt="I am pre-approved and want to book a showing this weekend"
                    method="replace"
                    autoSend
                    asChild
                  >
                    <button
                      type="button"
                      className="rounded-lg border bg-background px-3 py-2 text-left text-muted-foreground text-xs transition-colors hover:bg-muted hover:text-foreground"
                    >
                      📅 Pre-approved, book a showing
                    </button>
                  </ThreadPrimitive.Suggestion>
                </div>
              </div>
            </ThreadPrimitive.Empty>

            <ThreadPrimitive.Messages
              components={{
                UserMessage: () => (
                  <MessagePrimitive.Root className="flex justify-end gap-2">
                    <div className="max-w-[80%] rounded-2xl bg-primary px-3.5 py-2 text-primary-foreground text-xs">
                      <MessagePrimitive.Content />
                    </div>
                  </MessagePrimitive.Root>
                ),
                AssistantMessage: () => (
                  <MessagePrimitive.Root className="flex justify-start gap-2">
                    <div className="flex h-7 w-7 shrink-0 select-none items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="max-w-[88%] space-y-1 rounded-2xl bg-muted px-3.5 py-2 text-foreground text-xs">
                      <MessagePrimitive.Content />
                    </div>
                  </MessagePrimitive.Root>
                ),
              }}
            />
          </ThreadPrimitive.Viewport>

          {/* Composer Input */}
          <div className="border-t bg-background p-3">
            <ComposerPrimitive.Root className="flex items-center gap-2 rounded-xl border bg-muted/30 px-3 py-1.5 focus-within:ring-1 focus-within:ring-ring">
              <ComposerPrimitive.Input
                placeholder="Type your message..."
                className="max-h-24 flex-1 resize-none bg-transparent py-1 text-xs outline-none placeholder:text-muted-foreground"
                rows={1}
              />
              <ComposerPrimitive.Send asChild>
                <Button size="icon" className="h-7 w-7 shrink-0 rounded-lg">
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </ComposerPrimitive.Send>
            </ComposerPrimitive.Root>
          </div>
        </ThreadPrimitive.Root>
      </AssistantModalPrimitive.Content>
    </AssistantModalPrimitive.Root>
  );
}
