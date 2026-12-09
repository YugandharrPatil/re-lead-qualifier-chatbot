"use client";

import { makeAssistantToolUI, useAui } from "@assistant-ui/react";
import { Calendar, CheckCircle2, Clock, Home, Loader2, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type PropertyItem = {
  id: string;
  title: string;
  address: string;
  neighborhood: string;
  price: string;
  beds: number;
  baths: number;
  sqft: number;
  type: string;
  description: string;
};

type GetPropertiesResult = {
  totalReturned: number;
  properties: PropertyItem[];
};

type ShowingSlot = {
  isoTime: string;
  display: string;
};

type GetSlotsResult = {
  propertyAddress: string;
  availableSlots: ShowingSlot[];
  note?: string;
};

type BookShowingResult = {
  success: boolean;
  showingId: string;
  calBookingId?: string | number;
  confirmation: string;
};

function useSendChatMessage() {
  const aui = useAui();
  return (text: string) => {
    aui.thread().append({
      role: "user",
      content: [{ type: "text", text }],
    });
  };
}

export const PropertiesToolUI = makeAssistantToolUI<
  Record<string, unknown>,
  GetPropertiesResult
>({
  toolName: "getAvailableProperties",
  render: ({ result, status }) => {
    const sendMessage = useSendChatMessage();

    if (status.type === "running" || !result) {
      return (
        <div className="my-2 flex items-center gap-2 rounded-xl border bg-background/80 px-3 py-2.5 text-muted-foreground text-xs">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
          <span>Searching Austin listings...</span>
        </div>
      );
    }

    if (!result.properties?.length) {
      return null;
    }

    return (
      <div className="my-2 space-y-2">
        {result.properties.map((property) => (
          <Card
            key={property.id}
            className="gap-2 overflow-hidden border bg-background py-3 shadow-xs"
          >
            <CardHeader className="px-3 py-0">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="flex items-center gap-1.5 font-semibold text-xs leading-snug">
                  <Home className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span>{property.title}</span>
                </CardTitle>
                <Badge variant="secondary" className="shrink-0 text-[10px]">
                  {property.neighborhood}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 px-3 py-0">
              <div className="flex items-baseline justify-between">
                <span className="font-bold text-primary text-sm">
                  {property.price}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {property.beds} bd • {property.baths} ba •{" "}
                  {property.sqft.toLocaleString()} sqft
                </span>
              </div>
              <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{property.address}</span>
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 w-full text-xs"
                onClick={() =>
                  sendMessage(
                    `I'd like to schedule a tour for ${property.title} at ${property.address}.`,
                  )
                }
              >
                <Calendar className="mr-1.5 h-3 w-3" />
                Schedule Tour
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  },
});

export const ShowingSlotsToolUI = makeAssistantToolUI<
  Record<string, unknown>,
  GetSlotsResult
>({
  toolName: "getAvailableShowingSlots",
  render: ({ result, status }) => {
    const sendMessage = useSendChatMessage();

    if (status.type === "running" || !result) {
      return (
        <div className="my-2 flex items-center gap-2 rounded-xl border bg-background/80 px-3 py-2.5 text-muted-foreground text-xs">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
          <span>Checking live calendar slots...</span>
        </div>
      );
    }

    if (!result.availableSlots?.length) {
      return null;
    }

    return (
      <Card className="my-2 gap-2 border bg-background py-3 shadow-xs">
        <CardHeader className="px-3 py-0">
          <CardTitle className="flex items-center gap-1.5 font-semibold text-xs">
            <Clock className="h-3.5 w-3.5 text-primary" />
            <span>Available Tour Times</span>
          </CardTitle>
          <p className="truncate text-[11px] text-muted-foreground">
            {result.propertyAddress}
          </p>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-1.5 px-3 py-0">
          {result.availableSlots.slice(0, 4).map((slot) => (
            <Button
              key={slot.isoTime}
              type="button"
              size="sm"
              variant="outline"
              className="h-7 justify-start text-left font-normal text-xs"
              onClick={() =>
                sendMessage(`Let's book the ${slot.display} slot.`)
              }
            >
              <Calendar className="mr-2 h-3 w-3 shrink-0 text-primary" />
              <span className="truncate">{slot.display}</span>
            </Button>
          ))}
        </CardContent>
      </Card>
    );
  },
});

export const BookShowingToolUI = makeAssistantToolUI<
  { propertyAddress?: string; slotDateTime?: string },
  BookShowingResult
>({
  toolName: "bookShowing",
  render: ({ args, result, status }) => {
    if (status.type === "running" || !result) {
      return (
        <div className="my-2 flex items-center gap-2 rounded-xl border bg-background/80 px-3 py-2.5 text-muted-foreground text-xs">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
          <span>Confirming your showing...</span>
        </div>
      );
    }

    if (!result.success) {
      return null;
    }

    return (
      <Card className="my-2 gap-1.5 border-emerald-500/30 bg-emerald-500/5 py-3 shadow-xs">
        <CardHeader className="px-3 py-0">
          <CardTitle className="flex items-center gap-1.5 font-semibold text-emerald-500 text-xs">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Showing Confirmed</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 px-3 py-0 text-xs">
          {args.propertyAddress && (
            <p className="font-medium text-foreground">{args.propertyAddress}</p>
          )}
          <p className="text-[11px] text-muted-foreground">
            {result.confirmation}
          </p>
        </CardContent>
      </Card>
    );
  },
});

export function AgentToolUIs() {
  return (
    <>
      <PropertiesToolUI />
      <ShowingSlotsToolUI />
      <BookShowingToolUI />
    </>
  );
}
