import {
  Brain,
  Briefcase,
  Calculator,
  Code,
  Globe,
  GraduationCap,
  HeartPulse,
  Landmark,
  Palette,
  Rocket,
  type LucideIcon,
} from "lucide-react";
import type { TopicIcon as TopicIconName } from "@/types";

const icons: Record<TopicIconName, LucideIcon> = {
  brain: Brain,
  code: Code,
  briefcase: Briefcase,
  heart: HeartPulse,
  palette: Palette,
  landmark: Landmark,
  calculator: Calculator,
  globe: Globe,
  rocket: Rocket,
  graduation: GraduationCap,
};

export function TopicIcon({ name, className }: { name: TopicIconName; className?: string }) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" className={className} />;
}
