import {
  Utensils,
  Bus,
  Clapperboard,
  ShoppingBag,
  PiggyBank,
  Sparkles,
  Coffee,
  Wallet,
} from "lucide-react";

export function iconForCategory(name: string) {
  const n = name.toLowerCase();
  if (n.includes("food") || n.includes("snack") || n.includes("drink"))
    return Utensils;
  if (n.includes("transport") || n.includes("bus") || n.includes("fare"))
    return Bus;
  if (n.includes("entertain") || n.includes("movie") || n.includes("fun"))
    return Clapperboard;
  if (n.includes("shop")) return ShoppingBag;
  if (n.includes("save") || n.includes("saving")) return PiggyBank;
  if (n.includes("outing") || n.includes("java") || n.includes("coffee"))
    return Coffee;
  if (n.includes("spoil")) return Sparkles;
  return Wallet;
}
