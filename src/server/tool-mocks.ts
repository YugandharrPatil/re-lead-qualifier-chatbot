import type { Property } from "@/db/schema";
import type { AvailableSlot } from "@/lib/cal";

export const MOCK_PROPERTIES: Property[] = [
  {
    id: "prop_1",
    title: "Modern Barton Hills Craftsman",
    address: "1804 Barton Hills Dr, Austin, TX 78704",
    neighborhood: "Barton Hills",
    price: 685000,
    formattedPrice: "$685,000",
    bedrooms: 3,
    bathrooms: 2.5,
    sqft: 2150,
    propertyType: "single_family",
    description:
      "Updated 3-bed craftsman near Zilker Park with an open kitchen and shaded backyard.",
    status: "active",
    createdAt: 1700000000000,
  },
  {
    id: "prop_2",
    title: "East Austin Contemporary",
    address: "2410 E 6th St, Austin, TX 78702",
    neighborhood: "East Austin",
    price: 540000,
    formattedPrice: "$540,000",
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1780,
    propertyType: "single_family",
    description:
      "Bright contemporary home steps from East Austin cafes and parks.",
    status: "active",
    createdAt: 1700000000000,
  },
  {
    id: "prop_3",
    title: "Downtown Sky Condo",
    address: "300 Bowie St #1402, Austin, TX 78703",
    neighborhood: "Downtown",
    price: 620000,
    formattedPrice: "$620,000",
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1320,
    propertyType: "condo",
    description:
      "High-rise condo with Lady Bird Lake views, concierge, and pool.",
    status: "active",
    createdAt: 1700000000000,
  },
];

export const MOCK_SLOTS: AvailableSlot[] = [
  {
    time: "2026-12-07T16:00:00.000Z",
    formatted: "Monday, Dec 7 at 10:00 AM",
  },
  {
    time: "2026-12-07T20:00:00.000Z",
    formatted: "Monday, Dec 7 at 2:00 PM",
  },
  {
    time: "2026-12-08T17:30:00.000Z",
    formatted: "Tuesday, Dec 8 at 11:30 AM",
  },
  {
    time: "2026-12-09T21:00:00.000Z",
    formatted: "Wednesday, Dec 9 at 3:00 PM",
  },
];
