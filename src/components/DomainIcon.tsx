import {
  Activity,
  Blocks,
  Box,
  Brain,
  Cloud,
  Code2,
  Compass,
  Database,
  Layers,
  Rocket,
  Shield,
  Sparkles,
  Workflow,
} from "lucide-react";

const ICON_MAP = {
  compass: Compass,
  cloud: Cloud,
  box: Box,
  workflow: Workflow,
  activity: Activity,
  sparkles: Sparkles,
  database: Database,
  brain: Brain,
  rocket: Rocket,
  shield: Shield,
  blocks: Blocks,
  code: Code2,
  layers: Layers,
} as const;

export function DomainIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Layers;
  return <Icon className={className} aria-hidden="true" />;
}
