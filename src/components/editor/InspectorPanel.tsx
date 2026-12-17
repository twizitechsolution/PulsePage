"use client";

import React, { useState } from "react";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Upload,
  Zap,
} from "lucide-react";
import type { EditorBlock, PageSettings } from "@/lib/templates-catalog";
import { STUDIO_ICONS, StudioIcon } from "@/lib/studio-icons";

interface InspectorPanelProps {
  block: EditorBlock;
  tab: "content" | "style" | "advanced";
  settings: PageSettings;
  onUpdateProps: (id: string, patch: Record<string, unknown>) => void;
  onUpdateSettings: (patch: Partial<PageSettings>) => void;
  onOpenTracking: () => void;
  onUploadMedia?: (file: File) => Promise<string | null>;
}

const FONT_OPTIONS = [
  { value: "", label: "Same font as page" },
  { value: "DM Sans", label: "DM Sans · Google" },
  { value: "Inter", label: "Inter · Google" },
  { value: "Poppins", label: "Poppins · Google" },
  { value: "Montserrat", label: "Montserrat · Google" },
  { value: "Playfair Display", label: "Playfair Display · Google" },
  { value: "Karla", label: "Karla · Google" },
  { value: "Rubik", label: "Rubik · Google" },
  { value: "Arial", label: "Arial" },
  { value: "Georgia", label: "Georgia" },
  { value: "Verdana", label: "Verdana" },
  { value: "Tahoma", label: "Tahoma" },
  { value: "Courier New", label: "Courier New" },
];

const WEIGHT_OPTIONS = [
  { value: "300", label: "Light · 300" },
  { value: "400", label: "Regular · 400" },
  { value: "500", label: "Medium · 500" },
  { value: "600", label: "Semibold · 600" },
  { value: "700", label: "Bold · 700" },
  { value: "800", label: "Extra bold · 800" },
  { value: "900", label: "Black · 900" },
];

const BUTTON_ICONS = [
  { id: "", label: "None" },
  ...STUDIO_ICONS.map((i) => ({ id: i.id, label: i.label })),
];

