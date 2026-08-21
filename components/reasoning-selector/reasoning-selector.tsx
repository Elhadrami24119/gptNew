"use client";

import { Zap, Brain, Lightbulb, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ReasoningLevel } from "@/types/database";

interface ReasoningSelectorProps {
  value: ReasoningLevel;
  onChange: (level: ReasoningLevel) => void;
  disabled?: boolean;
}

const levels: {
  value: ReasoningLevel;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    value: "fast",
    label: "Fast",
    shortLabel: "Fast",
    description: "Quick responses with minimal reasoning",
    icon: Zap,
  },
  {
    value: "standard",
    label: "Standard",
    shortLabel: "Standard",
    description: "Balanced speed and quality",
    icon: Brain,
  },
  {
    value: "deep",
    label: "Deep",
    shortLabel: "Deep",
    description: "Thorough analysis and reasoning",
    icon: Lightbulb,
  },
  {
    value: "maximum",
    label: "Maximum",
    shortLabel: "Max",
    description: "Highest quality with extended thinking",
    icon: Rocket,
  },
];

export function ReasoningSelector({ value, onChange, disabled }: ReasoningSelectorProps) {
  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5">
      {levels.map((level) => {
        const Icon = level.icon;
        const isActive = value === level.value;
        return (
          <Tooltip key={level.value}>
            <TooltipTrigger
              render={
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  size="xs"
                  disabled={disabled}
                  onClick={() => onChange(level.value)}
                  className="gap-1"
                />
              }
            >
              <Icon className="size-3" />
              <span className="hidden sm:inline">{level.shortLabel}</span>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="font-medium">{level.label}</p>
              <p className="text-xs text-muted-foreground">{level.description}</p>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
