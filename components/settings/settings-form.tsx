"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Check, Loader2, AlertCircle } from "lucide-react";

interface SettingsFormProps {
  profile: {
    full_name: string | null;
    email: string;
    avatar_url: string | null;
  } | null;
  settings: {
    theme: string;
    default_model: string;
    default_reasoning_level: string;
  } | null;
}

export function SettingsForm({ profile, settings }: SettingsFormProps) {
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [theme, setTheme] = useState(settings?.theme ?? "system");
  const [defaultModel, setDefaultModel] = useState(
    settings?.default_model ?? "gpt-4o"
  );
  const [defaultReasoning, setDefaultReasoning] = useState(
    settings?.default_reasoning_level ?? "standard"
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaved(false);
    setSaveError(null);

    try {
      const [profileRes, settingsRes] = await Promise.all([
        fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ full_name: fullName.trim() }),
        }),
        fetch("/api/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            theme,
            default_model: defaultModel,
            default_reasoning_level: defaultReasoning,
          }),
        }),
      ]);

      if (!profileRes.ok || !settingsRes.ok) {
        setSaveError("Failed to save settings. Please try again.");
        return;
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setSaveError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }, [fullName, theme, defaultModel, defaultReasoning]);

  return (
    <div className="space-y-8">
      {/* Profile */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Profile</h2>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={profile?.email ?? ""} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              maxLength={100}
            />
          </div>
        </div>
      </section>

      <Separator />

      {/* Appearance */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Appearance</h2>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Theme</Label>
            <Select value={theme} onValueChange={(v) => v && setTheme(v)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <Separator />

      {/* Defaults */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Chat Defaults</h2>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Default Model</Label>
            <Select value={defaultModel} onValueChange={(v) => v && setDefaultModel(v)}>
              <SelectTrigger className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
                <SelectItem value="claude-sonnet-4-20250514">
                  Claude Sonnet 4
                </SelectItem>
                <SelectItem value="claude-3-5-haiku-20241022">
                  Claude 3.5 Haiku
                </SelectItem>
                <SelectItem value="gemini-2.5-flash">
                  Gemini 2.5 Flash
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Default Reasoning</Label>
            <Select
              value={defaultReasoning}
              onValueChange={(v) => v && setDefaultReasoning(v)}
            >
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fast">Fast</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
                <SelectItem value="deep">Deep</SelectItem>
                <SelectItem value="maximum">Maximum</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <Separator />

      {/* Save */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : saved ? (
            <Check className="mr-2 size-4" />
          ) : null}
          {saved ? "Saved" : "Save Changes"}
        </Button>
        {saveError && (
          <span className="flex items-center gap-1 text-sm text-destructive">
            <AlertCircle className="size-4" />
            {saveError}
          </span>
        )}
      </div>
    </div>
  );
}
