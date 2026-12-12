import { Brain, Cpu, Flag, GraduationCap, Heart, Landmark, Sparkles, UsersRound, type LucideIcon } from "lucide-react";
import type { CategoryIcon as IconName } from "@/types";

const icons: Record<IconName, LucideIcon> = {
  sparkles: Sparkles,
  landmark: Landmark,
  users: UsersRound,
  brain: Brain,
  cpu: Cpu,
  graduation: GraduationCap,
  heart: Heart,
  flag: Flag,
};

export function CategoryIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" strokeWidth={2.5} className={className} />;
}
