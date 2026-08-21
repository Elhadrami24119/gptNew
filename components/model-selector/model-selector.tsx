"use client";

import { useState } from "react";
import { ChevronDown, Check, Eye, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { AI_MODELS, type AIModelConfig } from "@/lib/ai/models";

interface ModelSelectorProps {
  selectedModel: string;
  onSelect: (modelId: string) => void;
  disabled?: boolean;
}

const providerColors: Record<string, string> = {
  openai: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  anthropic: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  google: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
};

const providerLabels: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
};

export function ModelSelector({ selectedModel, onSelect, disabled }: ModelSelectorProps) {
  const [models, setModels] = useState<AIModelConfig[]>(AI_MODELS);

  const currentModel = models.find((m) => m.id === selectedModel) ?? models[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled}
            className="gap-1.5 text-sm font-medium"
          />
        }
      >
        <span>{currentModel?.name ?? selectedModel}</span>
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-72">
        {Object.entries(
          models.reduce(
            (acc, model) => {
              (acc[model.provider] ??= []).push(model);
              return acc;
            },
            {} as Record<string, AIModelConfig[]>
          )
        ).map(([provider, providerModels], idx) => (
          <div key={provider}>
            {idx > 0 && <DropdownMenuSeparator />}
            <div className="px-2 py-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                {providerLabels[provider] ?? provider}
              </span>
            </div>
            {providerModels.map((model) => {
              const isSelected = model.id === selectedModel;
              return (
                <DropdownMenuItem
                  key={model.id}
                  onClick={() => onSelect(model.id)}
                  className="gap-2"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{model.name}</span>
                      {model.supportsVision && (
                        <Eye className="size-3 text-muted-foreground" />
                      )}
                      {model.supportsReasoning && (
                        <Brain className="size-3 text-muted-foreground" />
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {model.description}
                    </span>
                  </div>
                  {isSelected && <Check className="size-4 shrink-0" />}
                </DropdownMenuItem>
              );
            })}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
