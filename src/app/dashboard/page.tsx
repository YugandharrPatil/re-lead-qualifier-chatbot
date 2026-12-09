import { ArrowLeft, Calendar, Flame, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { LeadsDataTable } from "@/components/dashboard/leads-data-table";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardSummary } from "@/server/dashboard";

function formatSlotTime(slotDateTime: string): string {
  const parsed = new Date(slotDateTime);
  if (Number.isNaN(parsed.getTime())) {
    return slotDateTime;
  }
  return parsed.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

async function DashboardContent() {
  await connection();
  const { leads, showings, stats } = await getDashboardSummary();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-6 py-8">
        <div>
          <h1 className="font-bold text-2xl tracking-tight">
            Lead Qualification & Showings
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            Live overview of buyers qualified by Taylor and upcoming Cal.com
            property tours.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="font-medium text-muted-foreground text-xs">
                Total Leads
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="font-bold text-2xl">{stats.totalLeads}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="font-medium text-muted-foreground text-xs">
                Hot Leads
              </CardTitle>
              <Flame className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="font-bold text-2xl">{stats.hotLeads}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="font-medium text-muted-foreground text-xs">
                Warm Leads
              </CardTitle>
              <Sparkles className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="font-bold text-2xl">{stats.warmLeads}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="font-medium text-muted-foreground text-xs">
                Booked Showings
              </CardTitle>
              <Calendar className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="font-bold text-2xl">{stats.totalShowings}</div>
            </CardContent>
          </Card>
        </div>

        {/* Leads Data Table */}
        <section className="space-y-3">
          <h2 className="font-semibold text-lg tracking-tight">
            Qualified Buyers
          </h2>
          <LeadsDataTable data={leads} />
        </section>

        {/* Upcoming Showings */}
        <section className="space-y-3">
          <h2 className="font-semibold text-lg tracking-tight">
            Upcoming Showings
          </h2>
          {showings.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground text-sm">
                No showings booked yet.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {showings.map((showing) => (
                <Card key={showing.id}>
                  <CardContent className="flex items-start justify-between gap-4 pt-5">
                    <div className="space-y-1">
                      <p className="font-medium text-sm">
                        {showing.propertyAddress}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {showing.leadName}
                        {showing.leadEmail ? ` • ${showing.leadEmail}` : ""}
                      </p>
                      {showing.notes && (
                        <p className="text-muted-foreground text-xs">
                          {showing.notes}
                        </p>
                      )}
                    </div>
                    <Badge variant="outline" className="shrink-0 text-xs">
                      <Calendar className="mr-1.5 h-3 w-3 text-primary" />
                      {formatSlotTime(showing.slotDateTime)}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 transition-opacity hover:opacity-80"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground text-sm tracking-tight">
                PR
              </div>
              <span className="font-semibold text-base tracking-tight">
                Premier Realty
              </span>
            </Link>
            <Badge variant="secondary" className="text-xs">
              Agent Dashboard
            </Badge>
          </div>
          <Link
            href="/"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            Back to Site
          </Link>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-8 text-muted-foreground text-sm">
            Loading leads and showings...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