const SOCIAL_PLATFORMS = [
  { id: "telegram", name: "Telegram", placeholder: "https://t.me/yourchannel" },
  { id: "whatsapp", name: "WhatsApp", placeholder: "https://wa.me/919876543210" },
  { id: "instagram", name: "Instagram", placeholder: "https://instagram.com/yourhandle" },
  { id: "youtube", name: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { id: "facebook", name: "Facebook", placeholder: "https://facebook.com/yourpage" },
  { id: "twitter", name: "X / Twitter", placeholder: "https://x.com/yourhandle" },
  { id: "linkedin", name: "LinkedIn", placeholder: "https://linkedin.com/in/yourprofile" },
  { id: "tiktok", name: "TikTok", placeholder: "https://tiktok.com/@yourhandle" },
  { id: "discord", name: "Discord", placeholder: "https://discord.gg/invite" },
  { id: "github", name: "GitHub", placeholder: "https://github.com/org" },
  { id: "email", name: "Email", placeholder: "mailto:hello@yourdomain.com" },
  { id: "website", name: "Website", placeholder: "https://yourdomain.com" },
];

function ColorField({
  label,
  value,
  fallback,
  onChange,
  allowTransparent,
}: {
  label: string;
  value: string;
  fallback: string;
  onChange: (v: string) => void;
  allowTransparent?: boolean;
}) {
  const displayColor = value && value.startsWith("#") && (value.length === 7 || value.length === 4) ? value : fallback;
  return (
    <div>
      <label className="mb-1 block font-semibold">{label}</label>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          value={displayColor}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-9 shrink-0 cursor-pointer rounded border border-[var(--pp-border)] bg-transparent p-0.5"
        />
        <input
          type="text"
          value={value || ""}
          placeholder={fallback}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-[var(--pp-border-strong)] px-2 py-1.5 font-mono text-[11px] outline-none focus:border-[var(--pp-accent)]"
        />
        {allowTransparent && (
          <button
            type="button"
            title="Clear / Transparent"
            onClick={() => onChange("")}
            className="rounded-lg border border-[var(--pp-border)] px-2 py-1.5 text-[11px] font-semibold hover:bg-[var(--pp-surface-subtle)]"
          >
            ∅
          </button>
        )}
      </div>
    </div>
  );
}

export function InspectorPanel({
  block,
  tab,
  settings,
  onUpdateProps,
  onUpdateSettings,
  onOpenTracking,
  onUploadMedia,
}: InspectorPanelProps) {
  const [iconQuery, setIconQuery] = useState("");
  const [btnIconQueryBefore, setBtnIconQueryBefore] = useState("");
  const [btnIconQueryAfter, setBtnIconQueryAfter] = useState("");
  const [deviceScope, setDeviceScope] = useState<"all" | "desktop" | "tablet" | "mobile">("all");
  const p = block.props || {};
  const kind = block.kind;

  if (tab === "content") {
    // 1. Button & Telegram Join
    if (kind === "join-button" || kind === "button") {
      const isTracked = p.trackedTelegram !== undefined ? Boolean(p.trackedTelegram) : kind === "join-button";
      const buttonAction = String(p.buttonAction || "open_url");
      const filteredBefore = BUTTON_ICONS.filter((ic) => !btnIconQueryBefore || ic.label.toLowerCase().includes(btnIconQueryBefore.toLowerCase()));
      const filteredAfter = BUTTON_ICONS.filter((ic) => !btnIconQueryAfter || ic.label.toLowerCase().includes(btnIconQueryAfter.toLowerCase()));

      return (
        <div className="space-y-5">
          <div className="space-y-2.5 rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--pp-muted)]">Telegram tracking</div>
            <label className="flex cursor-pointer items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={isTracked}
                onChange={(e) => onUpdateProps(block.id, { trackedTelegram: e.target.checked })}
              />
              <span>Tracked Telegram join button</span>
            </label>
            {isTracked && (
              <button
                type="button"
                onClick={onOpenTracking}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--pp-accent-border)] bg-[var(--pp-accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--pp-accent)] hover:opacity-90"
              >
                <Zap className="h-3.5 w-3.5" /> Configure channel &amp; Meta event
              </button>
            )}
          </div>

          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--pp-muted)]">Action</div>
            <div>
              <label className="mb-1 block font-semibold">Button action</label>
              <select
                value={buttonAction}
                onChange={(e) => onUpdateProps(block.id, { buttonAction: e.target.value })}
                className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2 outline-none focus:border-[var(--pp-accent)]"
              >
                <option value="open_url">Open URL</option>
                <option value="next_step">Next step URL</option>
                <option value="submit_form">Submit form</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold">{buttonAction === "next_step" ? "Next step URL" : "Target URL"}</label>
              <input
                type="text"
                value={String(p.href || "")}
                onChange={(e) => onUpdateProps(block.id, { href: e.target.value })}
                placeholder="https://t.me/yourchannel"
                className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2 outline-none focus:border-[var(--pp-accent)]"
              />
              {isTracked && (
                <p className="mt-1 text-[10.5px] leading-snug text-[var(--pp-muted)]">
                  Telegram button: put your link here (e.g. https://t.me/yourchannel). Normal tracking opens it; Smart Tracking uses its own tracked invite.
                </p>
              )}
            </div>
            <label className="flex cursor-pointer items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={Boolean(p.newWindow)}
                onChange={(e) => onUpdateProps(block.id, { newWindow: e.target.checked })}
              />
              <span>Open in new window</span>
            </label>
          </div>

          <div className="space-y-3 border-t border-[var(--pp-border)] pt-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--pp-muted)]">Button content</div>
            <div>
              <label className="mb-1 block font-semibold">Main button text</label>
              <input
                type="text"
                value={String(p.label ?? "")}
                onChange={(e) => onUpdateProps(block.id, { label: e.target.value })}
                placeholder="Click here"
                className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2 outline-none focus:border-[var(--pp-accent)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Subtext</label>
              <input
                type="text"
                value={String(p.sublabel ?? "")}
                onChange={(e) => onUpdateProps(block.id, { sublabel: e.target.value })}
                placeholder="Request to join · Opens in Telegram"
                className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2 outline-none focus:border-[var(--pp-accent)]"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-[var(--pp-border)] pt-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--pp-muted)]">Icons</div>
            <div>
              <label className="mb-1 block font-semibold">Icon before text</label>
              <input
                type="search"
                value={btnIconQueryBefore}
                onChange={(e) => setBtnIconQueryBefore(e.target.value)}
                placeholder="Search icons, e.g. telegram, arrow"
                className="mb-1.5 w-full rounded-lg border border-[var(--pp-border-strong)] px-2.5 py-1.5 text-[11px]"
              />
              <div className="grid grid-cols-6 gap-1">
                {filteredBefore.map((ic) => (
                  <button
                    key={ic.label}
                    type="button"
                    title={ic.label}
                    onClick={() => onUpdateProps(block.id, { iconBefore: ic.id })}
                    className={`flex items-center justify-center rounded-md border py-1.5 text-center text-xs ${
                      String(p.iconBefore || "") === ic.id
                        ? "border-[var(--pp-accent)] bg-[var(--pp-accent-soft)] font-bold text-[var(--pp-accent)]"
                        : "border-[var(--pp-border)] hover:bg-[var(--pp-surface-subtle)]"
                    }`}
                  >
                    {ic.id ? <StudioIcon name={ic.id} className="h-3.5 w-3.5" /> : "∅"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold">Icon after text</label>
              <input
                type="search"
                value={btnIconQueryAfter}
                onChange={(e) => setBtnIconQueryAfter(e.target.value)}
                placeholder="Search icons, e.g. arrow, star"
                className="mb-1.5 w-full rounded-lg border border-[var(--pp-border-strong)] px-2.5 py-1.5 text-[11px]"
              />
              <div className="grid grid-cols-6 gap-1">
                {filteredAfter.map((ic) => (
                  <button
                    key={ic.label}
                    type="button"
                    title={ic.label}
                    onClick={() => onUpdateProps(block.id, { iconAfter: ic.id })}
                    className={`flex items-center justify-center rounded-md border py-1.5 text-center text-xs ${
                      String(p.iconAfter ?? "ArrowRight") === ic.id
                        ? "border-[var(--pp-accent)] bg-[var(--pp-accent-soft)] font-bold text-[var(--pp-accent)]"
                        : "border-[var(--pp-border)] hover:bg-[var(--pp-surface-subtle)]"
                    }`}
                  >
                    {ic.id ? <StudioIcon name={ic.id} className="h-3.5 w-3.5" /> : "∅"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // 2. Text / Eyebrow / Headline
    if (kind === "text" || kind === "eyebrow" || kind === "heading" || (kind as string) === "headline") {
      const isHeadline = kind === "heading" || (kind as string) === "headline";
      return (
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block font-semibold">Text</label>
            <textarea
              rows={4}
              value={String(p.text || "")}
              onChange={(e) => onUpdateProps(block.id, { text: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5 outline-none focus:border-[var(--pp-accent)]"
            />
          </div>
          {isHeadline && (
            <div>
              <label className="mb-1.5 block font-semibold">Heading level</label>
              <select
                value={String(p.headingLevel || "h1")}
                onChange={(e) => onUpdateProps(block.id, { headingLevel: e.target.value })}
                className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2"
              >
                <option value="h1">H1 · main title</option>
                <option value="h2">H2</option>
                <option value="h3">H3</option>
                <option value="h4">H4</option>
                <option value="h5">H5</option>
                <option value="h6">H6</option>
              </select>
            </div>
          )}
        </div>
      );
    }

    // 3. Bulleted list
    if (kind === "bullets") {
      const items = Array.isArray(p.items) ? (p.items as string[]) : ["First point"];
      return (
        <div className="space-y-3">
          <div className="font-semibold">List items</div>
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <input
                type="text"
                value={String(item)}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = e.target.value;
                  onUpdateProps(block.id, { items: next });
                }}
                placeholder={`Bullet item ${idx + 1}`}
                className="min-w-0 flex-1 rounded-lg border border-[var(--pp-border-strong)] p-2 outline-none focus:border-[var(--pp-accent)]"
              />
              <button
                type="button"
                aria-label={`Remove item ${idx + 1}`}
                onClick={() => onUpdateProps(block.id, { items: items.filter((_, i) => i !== idx) })}
                className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => onUpdateProps(block.id, { items: [...items, `New point ${items.length + 1}`] })}
            className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-[var(--pp-border-strong)] py-2 font-semibold hover:bg-[var(--pp-surface-subtle)]"
          >
            <Plus className="h-3.5 w-3.5" /> Add item
          </button>
          <div>
            <label className="mb-1 block font-semibold">List type</label>
            <select
              value={String(p.listType || "ul")}
              onChange={(e) => onUpdateProps(block.id, { listType: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2"
            >
              <option value="ul">Bulleted list</option>
              <option value="ol">Numbered list</option>
            </select>
          </div>
        </div>
      );
    }

    // 4. Content box & Section
    if (kind === "content-box" || kind === "section") {
      return (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block font-semibold">Title</label>
            <input
              type="text"
              value={String(p.title || "")}
              onChange={(e) => onUpdateProps(block.id, { title: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2 outline-none focus:border-[var(--pp-accent)]"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Text</label>
            <textarea
              rows={4}
              value={String(p.text || "")}
              onChange={(e) => onUpdateProps(block.id, { text: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2 outline-none focus:border-[var(--pp-accent)]"
            />
          </div>
          {kind === "content-box" && (
            <div>
              <label className="mb-1 block font-semibold">Image URL (optional)</label>
              <input
                type="url"
                value={String(p.imageUrl || "")}
                onChange={(e) => onUpdateProps(block.id, { imageUrl: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2 outline-none focus:border-[var(--pp-accent)]"
              />
            </div>
          )}
        </div>
      );
    }

    // 5. Image
    if (kind === "image") {
      return (
        <div className="space-y-3">
          {onUploadMedia && (
            <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--pp-accent)] bg-[var(--pp-accent-soft)] py-3 font-semibold text-[var(--pp-accent)]">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload image (max 5 MB)</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await onUploadMedia(file);
                    if (url) onUpdateProps(block.id, { src: url });
                  }
                }}
              />
            </label>
          )}
          <div>
            <label className="mb-1 block font-semibold">Image URL</label>
            <input
              type="url"
              value={String(p.src || "")}
              onChange={(e) => onUpdateProps(block.id, { src: e.target.value })}
              placeholder="https://..."
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Alternative text</label>
            <input
              type="text"
              value={String(p.alt || "")}
              onChange={(e) => onUpdateProps(block.id, { alt: e.target.value })}
              placeholder="Describe image for accessibility"
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
        </div>
      );
    }

    // 6. Video & Audio
    if (kind === "video" || kind === "audio") {
      const isVideo = kind === "video";
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--pp-muted)]">Playback</div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={p.controls !== false}
                onChange={(e) => onUpdateProps(block.id, { controls: e.target.checked })}
              />
              <span>Show player controls</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(p.autoplay)}
                onChange={(e) => onUpdateProps(block.id, { autoplay: e.target.checked })}
              />
              <span>Start playing automatically</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(p.muted)}
                onChange={(e) => onUpdateProps(block.id, { muted: e.target.checked })}
              />
              <span>Muted</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(p.loop)}
                onChange={(e) => onUpdateProps(block.id, { loop: e.target.checked })}
              />
              <span>Play in a loop</span>
            </label>
            {isVideo && (
              <div>
                <label className="mb-1 block font-semibold">Poster image URL</label>
                <input
                  type="text"
                  value={String(p.poster || "")}
                  onChange={(e) => onUpdateProps(block.id, { poster: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
                />
              </div>
            )}
          </div>
          <div className="border-t border-[var(--pp-border)] pt-3">
            <label className="mb-1 block font-semibold">{isVideo ? "Video URL" : "Audio URL"}</label>
            <input
              type="text"
              value={String(p.src || "")}
              onChange={(e) => onUpdateProps(block.id, { src: e.target.value })}
              placeholder={isVideo ? "https://.../video.mp4" : "https://.../audio.mp3"}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
        </div>
      );
    }

    // 7. Icon
    if (kind === "icon") {
      const icons = BUTTON_ICONS.filter((ic) => ic.id && (!iconQuery || ic.label.toLowerCase().includes(iconQuery.toLowerCase())));
      return (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block font-semibold">Search icons</label>
            <input
              type="text"
              value={iconQuery}
              onChange={(e) => setIconQuery(e.target.value)}
              placeholder="Search icon..."
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <ColorField
            label="Icon color"
            value={String(p.iconColor || "")}
            fallback="#ea580c"
            allowTransparent
            onChange={(v) => onUpdateProps(block.id, { iconColor: v })}
          />
          <div>
            <label className="mb-1 block font-semibold">Icon size ({Number(p.iconSize || 40)}px)</label>
            <input
              type="range"
              min={12}
              max={160}
              value={Number(p.iconSize || 40)}
              onChange={(e) => onUpdateProps(block.id, { iconSize: Number(e.target.value) })}
              className="w-full"
            />
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {icons.map((ic) => (
              <button
                key={ic.label}
                type="button"
                title={ic.label}
                onClick={() => onUpdateProps(block.id, { label: ic.id })}
                className={`flex items-center justify-center rounded-lg border py-2 ${
                  String(p.label || "Star") === ic.id
                    ? "border-[var(--pp-accent)] bg-[var(--pp-accent-soft)] text-[var(--pp-accent)]"
                    : "border-[var(--pp-border)] hover:bg-[var(--pp-surface-subtle)]"
                }`}
              >
                <StudioIcon name={ic.id} className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
      );
    }

    // 8. Carousel
    if (kind === "carousel") {
      const slides = Array.isArray(p.slides) ? (p.slides as string[]) : ["Slide 1", "Slide 2"];
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="font-semibold">Slide management</div>
            {slides.map((sl, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={String(sl)}
                  onChange={(e) => {
                    const next = [...slides];
                    next[idx] = e.target.value;
                    onUpdateProps(block.id, { slides: next });
                  }}
                  className="min-w-0 flex-1 rounded-lg border border-[var(--pp-border-strong)] p-2"
                />
                <button
                  type="button"
                  aria-label="Move slide up"
                  disabled={idx === 0}
                  onClick={() => {
                    const next = [...slides];
                    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                    onUpdateProps(block.id, { slides: next });
                  }}
                  className="rounded p-1 hover:bg-[var(--pp-surface-subtle)] disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete slide"
                  onClick={() => onUpdateProps(block.id, { slides: slides.filter((_, i) => i !== idx) })}
                  className="rounded p-1 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => onUpdateProps(block.id, { slides: [...slides, `Slide ${slides.length + 1}`] })}
              className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-[var(--pp-border-strong)] py-2 font-semibold hover:bg-[var(--pp-surface-subtle)]"
            >
              <Plus className="h-3.5 w-3.5" /> Add new slide
            </button>
          </div>
          <div className="space-y-2 border-t border-[var(--pp-border)] pt-3">
            <div className="font-semibold">Arrow navigation</div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={p.showArrows !== false}
                onChange={(e) => onUpdateProps(block.id, { showArrows: e.target.checked })}
              />
              <span>Display arrow navigation</span>
            </label>
          </div>
        </div>
      );
    }

    // 9. Columns & Row
    if (kind === "columns" || kind === "row") {
      const cols = Array.isArray(p.items) ? (p.items as { title: string; body: string; width?: string }[]) : [];
      return (
        <div className="space-y-3">
          <div className="font-semibold">{kind === "row" ? "Row columns" : "Columns"}</div>
          {cols.map((col, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-[var(--pp-border)] p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[var(--pp-muted)]">Column {idx + 1}</span>
                <button
                  type="button"
                  aria-label={`Remove column ${idx + 1}`}
                  onClick={() => onUpdateProps(block.id, { items: cols.filter((_, i) => i !== idx) })}
                  className="text-red-500 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={col.title}
                onChange={(e) => {
                  const next = [...cols];
                  next[idx] = { ...col, title: e.target.value };
                  onUpdateProps(block.id, { items: next });
                }}
                placeholder="Column title"
                className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
              />
              <textarea
                rows={2}
                value={col.body}
                onChange={(e) => {
                  const next = [...cols];
                  next[idx] = { ...col, body: e.target.value };
                  onUpdateProps(block.id, { items: next });
                }}
                placeholder="Column text"
                className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
              />
              {kind === "row" && (
                <select
                  value={col.width || "equal"}
                  onChange={(e) => {
                    const next = [...cols];
                    next[idx] = { ...col, width: e.target.value };
                    onUpdateProps(block.id, { items: next });
                  }}
                  className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-1.5 text-[11px]"
                >
                  <option value="equal">Equal share</option>
                  <option value="25%">25% · quarter</option>
                  <option value="33%">33% · third</option>
                  <option value="50%">50% · half</option>
                  <option value="66%">66% · two thirds</option>
                  <option value="75%">75% · three quarters</option>
                  <option value="100%">100% · full row</option>
                </select>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => onUpdateProps(block.id, { items: [...cols, { title: `Column ${cols.length + 1}`, body: "Add content" }] })}
            className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-[var(--pp-border-strong)] py-2 font-semibold hover:bg-[var(--pp-surface-subtle)]"
          >
            <Plus className="h-3.5 w-3.5" /> Add column
          </button>
          {kind === "row" && (
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={p.stackMobile !== false}
                onChange={(e) => onUpdateProps(block.id, { stackMobile: e.target.checked })}
              />
              <span>Stack columns on small screens</span>
            </label>
          )}
        </div>
      );
    }

    // 10. Form
    if (kind === "form") {
      return (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block font-semibold">Form title</label>
            <input
              type="text"
              value={String(p.title || "")}
              onChange={(e) => onUpdateProps(block.id, { title: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Submit button text</label>
            <input
              type="text"
              value={String(p.submitLabel || "Subscribe")}
              onChange={(e) => onUpdateProps(block.id, { submitLabel: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">HTTPS POST endpoint</label>
            <input
              type="text"
              value={String(p.action || "")}
              onChange={(e) => onUpdateProps(block.id, { action: e.target.value })}
              placeholder="https://..."
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
        </div>
      );
    }

    // 11. Form input
    if (kind === "form-input") {
      return (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block font-semibold">Field name</label>
            <input
              type="text"
              value={String(p.fieldName || p.label || "field")}
              onChange={(e) => onUpdateProps(block.id, { fieldName: e.target.value, label: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Placeholder</label>
            <input
              type="text"
              value={String(p.placeholder || "")}
              onChange={(e) => onUpdateProps(block.id, { placeholder: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Field type</label>
            <select
              value={String(p.fieldType || "text")}
              onChange={(e) => onUpdateProps(block.id, { fieldType: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2"
            >
              {["text", "email", "tel", "number", "date", "checkbox", "radio", "hidden"].map((ft) => (
                <option key={ft} value={ft}>{ft}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={Boolean(p.required)}
              onChange={(e) => onUpdateProps(block.id, { required: e.target.checked })}
            />
            <span>Required field</span>
          </label>
        </div>
      );
    }

    // 12. Checkbox
    if (kind === "checkbox") {
      return (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block font-semibold">Checkbox label</label>
            <input
              type="text"
              value={String(p.label || "")}
              onChange={(e) => onUpdateProps(block.id, { label: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={Boolean(p.required)}
              onChange={(e) => onUpdateProps(block.id, { required: e.target.checked })}
            />
            <span>Required</span>
          </label>
        </div>
      );
    }

    // 13. Social links
    if (kind === "social-links") {
      const links = Array.isArray(p.links) ? (p.links as { id?: string; label: string; url: string }[]) : [];
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <div>
              <label className="mb-1 block font-semibold">Icon size ({Number(p.iconSize || 36)}px)</label>
              <input
                type="range"
                min={16}
                max={80}
                value={Number(p.iconSize || 36)}
                onChange={(e) => onUpdateProps(block.id, { iconSize: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Space between icons ({Number(p.gap || 12)}px)</label>
              <input
                type="range"
                min={0}
                max={48}
                value={Number(p.gap || 12)}
                onChange={(e) => onUpdateProps(block.id, { gap: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={p.brandColors !== false}
                onChange={(e) => onUpdateProps(block.id, { brandColors: e.target.checked })}
              />
              <span>Use each platform&apos;s brand color</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(p.showNames)}
                onChange={(e) => onUpdateProps(block.id, { showNames: e.target.checked })}
              />
              <span>Show platform names</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={p.newTab !== false}
                onChange={(e) => onUpdateProps(block.id, { newTab: e.target.checked })}
              />
              <span>Open links in a new tab</span>
            </label>
          </div>
          <div className="space-y-2 border-t border-[var(--pp-border)] pt-3">
            <div className="font-semibold">Platforms</div>
            {SOCIAL_PLATFORMS.map((plat) => {
              const existing = links.find((l) => l.label.toLowerCase() === plat.name.toLowerCase() || l.id === plat.id);
              return (
                <div key={plat.id} className="space-y-1 rounded-lg border border-[var(--pp-border)] p-2">
                  <label className="flex items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(existing)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          onUpdateProps(block.id, { links: [...links, { id: plat.id, label: plat.name, url: plat.placeholder }] });
                        } else {
                          onUpdateProps(block.id, {
                            links: links.filter((l) => l.label.toLowerCase() !== plat.name.toLowerCase() && l.id !== plat.id),
                          });
                        }
                      }}
                    />
                    <span>{plat.name}</span>
                  </label>
                  {existing && (
                    <input
                      type="url"
                      value={existing.url}
                      onChange={(e) => {
                        const next = links.map((l) => (l === existing ? { ...l, url: e.target.value } : l));
                        onUpdateProps(block.id, { links: next });
                      }}
                      placeholder={plat.placeholder}
                      className="w-full rounded border border-[var(--pp-border-strong)] px-2 py-1 text-[11px]"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // 14. Questions & Survey
    if (kind === "questions" || kind === "survey") {
      const options = Array.isArray(p.options) ? (p.options as string[]) : ["Option 1", "Option 2"];
      return (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block font-semibold">Title</label>
            <input
              type="text"
              value={String(p.title || (kind === "questions" ? "A few quick questions" : ""))}
              onChange={(e) => onUpdateProps(block.id, { title: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Short intro (optional)</label>
            <input
              type="text"
              value={String(p.intro || "")}
              onChange={(e) => onUpdateProps(block.id, { intro: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Question</label>
            <input
              type="text"
              value={String(p.question || "")}
              onChange={(e) => onUpdateProps(block.id, { question: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Answer type</label>
            <select
              value={String(p.answerType || "single")}
              onChange={(e) => onUpdateProps(block.id, { answerType: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2"
            >
              <option value="single">Options · choose one</option>
              <option value="multiple">Options · choose several</option>
              <option value="short_text">Typed answer · short</option>
              <option value="long_text">Typed answer · long</option>
            </select>
          </div>
          {(String(p.answerType || "single") === "single" || String(p.answerType || "single") === "multiple") && (
            <div className="space-y-1.5">
              <div className="font-semibold">Options</div>
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...options];
                      next[idx] = e.target.value;
                      onUpdateProps(block.id, { options: next });
                    }}
                    className="min-w-0 flex-1 rounded-lg border border-[var(--pp-border-strong)] p-1.5"
                  />
                  <button
                    type="button"
                    aria-label="Remove option"
                    onClick={() => onUpdateProps(block.id, { options: options.filter((_, i) => i !== idx) })}
                    className="p-1 text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => onUpdateProps(block.id, { options: [...options, `Option ${options.length + 1}`] })}
                className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-[var(--pp-border-strong)] py-1.5 font-semibold"
              >
                <Plus className="h-3 w-3" /> Add option
              </button>
            </div>
          )}
          <div>
            <label className="mb-1 block font-semibold">Button text</label>
            <input
              type="text"
              value={String(p.buttonText || "Continue")}
              onChange={(e) => onUpdateProps(block.id, { buttonText: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Thank-you message</label>
            <input
              type="text"
              value={String(p.thankYou || "Thank you! You can join now.")}
              onChange={(e) => onUpdateProps(block.id, { thankYou: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
          {kind === "questions" && (
            <div>
              <label className="mb-1 block font-semibold">Telegram Join button</label>
              <select
                value={String(p.gateTelegram || "always")}
                onChange={(e) => onUpdateProps(block.id, { gateTelegram: e.target.value })}
                className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2"
              >
                <option value="after">Show only after the visitor answers</option>
                <option value="always">Always visible</option>
              </select>
            </div>
          )}
        </div>
      );
    }

    // 15. Countdown
    if (kind === "countdown") {
      const timerMode = String(p.timerMode || "evergreen");
      const expireAction = String(p.expireAction || "none");
      return (
        <div className="space-y-4">
          <div className="space-y-2.5">
            <div>
              <label className="mb-1 block font-semibold">Timer mode</label>
              <select
                value={timerMode}
                onChange={(e) => onUpdateProps(block.id, { timerMode: e.target.value })}
                className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2"
              >
                <option value="evergreen">Evergreen · per browser</option>
                <option value="fixed">Fixed date &amp; time</option>
              </select>
            </div>
            {timerMode === "fixed" ? (
              <div>
                <label className="mb-1 block font-semibold">Deadline · your local time</label>
                <input
                  type="datetime-local"
                  value={String(p.deadline || "")}
                  onChange={(e) => onUpdateProps(block.id, { deadline: e.target.value })}
                  className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-semibold">Hours</label>
                  <input
                    type="number"
                    min={0}
                    max={720}
                    value={Number(p.hours ?? 0)}
                    onChange={(e) => onUpdateProps(block.id, { hours: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Minutes</label>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={Number(p.minutes ?? 15)}
                    onChange={(e) => onUpdateProps(block.id, { minutes: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
                  />
                </div>
              </div>
            )}
            <div>
              <label className="mb-1 block font-semibold">When timer expires</label>
              <select
                value={expireAction}
                onChange={(e) => onUpdateProps(block.id, { expireAction: e.target.value })}
                className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2"
              >
                <option value="none">Do nothing</option>
                <option value="redirect">Redirect</option>
                <option value="hide">Hide element</option>
              </select>
            </div>
            {expireAction === "redirect" && (
              <>
                <div>
                  <label className="mb-1 block font-semibold">Redirect to</label>
                  <select
                    value={String(p.redirectMode || "url")}
                    onChange={(e) => onUpdateProps(block.id, { redirectMode: e.target.value })}
                    className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2"
                  >
                    <option value="url">A URL</option>
                    <option value="telegram">Telegram with Smart Tracking</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Redirect URL</label>
                  <input
                    type="text"
                    value={String(p.redirectUrl || "")}
                    onChange={(e) => onUpdateProps(block.id, { redirectUrl: e.target.value })}
                    placeholder="https://t.me/yourchannel"
                    className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
                  />
                </div>
              </>
            )}
          </div>

          <div className="space-y-1.5 border-t border-[var(--pp-border)] pt-3">
            <div className="font-semibold">Countdown units</div>
            {[
              { key: "showDays", label: "Show days", def: false },
              { key: "showHours", label: "Show hours", def: true },
              { key: "showMinutes", label: "Show minutes", def: true },
              { key: "showSeconds", label: "Show seconds", def: true },
            ].map((u) => (
              <label key={u.key} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={p[u.key] !== undefined ? Boolean(p[u.key]) : u.def}
                  onChange={(e) => onUpdateProps(block.id, { [u.key]: e.target.checked })}
                />
                <span>{u.label}</span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-[var(--pp-border)] pt-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold">Days label</label>
              <input type="text" value={String(p.daysLabel ?? "Days")} onChange={(e) => onUpdateProps(block.id, { daysLabel: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold">Hours label</label>
              <input type="text" value={String(p.hoursLabel ?? "Hours")} onChange={(e) => onUpdateProps(block.id, { hoursLabel: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold">Minutes label</label>
              <input type="text" value={String(p.minutesLabel ?? "Min")} onChange={(e) => onUpdateProps(block.id, { minutesLabel: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold">Seconds label</label>
              <input type="text" value={String(p.secondsLabel ?? "Sec")} onChange={(e) => onUpdateProps(block.id, { secondsLabel: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5" />
            </div>
          </div>
        </div>
      );
    }

    // 16. Menu
    if (kind === "menu") {
      const items = Array.isArray(p.items) ? (p.items as { label: string; href: string }[]) : [];
      return (
        <div className="space-y-3">
          <div className="font-semibold">Menu links</div>
          {items.map((item, idx) => (
            <div key={idx} className="space-y-1.5 rounded-xl border border-[var(--pp-border)] p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[var(--pp-muted)]">Link {idx + 1}</span>
                <button type="button" aria-label="Remove link" onClick={() => onUpdateProps(block.id, { items: items.filter((_, i) => i !== idx) })} className="text-red-500">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={item.label}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, label: e.target.value };
                  onUpdateProps(block.id, { items: next });
                }}
                placeholder="Label"
                className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5"
              />
              <input
                type="text"
                value={item.href}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, href: e.target.value };
                  onUpdateProps(block.id, { items: next });
                }}
                placeholder="https://... or #section"
                className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => onUpdateProps(block.id, { items: [...items, { label: "New link", href: "#" }] })}
            className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-[var(--pp-border-strong)] py-2 font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Add link
          </button>
        </div>
      );
    }

    // 17. Raw HTML
    if (kind === "raw-html") {
      return (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block font-semibold">HTML + CSS code</label>
            <textarea
              rows={10}
              value={String(p.html || "")}
              onChange={(e) => onUpdateProps(block.id, { html: e.target.value })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5 font-mono text-[11px]"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Preview height (px)</label>
            <input
              type="number"
              min={80}
              max={3000}
              value={Number(p.previewHeight || 400)}
              onChange={(e) => onUpdateProps(block.id, { previewHeight: Number(e.target.value) })}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
            />
          </div>
        </div>
      );
    }

    // 18. FAQ
    if (kind === "faq") {
      const items = Array.isArray(p.items) ? (p.items as { q: string; a: string }[]) : [];
      return (
        <div className="space-y-3">
          <div className="font-semibold">FAQ Items</div>
          {items.map((item, idx) => (
            <div key={idx} className="space-y-1.5 rounded-xl border border-[var(--pp-border)] p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[var(--pp-muted)]">Question {idx + 1}</span>
                <button type="button" aria-label="Remove FAQ" onClick={() => onUpdateProps(block.id, { items: items.filter((_, i) => i !== idx) })} className="text-red-500">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={item.q}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, q: e.target.value };
                  onUpdateProps(block.id, { items: next });
                }}
                placeholder="Question"
                className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5"
              />
              <textarea
                rows={2}
                value={item.a}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, a: e.target.value };
                  onUpdateProps(block.id, { items: next });
                }}
                placeholder="Answer"
                className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => onUpdateProps(block.id, { items: [...items, { q: "New question?", a: "Answer here." }] })}
            className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-[var(--pp-border-strong)] py-2 font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Add FAQ
          </button>
        </div>
      );
    }

    // 19. Divider / Spacer
    if (kind === "divider") {
      return (
        <div className="rounded-xl bg-[var(--pp-surface-subtle)] p-3 text-[11px] text-[var(--pp-muted)]">
          Use the <strong>Style</strong> tab to customize line width, style, thickness, color, and spacing.
        </div>
      );
    }
    if (kind === "spacer") {
      return (
        <div>
          <label className="mb-1 block font-semibold">Spacer height ({Number(p.height || 24)}px)</label>
          <input
            type="range"
            min={8}
            max={200}
            value={Number(p.height || 24)}
            onChange={(e) => onUpdateProps(block.id, { height: Number(e.target.value) })}
            className="w-full"
          />
        </div>
      );
    }
  }

  if (tab === "style") {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-2.5">
          <label className="mb-1 block text-[11px] font-bold text-[var(--pp-muted)]">Apply styling changes to</label>
          <select
            value={deviceScope}
            onChange={(e) => setDeviceScope(e.target.value as "all" | "desktop" | "tablet" | "mobile")}
            className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-1.5 text-[11px]"
          >
            <option value="all">All devices · default</option>
            <option value="desktop">Desktop only</option>
            <option value="tablet">Tablet only</option>
            <option value="mobile">Mobile only</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block font-semibold">Alignment</label>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: "left", icon: AlignLeft },
              { id: "center", icon: AlignCenter },
              { id: "right", icon: AlignRight },
              { id: "justify", icon: AlignJustify },
            ].map((a) => {
              const Icon = a.icon;
              const active = (p.align || "center") === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onUpdateProps(block.id, { align: a.id })}
                  className={`flex items-center justify-center rounded-lg border py-2 ${
                    active ? "border-[var(--pp-accent)] bg-[var(--pp-accent-soft)] text-[var(--pp-accent)]" : "border-[var(--pp-border)]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        </div>

        {(kind === "join-button" || kind === "button") && (
          <>
            <div>
              <label className="mb-1 block font-semibold">Button width</label>
              <select
                value={String(p.buttonWidth || "fluid")}
                onChange={(e) => onUpdateProps(block.id, { buttonWidth: e.target.value })}
                className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2"
              >
                <option value="fluid">Fluid · fit content</option>
                <option value="fill">Fill width (100%)</option>
              </select>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <ColorField label="Button color" value={String(p.bgColor || "#ea580c")} fallback="#ea580c" onChange={(v) => onUpdateProps(block.id, { bgColor: v })} />
              <ColorField label="Text color" value={String(p.textColor || "#ffffff")} fallback="#ffffff" onChange={(v) => onUpdateProps(block.id, { textColor: v })} />
            </div>
          </>
        )}

        {kind === "divider" && (
          <div className="space-y-3 border-t border-[var(--pp-border)] pt-3">
            <div className="font-semibold">Line settings</div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold">Line width ({Number(p.lineWidth || 100)}%)</label>
              <input type="range" min={10} max={100} value={Number(p.lineWidth || 100)} onChange={(e) => onUpdateProps(block.id, { lineWidth: Number(e.target.value) })} className="w-full" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold">Line style</label>
                <select value={String(p.lineStyle || "solid")} onChange={(e) => onUpdateProps(block.id, { lineStyle: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-1.5">
                  <option value="solid">Solid</option>
                  <option value="dashed">Dashed</option>
                  <option value="dotted">Dotted</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold">Thickness (px)</label>
                <input type="number" min={1} max={12} value={Number(p.lineThickness || 1)} onChange={(e) => onUpdateProps(block.id, { lineThickness: Number(e.target.value) })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5" />
              </div>
            </div>
            <ColorField label="Line color" value={String(p.lineColor || "#cbd5e1")} fallback="#cbd5e1" onChange={(v) => onUpdateProps(block.id, { lineColor: v })} />
          </div>
        )}

        {kind !== "divider" && kind !== "spacer" && (
          <div className="space-y-3 border-t border-[var(--pp-border)] pt-3">
            <div className="font-semibold">Typography</div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px]">Font type</label>
                <select value={String(p.fontFamily || "")} onChange={(e) => onUpdateProps(block.id, { fontFamily: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-1.5 text-[11px]">
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.label} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px]">Font weight</label>
                <select value={String(p.fontWeight || "")} onChange={(e) => onUpdateProps(block.id, { fontWeight: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-1.5 text-[11px]">
                  <option value="">Default</option>
                  {WEIGHT_OPTIONS.map((w) => (
                    <option key={w.value} value={w.value}>{w.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px]">Font size (px)</label>
                <input type="number" min={8} max={120} value={p.fontSize ? Number(p.fontSize) : ""} placeholder="Auto" onChange={(e) => onUpdateProps(block.id, { fontSize: e.target.value ? Number(e.target.value) : undefined })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5" />
              </div>
              <div>
                <label className="mb-1 block text-[11px]">Letter case</label>
                <select value={String(p.textTransform || "none")} onChange={(e) => onUpdateProps(block.id, { textTransform: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-1.5 text-[11px]">
                  <option value="none">As typed</option>
                  <option value="uppercase">UPPERCASE</option>
                  <option value="lowercase">lowercase</option>
                  <option value="capitalize">Capitalize</option>
                </select>
              </div>
            </div>
            {kind !== "join-button" && kind !== "button" && (
              <ColorField label="Text color" value={String(p.textColor || "")} fallback="#18181b" allowTransparent onChange={(v) => onUpdateProps(block.id, { textColor: v })} />
            )}
          </div>
        )}

        <div className="space-y-3 border-t border-[var(--pp-border)] pt-3">
          <div className="font-semibold">Border, radius &amp; shadow</div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px]">Corner radius (px)</label>
              <input type="number" min={0} max={100} value={p.borderRadius !== undefined ? Number(p.borderRadius) : ""} placeholder="Default" onChange={(e) => onUpdateProps(block.id, { borderRadius: e.target.value !== "" ? Number(e.target.value) : undefined })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5" />
            </div>
            <div>
              <label className="mb-1 block text-[11px]">Shadow</label>
              <select value={String(p.shadow || "none")} onChange={(e) => onUpdateProps(block.id, { shadow: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-1.5 text-[11px]">
                <option value="none">No shadow</option>
                <option value="soft">Soft</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-[var(--pp-border)] pt-3">
          <div className="font-semibold">Margin &amp; padding (px)</div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px]">Margin Y</label>
              <input type="number" min={-200} max={300} value={p.marginY !== undefined ? Number(p.marginY) : ""} placeholder="Auto" onChange={(e) => onUpdateProps(block.id, { marginY: e.target.value !== "" ? Number(e.target.value) : undefined })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5" />
            </div>
            <div>
              <label className="mb-1 block text-[11px]">Padding Y</label>
              <input type="number" min={0} max={200} value={p.paddingY !== undefined ? Number(p.paddingY) : ""} placeholder="Auto" onChange={(e) => onUpdateProps(block.id, { paddingY: e.target.value !== "" ? Number(e.target.value) : undefined })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-1.5" />
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--pp-border)] pt-4">
          <div className="mb-2 font-bold text-[var(--pp-muted)]">Page Canvas Colors</div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold">Background</label>
              <input
                type="color"
                value={settings.backgroundColor}
                onChange={(e) => onUpdateSettings({ backgroundColor: e.target.value })}
                className="h-9 w-full rounded-lg border border-[var(--pp-border)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Text</label>
              <input
                type="color"
                value={settings.textColor}
                onChange={(e) => onUpdateSettings({ textColor: e.target.value, headingColor: e.target.value })}
                className="h-9 w-full rounded-lg border border-[var(--pp-border)]"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Advanced tab
  return (
    <div className="space-y-4">
      {(kind === "join-button" || kind === "button") && (
        <div className="space-y-2.5 rounded-xl border border-[var(--pp-border)] p-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--pp-muted)]">Hover effects</div>
          <ColorField label="Hover background" value={String(p.hoverBgColor || "")} fallback="#c2410c" allowTransparent onChange={(v) => onUpdateProps(block.id, { hoverBgColor: v })} />
          <ColorField label="Hover text" value={String(p.hoverTextColor || "")} fallback="#ffffff" allowTransparent onChange={(v) => onUpdateProps(block.id, { hoverTextColor: v })} />
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={Boolean(p.hoverLift)}
              onChange={(e) => onUpdateProps(block.id, { hoverLift: e.target.checked })}
            />
            <span>Hover movement · lift up</span>
          </label>
        </div>
      )}

      <div className="space-y-2.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--pp-muted)]">Advanced settings</div>
        <div>
          <label className="mb-1 block font-semibold">Delay before displaying (seconds)</label>
          <input
            type="number"
            min={0}
            max={3600}
            step={0.5}
            value={Number(p.delaySeconds || 0)}
            onChange={(e) => onUpdateProps(block.id, { delaySeconds: Number(e.target.value) })}
            className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2"
          />
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={p.showDesktop !== false} onChange={(e) => onUpdateProps(block.id, { showDesktop: e.target.checked })} />
          <span>Visible on desktop</span>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={p.showTablet !== false} onChange={(e) => onUpdateProps(block.id, { showTablet: e.target.checked })} />
          <span>Visible on tablet</span>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={p.showMobile !== false} onChange={(e) => onUpdateProps(block.id, { showMobile: e.target.checked })} />
          <span>Visible on mobile</span>
        </label>
      </div>

      {kind === "text" && (
        <label className="flex items-center justify-between rounded-xl border border-[var(--pp-border)] p-3">
          <span className="font-semibold">Muted disclaimer style</span>
          <input
            type="checkbox"
            checked={Boolean(p.muted)}
            onChange={(e) => onUpdateProps(block.id, { muted: e.target.checked })}
          />
        </label>
      )}

      <details className="rounded-xl border border-[var(--pp-border)] p-3">
        <summary className="cursor-pointer font-semibold">HTML attributes</summary>
        <div className="mt-3 space-y-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-semibold">Custom ID</label>
            <input
              type="text"
              value={String(p.customId || "")}
              onChange={(e) => onUpdateProps(block.id, { customId: e.target.value })}
              placeholder={block.id}
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2 font-mono text-[11px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold">CSS class name</label>
            <input
              type="text"
              value={String(p.customClass || "")}
              onChange={(e) => onUpdateProps(block.id, { customClass: e.target.value })}
              placeholder="my-custom-class"
              className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2 font-mono text-[11px]"
            />
          </div>
        </div>
      </details>

      <div>
        <label className="mb-1.5 block font-semibold">Element ID</label>
        <input
          readOnly
          value={block.id}
          className="w-full rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-2.5 font-mono text-[11px] text-[var(--pp-muted)]"
        />
      </div>
    </div>
  );
}
