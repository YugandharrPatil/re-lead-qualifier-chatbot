"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DashboardLead } from "@/server/dashboard";

function getScoreBadgeVariant(
  score: string | null,
): "default" | "secondary" | "destructive" | "outline" {
  switch (score) {
    case "HOT":
      return "destructive";
    case "WARM":
      return "default";
    case "COLD":
      return "secondary";
    default:
      return "outline";
  }
}

function formatFinancing(status: string | null): string {
  switch (status) {
    case "pre_approved":
      return "Pre-approved";
    case "cash":
      return "Cash";
    case "need_lender":
      return "Needs Lender";
    default:
      return "—";
  }
}

export function createLeadColumns(
  onInspectLead: (lead: DashboardLead) => void,
): ColumnDef<DashboardLead>[] {
  return [
    {
      accessorKey: "name",
      header: "Buyer",
      cell: ({ row }) => {
        const lead = row.original;
        return (
          <div className="space-y-0.5">
            <div className="font-medium text-foreground">{lead.name}</div>
            <div className="text-muted-foreground text-xs">
              {lead.email || lead.phone || lead.source || "website"}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "score",
      header: ({ column }) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Score
          <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => {
        const score = row.original.score ?? "PENDING";
        return (
          <Badge variant={getScoreBadgeVariant(score)} className="text-xs">
            {score}
          </Badge>
        );
      },
    },
    {
      accessorKey: "budget",
      header: "Budget",
      cell: ({ row }) => (
        <span className="text-sm">{row.original.budget || "—"}</span>
      ),
    },
    {
      accessorKey: "financingStatus",
      header: "Financing",
      cell: ({ row }) => (
        <span className="text-sm">
          {formatFinancing(row.original.financingStatus)}
        </span>
      ),
    },
    {
      accessorKey: "timeline",
      header: "Timeline",
      cell: ({ row }) => (
        <span className="text-sm">{row.original.timeline || "—"}</span>
      ),
    },
    {
      accessorKey: "desiredArea",
      header: "Target Area",
      cell: ({ row }) => (
        <span className="text-sm">{row.original.desiredArea || "—"}</span>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: ({ column }) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Updated
          <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => {
        const date = new Date(row.original.updatedAt);
        return (
          <span className="text-muted-foreground text-xs">
            {date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </span>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs"
          onClick={() => onInspectLead(row.original)}
        >
          <MessageSquare className="mr-1.5 h-3.5 w-3.5" />
          Transcript
        </Button>
      ),
    },
  ];
}
