import React from "react";
import {
  CandlestickChart,
  Dumbbell,
  BookOpen,
  Rocket,
  Coins,
  TrendingUp,
  Cpu,
  Target,
  Mic,
  Code2,
  Briefcase,
  HeartPulse,
  Building2,
  Utensils,
  Compass,
  Gamepad2,
  Film,
  Sun,
  Tag,
  Headphones,
  LayoutGrid,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  chart: CandlestickChart,
  dumbbell: Dumbbell,
  book: BookOpen,
  rocket: Rocket,
  coins: Coins,
  trending: TrendingUp,
  cpu: Cpu,
  target: Target,
  mic: Mic,
  code: Code2,
  briefcase: Briefcase,
  heart: HeartPulse,
  building: Building2,
  utensils: Utensils,
  compass: Compass,
  gamepad: Gamepad2,
  film: Film,
  sun: Sun,
  tag: Tag,
  headphones: Headphones,
};

export function TopicIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] || LayoutGrid;
  return <Icon className={className} />;
}
