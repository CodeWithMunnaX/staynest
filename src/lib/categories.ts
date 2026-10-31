import {
  Building2,
  Castle,
  Flag,
  Flame,
  Grape,
  Hotel,
  House,
  Landmark,
  Mountain,
  MountainSnow,
  Sailboat,
  Ship,
  Snowflake,
  Sparkles,
  Sun,
  Tent,
  TentTree,
  Tractor,
  TreeDeciduous,
  TreePalm,
  TreePine,
  Warehouse,
  Waves,
  WavesLadder,
  Wheat,
  type LucideIcon,
} from "lucide-react";

export const CATEGORIES: { label: string; icon: LucideIcon }[] = [
  { label: "Trending", icon: Flame },
  { label: "Domes", icon: Tent },
  { label: "Cabins", icon: TreePine },
  { label: "Beachfront", icon: Waves },
  { label: "Amazing views", icon: Mountain },
  { label: "OMG!", icon: Sparkles },
  { label: "Lakefront", icon: Sailboat },
  { label: "Tiny homes", icon: House },
  { label: "Islands", icon: TreePalm },
  { label: "Castles", icon: Castle },
  { label: "Amazing pools", icon: WavesLadder },
  { label: "Treehouses", icon: TreeDeciduous },
  { label: "Camping", icon: TentTree },
  { label: "Countryside", icon: Wheat },
  { label: "Skiing", icon: MountainSnow },
  { label: "Arctic", icon: Snowflake },
  { label: "Desert", icon: Sun },
  { label: "Mansions", icon: Landmark },
  { label: "Boats", icon: Ship },
  { label: "Farms", icon: Tractor },
  { label: "Vineyards", icon: Grape },
  { label: "Golfing", icon: Flag },
];

// Figma › Tiles › Property Type (house / apartment / guesthouse / hotel)
export const PROPERTY_TYPES: { label: string; icon: LucideIcon }[] = [
  { label: "House", icon: House },
  { label: "Apartment", icon: Building2 },
  { label: "Guesthouse", icon: Warehouse },
  { label: "Hotel", icon: Hotel },
];

export const PLACE_TYPES = [
  { label: "Entire home", description: "Guests have the whole place to themselves." },
  { label: "Private room", description: "Guests have their own room in a home, plus access to shared spaces." },
  { label: "Shared room", description: "Guests sleep in a room or common area that may be shared." },
];

export const AMENITIES = [
  "Wifi", "Kitchen", "Free parking", "Pool", "Hot tub", "Air conditioning", "Washer",
  "Dedicated workspace", "TV", "Fireplace", "Lake access", "Beach access", "BBQ grill", "Smoke alarm",
];
