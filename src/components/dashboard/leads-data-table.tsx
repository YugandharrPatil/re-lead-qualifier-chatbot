"use client";

import {
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { Loader2, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DashboardLead } from "@/server/dashboard";
import { createLeadColumns } from "./leads-columns";

type TranscriptMessage = {
  id: string;
  role: string;
  content: string;
  createdAt: number;
};

const SCORE_FILTERS = ["ALL", "HOT", "WARM", "COLD", "PENDING"] as const;

export function LeadsDataTable({ data }: { data: DashboardLead[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [scoreFilter, setScoreFilter] =
    useState<(typeof SCORE_FILTERS)[number]>("ALL");

  const [selectedLead, setSelectedLead] = useState<DashboardLead | null>(null);
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [loadingTranscript, setLoadingTranscript] = useState(false);

  const filteredByScore = useMemo(() => {
    if (scoreFilter === "ALL") return data;
    return data.filter((lead) => (lead.score ?? "PENDING") === scoreFilter);
  }, [data, scoreFilter]);

  const handleInspectLead = async (lead: DashboardLead) => {
    setSelectedLead(lead);
    setMessages([]);
    setLoadingTranscript(true);
    try {
      const res = await fetch(`/api/dashboard/leads/${lead.id}/messages`);
      if (res.ok) {
        const json = (await res.json()) as { messages: TranscriptMessage[] };
        setMessages(json.messages ?? []);
      }
    } finally {
      setLoadingTranscript(false);
    }
  };

  const columns = useMemo(
    () => createLeadColumns(handleInspectLead),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const table = useReactTable({
    data: filteredByScore,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, filterValue) => {
      const query = String(filterValue).toLowerCase();
      const lead = row.original;
      return [lead.name, lead.email, lead.desiredArea, lead.budget, lead.notes]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(query));
    },
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: 8,
      },
    },
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search buyer, email, or area..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {SCORE_FILTERS.map((score) => (
            <Button
              key={score}
              type="button"
              size="sm"
              variant={scoreFilter === score ? "default" : "outline"}
              className="h-8 text-xs"
              onClick={() => setScoreFilter(score)}
            >
              {score}
            </Button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground text-sm"
                >
                  No leads match your current filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-muted-foreground text-xs">
        <span>
          Showing {table.getRowModel().rows.length} of {filteredByScore.length}{" "}
          leads
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Transcript Dialog */}
      <Dialog
        open={Boolean(selectedLead)}
        onOpenChange={(open) => {
          if (!open) setSelectedLead(null);
        }}
      >
        <DialogContent className="max-h-[80vh] max-w-xl overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span>{selectedLead?.name}</span>
              <Badge variant="outline">
                {selectedLead?.score ?? "PENDING"}
              </Badge>
            </DialogTitle>
            <DialogDescription>
              {[
                selectedLead?.desiredArea,
                selectedLead?.budget,
                selectedLead?.timeline,
              ]
                .filter(Boolean)
                .join(" • ") || "Lead qualification transcript"}
            </DialogDescription>
          </DialogHeader>

          {selectedLead?.notes && (
            <div className="rounded-lg border bg-muted/40 p-3 text-muted-foreground text-xs">
              <span className="font-medium text-foreground">Notes: </span>
              {selectedLead.notes}
            </div>
          )}

          <div className="max-h-[45vh] space-y-3 overflow-y-auto pr-1">
            {loadingTranscript ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground text-sm">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading transcript...
              </div>
            ) : messages.length === 0 ? (
              <p className="py-6 text-center text-muted-foreground text-sm">
                No saved messages for this lead yet.
              </p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[82%] rounded-xl px-3.5 py-2 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
