export interface PropertyListing {
  id: string;
  title: string;
  address: string;
  neighborhood: string;
  price: number;
  formattedPrice: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  propertyType: "single_family" | "condo" | "townhouse";
  description: string;
  status: "active" | "pending";
}

export const FEATURED_PROPERTIES: PropertyListing[] = [
  {
    id: "prop-1",
    title: "Modern Craftsman in Barton Hills",
    address: "2418 Barton Hills Dr, Austin, TX 78704",
    neighborhood: "South Austin / Barton Hills",
    price: 685000,
    formattedPrice: "$685,000",
    bedrooms: 3,
    bathrooms: 2,
    sqft: 2150,
    propertyType: "single_family",
    description:
      "Stunning updated craftsman with open floor plan, chef's kitchen, private fenced backyard, and mature oak trees.",
    status: "active",
  },
  {
    id: "prop-2",
    title: "Luxury High-Rise Condo Downtown",
    address: "360 Nueces St #1804, Austin, TX 78701",
    neighborhood: "Downtown Austin",
    price: 520000,
    formattedPrice: "$520,000",
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1280,
    propertyType: "condo",
    description:
      "Panoramic skyline views from private balcony, 24/7 concierge, resort pool, and dedicated garage parking.",
    status: "active",
  },
  {
    id: "prop-3",
    title: "Spacious Family Retreat with Pool",
    address: "10902 Spicewood Club Dr, Austin, TX 78750",
    neighborhood: "Northwest Austin / Spicewood",
    price: 845000,
    formattedPrice: "$845,000",
    bedrooms: 4,
    bathrooms: 3.5,
    sqft: 3400,
    propertyType: "single_family",
    description:
      "Top-rated school district, newly resurfaced swimming pool, expansive covered patio, 3-car garage, and formal dining.",
    status: "active",
  },
  {
    id: "prop-4",
    title: "Contemporary Eastside Townhome",
    address: "1408 E 12th St #B, Austin, TX 78702",
    neighborhood: "East Austin",
    price: 495000,
    formattedPrice: "$495,000",
    bedrooms: 2,
    bathrooms: 2.5,
    sqft: 1450,
    propertyType: "townhouse",
    description:
      "Walk to local cafes and restaurants. Features rooftop deck, quartz countertops, high ceilings, and energy-efficient design.",
    status: "active",
  },
  {
    id: "prop-5",
    title: "Hill Country Panoramic Estate",
    address: "3201 Spanish Oaks Club Blvd, Austin, TX 78738",
    neighborhood: "West Austin / Spanish Oaks",
    price: 1250000,
    formattedPrice: "$1,250,000",
    bedrooms: 5,
    bathrooms: 5,
    sqft: 4600,
    propertyType: "single_family",
    description:
      "Gated community luxury estate with infinity pool, panoramic hill country views, wine cellar, and outdoor summer kitchen.",
    status: "active",
  },
];
