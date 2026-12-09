import {
  Calendar,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { AssistantModal } from "@/components/assistant-ui/assistant-modal";
import { ChatRuntimeProvider } from "@/components/chat-runtime-provider";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <ChatRuntimeProvider>
      <div className="flex min-h-screen flex-col selection:bg-primary/20">
        {/* Navigation */}
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground text-sm tracking-tight">
                PR
              </div>
              <span className="font-semibold text-base tracking-tight">
                Premier Realty
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Badge
                variant="outline"
                className="gap-1.5 px-3 py-1 font-normal text-xs"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                AI Agent Active
              </Badge>
              <Link
                href="/dashboard"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <LayoutDashboard className="mr-1.5 h-3.5 w-3.5" />
                Dashboard
              </Link>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center lg:py-28">
          <div className="mx-auto max-w-3xl space-y-6">
            <Badge
              variant="secondary"
              className="gap-1.5 border px-3 py-1 text-muted-foreground text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Instant Speed-to-Lead Qualification
            </Badge>

            <h1 className="font-bold text-4xl text-foreground leading-[1.15] tracking-tight sm:text-6xl">
              Talk only to buyers who are ready,{" "}
              <span className="text-primary underline decoration-primary/30 underline-offset-8">
                never be second to reply.
              </span>
            </h1>

            <p className="mx-auto max-w-2xl text-base text-muted-foreground leading-relaxed sm:text-lg">
              When a buyer inquires on your listing, our AI engages within
              seconds, qualifies their budget, financing, and timeline, and
              seamlessly books showings directly to your calendar.
            </p>

            {/* Value Pillars */}
            <div className="mx-auto grid max-w-2xl grid-cols-1 gap-4 pt-10 text-left sm:grid-cols-3">
              <div className="rounded-xl border bg-card p-4 text-card-foreground">
                <Clock className="mb-2 h-5 w-5 text-primary" />
                <h3 className="font-semibold text-sm">Under 60s Response</h3>
                <p className="mt-1 text-muted-foreground text-xs">
                  Never lose high-intent buyer leads while showing homes.
                </p>
              </div>

              <div className="rounded-xl border bg-card p-4 text-card-foreground">
                <CheckCircle2 className="mb-2 h-5 w-5 text-emerald-500" />
                <h3 className="font-semibold text-sm">Deep Qualification</h3>
                <p className="mt-1 text-muted-foreground text-xs">
                  Pre-approvals, cash verified, budget & timelines filtered.
                </p>
              </div>

              <div className="rounded-xl border bg-card p-4 text-card-foreground">
                <Calendar className="mb-2 h-5 w-5 text-blue-500" />
                <h3 className="font-semibold text-sm">Automated Bookings</h3>
                <p className="mt-1 text-muted-foreground text-xs">
                  Direct property tours confirmed into your schedule.
                </p>
              </div>
            </div>

            {/* Floating Hint */}
            <div className="flex items-center justify-center gap-2 pt-8 text-muted-foreground text-xs">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>
                Click the chat bubble in the bottom right corner to test the
                agent live
              </span>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t py-6 text-center text-muted-foreground text-xs">
          Premier Realty Group • Speed-to-Lead AI Qualification
        </footer>

        {/* Assistant Modal Floating Chatbot */}
        <AssistantModal />
      </div>
    </ChatRuntimeProvider>
  );
}
