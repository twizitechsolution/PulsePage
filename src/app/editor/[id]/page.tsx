"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Save,
  Rocket,
  History,
  Zap,
  Settings,
  Eye,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  ExternalLink,
  Undo2,
  Redo2,
  ImagePlus,
  Copy,
  Type,
  Heading1,
  List,
  Square,
  Image as ImageIcon,
  Video,
  AudioLines,
  Star,
  GalleryHorizontalEnd,
  Columns2,
  Columns3,
  Columns4,
  Rows2,
  PanelTop,
  ClipboardList,
  TextCursorInput,
  MousePointerClick,
  CheckSquare,
  Share2,
  ListChecks,
  MessageCircleQuestion,
  Timer,
  Menu as MenuIcon,
  Minus,
  Code2,
  HelpCircle,
  Send,
  LayoutTemplate,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from "lucide-react";
import { apiFetch, setClientCsrf } from "@/lib/client-api";
import { DEFAULT_PAGE_SETTINGS, EditorBlock, EditorBlockKind, PageSettings, renderBlocksToHtml } from "@/lib/templates-catalog";
import { BrandLogo } from "@/components/BrandLogo";
import { useToast } from "@/components/ui/ToastProvider";

interface PageData {
  id: string;
  name: string;
  slug: string;
  status: string;
  trackingMode: "NONE" | "PIXEL" | "TELEGRAM";
  pixelId: string | null;
  connectionId: string | null;
  instantRedirect: boolean;
  allowMetaTools: boolean;
  blocksJson: EditorBlock[];
  pageSettings: Partial<PageSettings>;
  subdomain: { id: string; name: string };
}

interface ConnectionItem {
  id: string;
  label: string;
  conversionEvent: string;
  testEventCode: string | null;
}

const ELEMENT_GROUPS: {
  group: string;
  items: {
    kind: EditorBlockKind;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    defaultProps: Record<string, unknown>;
  }[];
}[] = [
  {
    group: "Text",
    items: [
      { kind: "text", label: "Text", icon: Type, defaultProps: { text: "Write your text here.", align: "center" } },
      { kind: "headline" as EditorBlockKind, label: "Headline", icon: Heading1, defaultProps: { text: "Your headline goes here", align: "center" } },
      { kind: "bullets", label: "Bulleted list", icon: List, defaultProps: { items: ["Your first point", "Your second point", "Your third point"] } },
      { kind: "content-box", label: "Content box", icon: Square, defaultProps: { title: "Key Highlight", text: "Add focused callout copy inside this box." } },
    ],
  },
  {
    group: "Media",
    items: [
      { kind: "image", label: "Image", icon: ImageIcon, defaultProps: { src: "", alt: "Banner" } },
      { kind: "video", label: "Video", icon: Video, defaultProps: { src: "" } },
      { kind: "audio", label: "Audio", icon: AudioLines, defaultProps: { src: "" } },
      { kind: "icon", label: "Icon", icon: Star, defaultProps: { label: "★" } },
      { kind: "carousel", label: "Carousel", icon: GalleryHorizontalEnd, defaultProps: { slides: ["Slide 1 · Swipe to view", "Slide 2 · Community highlights", "Slide 3 · Join today"] } },
    ],
  },
  {
    group: "Column layout",
    items: [
      { kind: "columns", label: "4 columns", icon: Columns4, defaultProps: { cols: 4, items: [{ title: "Column 1", body: "Add content" }, { title: "Column 2", body: "Add content" }, { title: "Column 3", body: "Add content" }, { title: "Column 4", body: "Add content" }] } },
      { kind: "columns", label: "3 columns", icon: Columns3, defaultProps: { cols: 3, items: [{ title: "Column 1", body: "Add content" }, { title: "Column 2", body: "Add content" }, { title: "Column 3", body: "Add content" }] } },
      { kind: "columns", label: "2 columns", icon: Columns2, defaultProps: { cols: 2, items: [{ title: "Column 1", body: "Add content" }, { title: "Column 2", body: "Add content" }] } },
      { kind: "row", label: "Row", icon: Rows2, defaultProps: { items: [{ title: "Left block", body: "Content" }, { title: "Right block", body: "Content" }] } },
      { kind: "section", label: "Section", icon: PanelTop, defaultProps: { title: "Your next section", text: "Organize content into a clean section container." } },
    ],
  },
  {
    group: "Form",
    items: [
      { kind: "join-button", label: "Telegram Join", icon: Send, defaultProps: { label: "Join free Telegram", sublabel: "Request to join · Opens in Telegram", bgColor: "#ea580c", textColor: "#ffffff" } },
      { kind: "form", label: "Form", icon: ClipboardList, defaultProps: { title: "Stay in the loop", submitLabel: "Subscribe", action: "#" } },
      { kind: "form-input", label: "Form input", icon: TextCursorInput, defaultProps: { label: "Your answer", placeholder: "Enter your answer" } },
      { kind: "button", label: "Button", icon: MousePointerClick, defaultProps: { label: "Click here", href: "#", bgColor: "#18181b", textColor: "#ffffff" } },
      { kind: "checkbox", label: "Checkbox", icon: CheckSquare, defaultProps: { label: "I agree to receive these updates." } },
    ],
  },
  {
    group: "Social",
    items: [
      { kind: "social-links", label: "Social links", icon: Share2, defaultProps: { links: [{ label: "Telegram", url: "https://t.me" }, { label: "Instagram", url: "https://instagram.com" }] } },
      { kind: "survey", label: "Survey", icon: ListChecks, defaultProps: { question: "What would you like to learn?", options: ["Getting started", "Tools and techniques", "Advanced topics"] } },
      { kind: "questions", label: "Questions", icon: MessageCircleQuestion, defaultProps: { question: "Quick check before joining", options: ["Beginner", "Intermediate", "Pro"] } },
    ],
  },
  {
    group: "Other",
    items: [
      { kind: "countdown", label: "Countdown", icon: Timer, defaultProps: { minutes: 15 } },
      { kind: "menu", label: "Menu", icon: MenuIcon, defaultProps: { items: [{ label: "Home", href: "#home" }, { label: "About", href: "#about" }, { label: "Contact", href: "#contact" }] } },
      { kind: "divider", label: "Horizontal line", icon: Minus, defaultProps: {} },
      { kind: "raw-html", label: "Raw HTML", icon: Code2, defaultProps: { html: "<p>Custom safe HTML block</p>" } },
      { kind: "faq", label: "FAQ", icon: HelpCircle, defaultProps: { items: [{ q: "What is included?", a: "Full access to our community updates." }, { q: "How do I get started?", a: "Tap the Telegram Join button above." }] } },
    ],
  },
];

const BLOCK_PRESETS: { name: string; category: string; desc: string; blocks: { kind: EditorBlockKind; props: Record<string, unknown> }[] }[] = [
  {
    name: "Email signup",
    category: "Opt-in forms",
    desc: "Heading + email capture form",
    blocks: [
      { kind: "heading", props: { text: "Join our community", align: "center" } },
      { kind: "form", props: { title: "Stay in the loop", submitLabel: "Subscribe", action: "#" } },
    ],
  },
  {
    name: "Three benefits",
    category: "Features",
    desc: "3-column value propositions",
    blocks: [
      { kind: "heading", props: { text: "Why join us?", align: "center" } },
      { kind: "columns", props: { cols: 3, items: [{ title: "Learn together", body: "Daily insights and breakdowns." }, { title: "Useful updates", body: "Curated alerts without noise." }, { title: "Welcoming space", body: "Ask questions anytime." }] } },
    ],
  },
  {
    name: "Simple footer",
    category: "Page footers",
    desc: "Navigation links + copyright",
    blocks: [
      { kind: "divider", props: {} },
      { kind: "menu", props: { items: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Contact", href: "#contact" }] } },
      { kind: "text", props: { text: "© Your brand. All rights reserved.", align: "center", muted: true } },
    ],
  },
  {
    name: "Meet the team",
    category: "Team presentation",
    desc: "3-column team showcase",
    blocks: [
      { kind: "heading", props: { text: "Meet your team", align: "center" } },
      { kind: "columns", props: { cols: 3, items: [{ title: "Founder", body: "Strategy & Lead" }, { title: "Support", body: "Member onboarding" }, { title: "Community", body: "Daily moderation" }] } },
    ],
  },
  {
    name: "Welcome section",
    category: "Welcome",
    desc: "Hero intro + Telegram CTA",
    blocks: [
      { kind: "eyebrow", props: { text: "WELCOME", align: "center" } },
      { kind: "heading", props: { text: "Welcome to your next chapter", align: "center" } },
      { kind: "text", props: { text: "Tell your visitors what makes your community special.", align: "center" } },
      { kind: "join-button", props: { label: "Join free Telegram", sublabel: "Request to join · Opens in Telegram", bgColor: "#ea580c", textColor: "#ffffff" } },
    ],
  },
  {
    name: "Three plans",
    category: "Price plans",
    desc: "3-tier pricing comparison",
    blocks: [
      { kind: "heading", props: { text: "Choose your plan", align: "center" } },
      { kind: "columns", props: { cols: 3, items: [{ title: "Starter", body: "Core community access" }, { title: "Growth", body: "Weekly live sessions" }, { title: "Premium", body: "1-on-1 mentorship" }] } },
    ],
  },
  {
    name: "Brand header",
    category: "Page headers",
    desc: "Top navigation menu bar",
    blocks: [{ kind: "menu", props: { items: [{ label: "About", href: "#about" }, { label: "Features", href: "#features" }, { label: "Contact", href: "#contact" }] } }],
  },
  {
    name: "Customer quote",
    category: "Testimonials",
    desc: "Highlighted member review",
    blocks: [{ kind: "content-box", props: { title: "Verified Member Feedback", text: "“The daily breakdowns saved me hours every week and helped me stay disciplined.”" } }],
  },
  {
    name: "Contact section",
    category: "Contact forms",
    desc: "Direct message form",
    blocks: [{ kind: "form", props: { title: "Send us a message", submitLabel: "Send message", action: "#" } }],
  },
];

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const [page, setPage] = useState<PageData | null>(null);
  const [name, setName] = useState("");
  const [blocks, setBlocks] = useState<EditorBlock[]>([]);
  const [past, setPast] = useState<EditorBlock[][]>([]);
  const [future, setFuture] = useState<EditorBlock[][]>([]);

  const [leftTab, setLeftTab] = useState<"build" | "layers" | "media">("build");
  const [buildSubTab, setBuildSubTab] = useState<"elements" | "blocks">("elements");
  const [inspectorTab, setInspectorTab] = useState<"content" | "style" | "advanced">("content");
  const [outlines, setOutlines] = useState(false);

  const [mediaAssets, setMediaAssets] = useState<{ id: string; filename: string; url: string }[]>([]);
  const [settings, setSettings] = useState<PageSettings>(DEFAULT_PAGE_SETTINGS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [saveState, setSaveState] = useState("All changes saved");
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  // Modals
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);

  // Tracking form
  const [connections, setConnections] = useState<ConnectionItem[]>([]);
  const [trackingMode, setTrackingMode] = useState<"NONE" | "PIXEL" | "TELEGRAM">("NONE");
  const [pixelId, setPixelId] = useState("");
  const [connectionId, setConnectionId] = useState("");
  const [instantRedirect, setInstantRedirect] = useState(false);
  const [allowMetaTools, setAllowMetaTools] = useState(false);

  // History & Custom Domain
  const [versions, setVersions] = useState<{ id: string; versionNum: number; createdAt: string }[]>([]);
  const [customHost, setCustomHost] = useState("");
  const [domainInfo, setDomainInfo] = useState<{
    host: string;
    status: string;
    records: { type: string; purpose: string; name: string; value: string }[];
  } | null>(null);
  const [domainLocked, setDomainLocked] = useState(false);

  function commitBlocks(next: EditorBlock[]) {
    setPast((p) => [...p.slice(-29), blocks]);
    setFuture([]);
    setBlocks(next);
    setSaveState("Unsaved changes");
  }

  function handleUndo() {
    if (!past.length) return;
    const prev = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [blocks, ...f]);
    setBlocks(prev);
    setSaveState("Unsaved changes");
  }

  function handleRedo() {
    if (!future.length) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p, blocks]);
    setBlocks(next);
    setSaveState("Unsaved changes");
  }

  async function loadMedia() {
    const res = await apiFetch<{ assets: { id: string; filename: string; url: string }[] }>("/api/media");
    setMediaAssets(res.assets);
  }

  async function uploadMediaFile(file: File) {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/media", { method: "POST", credentials: "same-origin", body: form });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Upload failed", "error");
      return;
    }
    await loadMedia();
    toast("Image uploaded to Media Library.", "success");
  }

  async function loadAll() {
    const me = await apiFetch<{ user: unknown; csrf: string | null }>("/api/me");
    if (!me.user) {
      router.replace("/login");
      return;
    }
    if (me.csrf) setClientCsrf(me.csrf);

    const res = await apiFetch<{ page: PageData }>(`/api/pages/${id}`);
    const p = res.page;
    setPage(p);
    setName(p.name);
    const blks = Array.isArray(p.blocksJson) ? p.blocksJson : [];
    setBlocks(blks);
    setSettings({ ...DEFAULT_PAGE_SETTINGS, ...(p.pageSettings || {}) });
    setSelectedId(blks[0]?.id || null);
    setTrackingMode(p.trackingMode);
    setPixelId(p.pixelId || "");
    setConnectionId(p.connectionId || "");
    setInstantRedirect(p.instantRedirect);
    setAllowMetaTools(p.allowMetaTools);
  }

  useEffect(() => {
    loadAll().catch(() => router.replace("/pages"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSave(overrides?: Partial<{
    trackingMode: "NONE" | "PIXEL" | "TELEGRAM";
    pixelId: string;
    connectionId: string;
    instantRedirect: boolean;
    allowMetaTools: boolean;
  }>) {
    setSaveState("Saving...");
    const res = await apiFetch<{ page: PageData }>(`/api/pages/${id}`, {
      method: "PUT",
      body: {
        name,
        blocks,
        pageSettings: settings,
        trackingMode: overrides?.trackingMode ?? trackingMode,
        pixelId: overrides?.pixelId ?? pixelId,
        connectionId: overrides?.connectionId ?? connectionId,
        instantRedirect: overrides?.instantRedirect ?? instantRedirect,
        allowMetaTools: overrides?.allowMetaTools ?? allowMetaTools,
      },
    });
    setPage(res.page);
    setSaveState("All changes saved");
  }

  async function handlePublish() {
    try {
      await handleSave();
      const res = await apiFetch<{ url: string }>(`/api/pages/${id}/publish`, { method: "POST" });
      setPublishedUrl(res.url);
      if (page) setPage({ ...page, status: "PUBLISHED" });
      toast("Page published!", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Publish failed", "error");
    }
  }

  async function openTracking() {
    const res = await apiFetch<{ connections: ConnectionItem[] }>("/api/connections");
    setConnections(res.connections);
    setTrackingOpen(true);
  }

  async function saveTracking(e: React.FormEvent) {
    e.preventDefault();
    try {
      await handleSave({ trackingMode, pixelId, connectionId, instantRedirect, allowMetaTools });
      setTrackingOpen(false);
      toast("Tracking settings saved. Publish to apply live.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save tracking", "error");
    }
  }

  async function openHistory() {
    const res = await apiFetch<{ versions: { id: string; versionNum: number; createdAt: string }[] }>(
      `/api/pages/${id}/versions`,
    );
    setVersions(res.versions);
    setHistoryOpen(true);
  }

  async function restoreVersion(versionId: string) {
    await apiFetch(`/api/pages/${id}/restore`, { method: "POST", body: { versionId } });
    setHistoryOpen(false);
    await loadAll();
    toast("Version restored to draft.", "success");
  }

  async function openSettingsModal() {
    const dom = await apiFetch<{ domain: typeof domainInfo; locked: boolean }>(`/api/pages/${id}/domain`);
    setDomainInfo(dom.domain);
    setDomainLocked(dom.locked);
    setSettingsOpen(true);
  }

  async function addCustomDomain() {
    try {
      const res = await apiFetch<{ domain: typeof domainInfo }>(`/api/pages/${id}/domain`, {
        method: "POST",
        body: { host: customHost },
      });
      setDomainInfo(res.domain);
      toast("Domain added. Configure DNS records below.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to add domain", "error");
    }
  }

  function addBlock(kind: EditorBlockKind, defaultProps: Record<string, unknown>) {
    const normalizedKind: EditorBlockKind = (kind as string) === "headline" ? "heading" : kind;
    const newBlk: EditorBlock = {
      id: `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      kind: normalizedKind,
      props: JSON.parse(JSON.stringify(defaultProps)),
    };
    commitBlocks([...blocks, newBlk]);
    setSelectedId(newBlk.id);
  }

  function addPreset(preset: (typeof BLOCK_PRESETS)[number]) {
    const added: EditorBlock[] = preset.blocks.map((b, i) => ({
      id: `blk-${Date.now().toString(36)}-${i}`,
      kind: b.kind,
      props: JSON.parse(JSON.stringify(b.props)),
    }));
    commitBlocks([...blocks, ...added]);
    if (added[0]) setSelectedId(added[0].id);
    toast(`Added "${preset.name}" section.`, "success");
  }

  function updateBlockProps(blockId: string, patch: Record<string, unknown>) {
    commitBlocks(blocks.map((b) => (b.id === blockId ? { ...b, props: { ...b.props, ...patch } } : b)));
  }

  function moveBlock(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    commitBlocks(copy);
  }

  function duplicateBlock(index: number) {
    const src = blocks[index];
    if (!src) return;
    const dup: EditorBlock = {
      id: `blk-${Date.now().toString(36)}-dup`,
      kind: src.kind,
      props: JSON.parse(JSON.stringify(src.props)),
    };
    const copy = [...blocks];
    copy.splice(index + 1, 0, dup);
    commitBlocks(copy);
    setSelectedId(dup.id);
  }

  function removeBlock(blockId: string) {
    commitBlocks(blocks.filter((b) => b.id !== blockId));
    if (selectedId === blockId) setSelectedId(null);
  }

  if (!page) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--pp-bg)] text-sm text-[var(--pp-muted)]">
        Loading studio...
      </div>
    );
  }

  const selectedIndex = blocks.findIndex((b) => b.id === selectedId);
  const selectedBlock = selectedIndex >= 0 ? blocks[selectedIndex] : null;
  const renderedPreview = renderBlocksToHtml(blocks, settings);
  const previewSrcDoc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${renderedPreview.css}</style></head><body>${renderedPreview.html}</body></html>`;

  return (
    <div className="flex h-screen flex-col bg-[var(--pp-bg)] text-[var(--pp-ink)]">
      {/* Studio Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--pp-border)] bg-[var(--pp-surface)] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link href="/pages" className="rounded-lg p-1.5 text-[var(--pp-muted)] hover:bg-[var(--pp-surface-subtle)] hover:text-[var(--pp-ink)]">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <BrandLogo className="hidden sm:inline-flex" />
          <div className="h-4 w-px bg-[var(--pp-border)]" />
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSaveState("Unsaved changes");
            }}
            className="rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold outline-none hover:border-[var(--pp-border)] focus:border-[var(--pp-accent)] focus:bg-[var(--pp-surface)]"
          />
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
              page.status === "PUBLISHED"
                ? "bg-[var(--pp-success-soft)] text-[var(--pp-success)]"
                : "bg-[var(--pp-surface-subtle)] text-[var(--pp-muted)] ring-1 ring-[var(--pp-border)]"
            }`}
          >
            {page.status === "PUBLISHED" ? "Live" : "Draft"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs text-[var(--pp-muted)]">{saveState}</span>
          <button
            type="button"
            onClick={openSettingsModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
          >
            <Settings className="h-3.5 w-3.5" /> Page settings
          </button>
          <button
            type="button"
            onClick={openHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
          >
            <History className="h-3.5 w-3.5" /> History
          </button>
          <button
            type="button"
            onClick={openTracking}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pp-accent-border)] bg-[var(--pp-accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--pp-accent)]"
          >
            <Zap className="h-3.5 w-3.5" /> Tracking
          </button>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </button>
          <button
            type="button"
            onClick={() => handleSave().then(() => toast("Draft saved.", "success"))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
          >
            <Save className="h-3.5 w-3.5" /> Save
          </button>
          <button
            type="button"
            onClick={handlePublish}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pp-accent)] px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[var(--pp-accent-hover)]"
          >
            <Rocket className="h-3.5 w-3.5" /> Publish ↗
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Studio Sidebar */}
        <aside className="flex w-72 shrink-0 flex-col border-r border-[var(--pp-border)] bg-[var(--pp-surface)]">
          <div className="border-b border-[var(--pp-border)] px-5 pt-4 pb-3">
            <h2 className="text-sm font-bold text-[var(--pp-ink)]">Build your page</h2>
            <p className="mt-0.5 text-[11px] text-[var(--pp-muted)]">Click an element to add it to the canvas.</p>
          </div>

          <div className="grid grid-cols-3 border-b border-[var(--pp-border)] text-xs font-semibold">
            {(["build", "layers", "media"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setLeftTab(t);
                  if (t === "media") loadMedia().catch(() => {});
                }}
                className={`border-b-2 py-2.5 capitalize transition ${
                  leftTab === t
                    ? "border-[var(--pp-accent)] text-[var(--pp-accent)]"
                    : "border-transparent text-[var(--pp-muted)] hover:text-[var(--pp-ink)]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {leftTab === "build" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setBuildSubTab("elements")}
                    className={`rounded-md py-1.5 transition ${
                      buildSubTab === "elements" ? "bg-[var(--pp-surface)] text-[var(--pp-ink)] shadow-xs" : "text-[var(--pp-muted)]"
                    }`}
                  >
                    Elements
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuildSubTab("blocks")}
                    className={`rounded-md py-1.5 transition ${
                      buildSubTab === "blocks" ? "bg-[var(--pp-surface)] text-[var(--pp-ink)] shadow-xs" : "text-[var(--pp-muted)]"
                    }`}
                  >
                    Blocks
                  </button>
                </div>

                {buildSubTab === "elements" ? (
                  <div className="space-y-5">
                    {ELEMENT_GROUPS.map((grp) => (
                      <div key={grp.group}>
                        <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--pp-muted)]">
                          {grp.group}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {grp.items.map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.label}
                                type="button"
                                onClick={() => addBlock(item.kind, item.defaultProps)}
                                className="flex flex-col items-center justify-center rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface)] px-2 py-3.5 text-center transition hover:border-[var(--pp-accent)] hover:bg-[var(--pp-accent-soft)]"
                              >
                                <Icon className="mb-1.5 h-4 w-4 text-[var(--pp-ink-secondary)]" />
                                <span className="text-[11px] font-semibold text-[var(--pp-ink-secondary)]">
                                  {item.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {BLOCK_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => addPreset(preset)}
                        className="flex w-full items-start gap-3 rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-3 text-left transition hover:border-[var(--pp-accent)] hover:bg-[var(--pp-accent-soft)]"
                      >
                        <LayoutTemplate className="mt-0.5 h-4 w-4 shrink-0 text-[var(--pp-accent)]" />
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--pp-muted)]">
                            {preset.category}
                          </div>
                          <div className="text-xs font-bold text-[var(--pp-ink)]">{preset.name}</div>
                          <div className="mt-0.5 text-[11px] text-[var(--pp-muted)]">{preset.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {leftTab === "layers" && (
              <div className="space-y-1.5">
                {blocks.map((b, i) => (
                  <div
                    key={b.id}
                    draggable
                    onDragStart={() => setDragIdx(i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIdx === null || dragIdx === i) return;
                      moveBlock(dragIdx, i - dragIdx);
                      setDragIdx(null);
                    }}
                    onClick={() => setSelectedId(b.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-xs ${
                      selectedId === b.id
                        ? "border-[var(--pp-accent)] bg-[var(--pp-accent-soft)] font-semibold text-[var(--pp-ink)]"
                        : "border-[var(--pp-border)]"
                    }`}
                  >
                    <span className="truncate capitalize">{b.kind.replace("-", " ")}</span>
                    <div className="flex items-center gap-0.5">
                      <button type="button" onClick={(e) => { e.stopPropagation(); moveBlock(i, -1); }} className="p-0.5 text-[var(--pp-muted)] hover:text-[var(--pp-ink)]">
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); moveBlock(i, 1); }} className="p-0.5 text-[var(--pp-muted)] hover:text-[var(--pp-ink)]">
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); removeBlock(b.id); }} className="p-0.5 text-[var(--pp-muted)] hover:text-[var(--pp-danger)]">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {leftTab === "media" && (
              <div className="space-y-3">
                <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--pp-accent)] bg-[var(--pp-accent-soft)] py-3.5 text-xs font-semibold text-[var(--pp-accent)]">
                  <ImagePlus className="h-4 w-4" />
                  <span>Upload Image (max 5MB)</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadMediaFile(f);
                    }}
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {mediaAssets.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => addBlock("image", { src: a.url, alt: a.filename })}
                      className="overflow-hidden rounded-lg border border-[var(--pp-border)] p-1 text-left hover:border-[var(--pp-accent)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={a.url} alt={a.filename} className="h-16 w-full rounded object-cover" />
                      <div className="mt-1 truncate text-[10px] text-[var(--pp-muted)]">{a.filename}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Center Responsive Canvas */}
        <section className="flex flex-1 flex-col overflow-hidden bg-[var(--pp-bg)]">
          <div className="flex items-center justify-between border-b border-[var(--pp-border)] bg-[var(--pp-surface)] px-4 py-2">
            <div className="inline-flex rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-0.5">
              {[
                { id: "desktop" as const, label: "Desktop", icon: Monitor },
                { id: "tablet" as const, label: "Tablet", icon: Tablet },
                { id: "mobile" as const, label: "Mobile", icon: Smartphone },
              ].map((d) => {
                const Icon = d.icon;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDevice(d.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                      device === d.id
                        ? "bg-[var(--pp-surface)] text-[var(--pp-ink)] shadow-xs"
                        : "text-[var(--pp-muted)] hover:text-[var(--pp-ink)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {d.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--pp-muted)]">
              <button
                type="button"
                disabled={!past.length}
                onClick={handleUndo}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 hover:bg-[var(--pp-surface-subtle)] disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" /> Undo
              </button>
              <button
                type="button"
                disabled={!future.length}
                onClick={handleRedo}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 hover:bg-[var(--pp-surface-subtle)] disabled:opacity-40"
              >
                <Redo2 className="h-3.5 w-3.5" /> Redo
              </button>
              <button
                type="button"
                onClick={() => setOutlines(!outlines)}
                className={`rounded-lg px-2.5 py-1 ${
                  outlines ? "bg-[var(--pp-accent-soft)] text-[var(--pp-accent)] ring-1 ring-[var(--pp-accent-border)]" : "hover:bg-[var(--pp-surface-subtle)]"
                }`}
              >
                Outlines
              </button>
            </div>
          </div>

          <div className="flex flex-1 justify-center overflow-y-auto p-6">
            <div
              className="min-h-[640px] w-full rounded-xl border border-[var(--pp-border)] shadow-sm transition-all"
              style={{
                maxWidth: device === "mobile" ? "390px" : device === "tablet" ? "768px" : "100%",
                background:
                  settings.backgroundMode === "gradient"
                    ? `linear-gradient(${settings.bgGradAngle}deg, ${settings.bgGradColor1}, ${settings.bgGradColor2})`
                    : settings.backgroundColor,
                color: settings.textColor,
              }}
            >
              <div className="mx-auto max-w-2xl space-y-3 p-10">
                {blocks.map((b, idx) => {
                  const isSel = selectedId === b.id;
                  const align = String(b.props.align || "center");
                  return (
                    <div
                      key={b.id}
                      onClick={() => setSelectedId(b.id)}
                      className={`group relative cursor-pointer rounded-lg p-2 transition ${
                        isSel
                          ? "ring-2 ring-[var(--pp-accent)]"
                          : outlines
                            ? "border border-dashed border-slate-300 hover:ring-1 hover:ring-[var(--pp-accent-border)]"
                            : "hover:ring-1 hover:ring-[var(--pp-accent-border)]"
                      }`}
                      style={{ textAlign: align as "left" | "center" | "right" }}
                    >
                      {isSel && (
                        <div className="absolute -bottom-8 right-2 z-20 flex items-center gap-1 rounded-lg bg-[var(--pp-accent)] px-1.5 py-1 text-white shadow-lg">
                          <button type="button" onClick={(e) => { e.stopPropagation(); moveBlock(idx, -1); }} title="Move up" className="rounded p-1 hover:bg-black/15">
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); moveBlock(idx, 1); }} title="Move down" className="rounded p-1 hover:bg-black/15">
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); duplicateBlock(idx); }} title="Duplicate" className="rounded p-1 hover:bg-black/15">
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); removeBlock(b.id); }} title="Delete" className="rounded p-1 hover:bg-red-600">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      {b.kind === "eyebrow" && <div className="text-xs font-bold uppercase tracking-widest opacity-80">{String(b.props.text || "")}</div>}
                      {b.kind === "heading" && <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{String(b.props.text || "")}</h1>}
                      {b.kind === "text" && <p className={b.props.muted ? "text-xs opacity-60" : "text-base leading-relaxed opacity-80"}>{String(b.props.text || "")}</p>}
                      {b.kind === "content-box" && (
                        <div className="rounded-xl border border-black/10 bg-white/85 p-5 text-left text-slate-900">
                          <div className="font-bold">{String(b.props.title || "Content Box")}</div>
                          <div className="mt-1 text-xs opacity-80">{String(b.props.text || "")}</div>
                        </div>
                      )}
                      {b.kind === "bullets" && (
                        <ul className="mx-auto max-w-md space-y-2 text-left text-sm">
                          {(Array.isArray(b.props.items) ? b.props.items : []).map((it, i2) => (
                            <li key={i2} className="rounded-lg bg-black/5 px-3 py-2 font-medium">✓ {String(it)}</li>
                          ))}
                        </ul>
                      )}
                      {(b.kind === "join-button" || b.kind === "button") && (
                        <div className="py-2">
                          <span
                            className="inline-flex flex-col items-center rounded-xl px-8 py-3.5 text-sm font-bold shadow-sm"
                            style={{ backgroundColor: String(b.props.bgColor || "#ea580c"), color: String(b.props.textColor || "#ffffff") }}
                          >
                            <span>{String(b.props.label || "Join free Telegram")} →</span>
                            {Boolean(b.props.sublabel) && <span className="mt-0.5 text-[10px] font-medium opacity-80">{String(b.props.sublabel)}</span>}
                          </span>
                        </div>
                      )}
                      {(b.kind === "columns" || b.kind === "row") && (
                        <div className="grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-3">
                          {(Array.isArray(b.props.items) ? (b.props.items as { title: string; body: string }[]) : []).map((col, ci) => (
                            <div key={ci} className="rounded-xl border border-black/10 bg-white/75 p-4 text-slate-900">
                              <div className="text-xs font-bold">{col.title}</div>
                              <div className="mt-1 text-[11px] opacity-75">{col.body}</div>
                            </div>
                          ))}
                        </div>
                      )}
                      {b.kind === "section" && (
                        <div className="rounded-xl border border-black/10 bg-white/75 p-6 text-left text-slate-900">
                          <div className="text-base font-bold">{String(b.props.title || "Section")}</div>
                          <div className="mt-1 text-xs opacity-75">{String(b.props.text || "")}</div>
                        </div>
                      )}
                      {b.kind === "form" && (
                        <div className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-5 text-left text-slate-900">
                          <div className="text-sm font-bold">{String(b.props.title || "Form")}</div>
                          <div className="mt-2 rounded-lg border px-3 py-2 text-xs text-slate-400">Name</div>
                          <div className="mt-2 rounded-lg border px-3 py-2 text-xs text-slate-400">Email address</div>
                          <div className="mt-3 rounded-lg bg-[#EA580C] py-2 text-center text-xs font-bold text-white">{String(b.props.submitLabel || "Submit")}</div>
                        </div>
                      )}
                      {b.kind === "form-input" && (
                        <div className="mx-auto max-w-sm text-left">
                          <div className="text-xs font-semibold">{String(b.props.label || "Input")}</div>
                          <div className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-400">{String(b.props.placeholder || "Enter answer")}</div>
                        </div>
                      )}
                      {b.kind === "checkbox" && (
                        <div className="inline-flex items-center gap-2 text-xs">
                          <input type="checkbox" readOnly /> <span>{String(b.props.label || "")}</span>
                        </div>
                      )}
                      {(b.kind === "survey" || b.kind === "questions") && (
                        <div className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-4 text-left text-slate-900">
                          <div className="text-xs font-bold">{String(b.props.question || "Question")}</div>
                          <div className="mt-2 space-y-1 text-xs">
                            {(Array.isArray(b.props.options) ? (b.props.options as string[]) : []).map((o, oi) => (
                              <div key={oi} className="flex items-center gap-2"><input type="radio" readOnly /> {o}</div>
                            ))}
                          </div>
                        </div>
                      )}
                      {(b.kind === "menu" || b.kind === "social-links") && (
                        <div className="flex flex-wrap justify-center gap-5 text-xs font-semibold underline">
                          {(Array.isArray(b.props.items || b.props.links) ? ((b.props.items || b.props.links) as { label: string }[]) : []).map((m, mi) => (
                            <span key={mi}>{m.label}</span>
                          ))}
                        </div>
                      )}
                      {b.kind === "carousel" && (
                        <div className="flex gap-3 overflow-x-auto py-2 text-xs">
                          {(Array.isArray(b.props.slides) ? (b.props.slides as string[]) : []).map((s, si) => (
                            <div key={si} className="min-w-[200px] rounded-xl border border-black/10 bg-white/80 p-4 font-semibold text-slate-900">{s}</div>
                          ))}
                        </div>
                      )}
                      {b.kind === "video" && <div className="rounded-xl border border-dashed border-slate-300 p-6 text-xs opacity-70">{b.props.src ? `Video: ${String(b.props.src)}` : "Set Video URL in inspector"}</div>}
                      {b.kind === "audio" && <div className="rounded-xl border border-dashed border-slate-300 p-4 text-xs opacity-70">{b.props.src ? `Audio: ${String(b.props.src)}` : "Set Audio URL in inspector"}</div>}
                      {b.kind === "icon" && <div className="text-3xl font-bold">{String(b.props.label || "★")}</div>}
                      {b.kind === "raw-html" && <div className="rounded-xl border border-dashed border-slate-300 p-3 font-mono text-[11px]">{String(b.props.html || "")}</div>}
                      {b.kind === "countdown" && (
                        <div className="inline-flex gap-3 rounded-xl bg-black/5 px-5 py-3 text-lg font-extrabold tabular-nums">
                          <span>{String(b.props.minutes || 15).padStart(2, "0")}m</span> : <span>00s</span>
                        </div>
                      )}
                      {b.kind === "faq" && (
                        <div className="space-y-2 text-left text-sm">
                          {(Array.isArray(b.props.items) ? (b.props.items as { q: string; a: string }[]) : []).map((it, i2) => (
                            <div key={i2} className="rounded-lg border border-black/10 p-3">
                              <div className="font-semibold">{it.q}</div>
                              <div className="mt-1 text-xs opacity-75">{it.a}</div>
                            </div>
                          ))}
                        </div>
                      )}
                      {b.kind === "image" && (
                        <div className="rounded-xl border border-dashed border-slate-300 p-4 text-xs opacity-70">
                          {b.props.src ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={String(b.props.src)} alt={String(b.props.alt || "")} className="mx-auto max-h-60 rounded-lg" />
                          ) : (
                            "Select an image from Media or paste an HTTPS URL in the inspector"
                          )}
                        </div>
                      )}
                      {b.kind === "divider" && <hr className="border-slate-300/60" />}
                      {b.kind === "spacer" && <div style={{ height: `${Number(b.props.height || 24)}px` }} />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Right Studio Inspector */}
        <aside className="flex w-80 shrink-0 flex-col border-l border-[var(--pp-border)] bg-[var(--pp-surface)]">
          <div className="border-b border-[var(--pp-border)] px-5 pt-4 pb-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--pp-muted)]">Selected Element</div>
            <h3 className="mt-0.5 text-base font-bold capitalize text-[var(--pp-ink)]">
              {selectedBlock ? selectedBlock.kind.replace("-", " ") : "Page Canvas"}
            </h3>
            <p className="text-[11px] text-[var(--pp-muted)]">Changes appear on your page immediately.</p>
          </div>

          <div className="grid grid-cols-3 border-b border-[var(--pp-border)] text-xs font-semibold">
            {(["content", "style", "advanced"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setInspectorTab(t)}
                className={`border-b-2 py-2.5 capitalize transition ${
                  inspectorTab === t
                    ? "border-[var(--pp-accent)] text-[var(--pp-accent)]"
                    : "border-transparent text-[var(--pp-muted)] hover:text-[var(--pp-ink)]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 text-xs">
            {selectedBlock ? (
              <>
                {inspectorTab === "content" && (
                  <div className="space-y-4">
                    {"title" in selectedBlock.props && (
                      <div>
                        <label className="mb-1.5 block font-semibold">Title</label>
                        <input
                          value={String(selectedBlock.props.title || "")}
                          onChange={(e) => updateBlockProps(selectedBlock.id, { title: e.target.value })}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5 outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                    )}
                    {"text" in selectedBlock.props && (
                      <div>
                        <label className="mb-1.5 block font-semibold">Text</label>
                        <textarea
                          rows={4}
                          value={String(selectedBlock.props.text || "")}
                          onChange={(e) => updateBlockProps(selectedBlock.id, { text: e.target.value })}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5 outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                    )}
                    {"question" in selectedBlock.props && (
                      <div>
                        <label className="mb-1.5 block font-semibold">Question</label>
                        <input
                          value={String(selectedBlock.props.question || "")}
                          onChange={(e) => updateBlockProps(selectedBlock.id, { question: e.target.value })}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5 outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                    )}
                    {"label" in selectedBlock.props && (
                      <div>
                        <label className="mb-1.5 block font-semibold">Label</label>
                        <input
                          value={String(selectedBlock.props.label || "")}
                          onChange={(e) => updateBlockProps(selectedBlock.id, { label: e.target.value })}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5 outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                    )}
                    {"sublabel" in selectedBlock.props && (
                      <div>
                        <label className="mb-1.5 block font-semibold">Sublabel</label>
                        <input
                          value={String(selectedBlock.props.sublabel || "")}
                          onChange={(e) => updateBlockProps(selectedBlock.id, { sublabel: e.target.value })}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5 outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                    )}
                    {"src" in selectedBlock.props && (
                      <div>
                        <label className="mb-1.5 block font-semibold">Media URL</label>
                        <input
                          value={String(selectedBlock.props.src || "")}
                          onChange={(e) => updateBlockProps(selectedBlock.id, { src: e.target.value })}
                          placeholder="https://..."
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5 outline-none focus:border-[var(--pp-accent)]"
                        />
                      </div>
                    )}
                    {"html" in selectedBlock.props && (
                      <div>
                        <label className="mb-1.5 block font-semibold">Safe HTML</label>
                        <textarea
                          rows={4}
                          value={String(selectedBlock.props.html || "")}
                          onChange={(e) => updateBlockProps(selectedBlock.id, { html: e.target.value })}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5 font-mono text-[11px]"
                        />
                      </div>
                    )}
                    {selectedBlock.kind === "bullets" && (
                      <div>
                        <label className="mb-1.5 block font-semibold">Items (one per line)</label>
                        <textarea
                          rows={5}
                          value={(Array.isArray(selectedBlock.props.items) ? selectedBlock.props.items : []).join("\n")}
                          onChange={(e) => updateBlockProps(selectedBlock.id, { items: e.target.value.split("\n").filter(Boolean) })}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5"
                        />
                      </div>
                    )}
                    {selectedBlock.kind === "countdown" && (
                      <div>
                        <label className="mb-1.5 block font-semibold">Evergreen Minutes</label>
                        <input
                          type="number"
                          min={1}
                          max={120}
                          value={Number(selectedBlock.props.minutes || 15)}
                          onChange={(e) => updateBlockProps(selectedBlock.id, { minutes: Number(e.target.value) })}
                          className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5"
                        />
                      </div>
                    )}
                  </div>
                )}

                {inspectorTab === "style" && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block font-semibold">Alignment</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: "left", icon: AlignLeft },
                          { id: "center", icon: AlignCenter },
                          { id: "right", icon: AlignRight },
                        ].map((a) => {
                          const Icon = a.icon;
                          const active = (selectedBlock.props.align || "center") === a.id;
                          return (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => updateBlockProps(selectedBlock.id, { align: a.id })}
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

                    {(selectedBlock.kind === "join-button" || selectedBlock.kind === "button") && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block font-semibold">Button Color</label>
                          <input
                            type="color"
                            value={String(selectedBlock.props.bgColor || "#ea580c")}
                            onChange={(e) => updateBlockProps(selectedBlock.id, { bgColor: e.target.value })}
                            className="h-9 w-full rounded-lg border border-[var(--pp-border)]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-semibold">Text Color</label>
                          <input
                            type="color"
                            value={String(selectedBlock.props.textColor || "#ffffff")}
                            onChange={(e) => updateBlockProps(selectedBlock.id, { textColor: e.target.value })}
                            className="h-9 w-full rounded-lg border border-[var(--pp-border)]"
                          />
                        </div>
                      </div>
                    )}

                    <div className="border-t border-[var(--pp-border)] pt-4">
                      <div className="mb-2 font-bold text-[var(--pp-muted)]">Page Canvas Colors</div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block font-semibold">Background</label>
                          <input
                            type="color"
                            value={settings.backgroundColor}
                            onChange={(e) => {
                              setSettings({ ...settings, backgroundColor: e.target.value });
                              setSaveState("Unsaved changes");
                            }}
                            className="h-9 w-full rounded-lg border border-[var(--pp-border)]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-semibold">Text</label>
                          <input
                            type="color"
                            value={settings.textColor}
                            onChange={(e) => {
                              setSettings({ ...settings, textColor: e.target.value, headingColor: e.target.value });
                              setSaveState("Unsaved changes");
                            }}
                            className="h-9 w-full rounded-lg border border-[var(--pp-border)]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {inspectorTab === "advanced" && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block font-semibold">Element ID</label>
                      <input
                        readOnly
                        value={selectedBlock.id}
                        className="w-full rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-2.5 font-mono text-[11px] text-[var(--pp-muted)]"
                      />
                    </div>
                    {selectedBlock.kind === "text" && (
                      <label className="flex items-center justify-between rounded-xl border border-[var(--pp-border)] p-3">
                        <span className="font-semibold">Muted disclaimer style</span>
                        <input
                          type="checkbox"
                          checked={Boolean(selectedBlock.props.muted)}
                          onChange={(e) => updateBlockProps(selectedBlock.id, { muted: e.target.checked })}
                        />
                      </label>
                    )}
                  </div>
                )}

                <div className="mt-6 grid grid-cols-2 gap-2 border-t border-[var(--pp-border)] pt-4">
                  <button
                    type="button"
                    onClick={() => duplicateBlock(selectedIndex)}
                    className="rounded-lg border border-[var(--pp-border)] py-2 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
                  >
                    Duplicate element
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(selectedBlock.id)}
                    className="rounded-lg border border-red-200 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Delete element
                  </button>
                </div>
              </>
            ) : (
              <p className="text-[var(--pp-muted)]">Select any element on the canvas to inspect and edit it.</p>
            )}
          </div>
        </aside>
      </div>

      {/* Modals (Tracking, Page Settings, History, Preview, Published) */}
      {trackingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Page Tracking Settings</h2>
              <button type="button" onClick={() => setTrackingOpen(false)}>
                <X className="h-5 w-5 text-[var(--pp-muted)]" />
              </button>
            </div>
            <form onSubmit={saveTracking} className="space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-semibold">Tracking Method</label>
                <select
                  value={trackingMode}
                  onChange={(e) => setTrackingMode(e.target.value as "NONE" | "PIXEL" | "TELEGRAM")}
                  className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5"
                >
                  <option value="NONE">No tracking</option>
                  <option value="PIXEL">Normal — Meta Pixel (PageView only)</option>
                  <option value="TELEGRAM">Smart Tracking — Verified Telegram + Meta CAPI</option>
                </select>
              </div>
              {trackingMode === "PIXEL" && (
                <div>
                  <label className="mb-1 block font-semibold">Meta Pixel ID</label>
                  <input value={pixelId} onChange={(e) => setPixelId(e.target.value)} placeholder="123456789012345" className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
                </div>
              )}
              {trackingMode === "TELEGRAM" && (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block font-semibold">Connected Telegram Channel</label>
                    <select value={connectionId} onChange={(e) => setConnectionId(e.target.value)} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5">
                      <option value="">Select a channel...</option>
                      {connections.map((c) => (
                        <option key={c.id} value={c.id}>{c.label} · {c.conversionEvent} {c.testEventCode ? "· TEST" : ""}</option>
                      ))}
                    </select>
                  </div>
                  <label className="flex items-center justify-between rounded-xl border border-[var(--pp-border)] p-3">
                    <span><strong>Instant Telegram Redirect</strong><span className="block text-[11px] text-[var(--pp-muted)]">Mint invite link &amp; redirect immediately</span></span>
                    <input type="checkbox" checked={instantRedirect} onChange={(e) => setInstantRedirect(e.target.checked)} />
                  </label>
                </div>
              )}
              <label className="flex items-center justify-between rounded-xl border border-[var(--pp-border)] p-3">
                <span><strong>Allow Meta Event Setup Tool</strong><span className="block text-[11px] text-[var(--pp-muted)]">Keep OFF to prevent double-counting clicks</span></span>
                <input type="checkbox" checked={allowMetaTools} onChange={(e) => setAllowMetaTools(e.target.checked)} />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setTrackingOpen(false)} className="rounded-lg border border-[var(--pp-border)] px-4 py-2 font-semibold">Cancel</button>
                <button type="submit" className="rounded-lg bg-[var(--pp-accent)] px-4 py-2 font-bold text-white">Save Tracking</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Page Settings &amp; Custom Domain</h2>
              <button type="button" onClick={() => setSettingsOpen(false)}><X className="h-5 w-5 text-[var(--pp-muted)]" /></button>
            </div>
            <div className="space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-semibold">SEO Title</label>
                <input value={settings.seoTitle} onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
              </div>
              <div>
                <label className="mb-1 block font-semibold">SEO Description</label>
                <textarea rows={2} value={settings.seoDescription} onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
              </div>
              <div className="border-t border-[var(--pp-border)] pt-4">
                <div className="font-bold">Custom Domain &amp; SSL</div>
                {domainLocked ? (
                  <p className="mt-1 text-[var(--pp-muted)]">Custom domains require Starter plan or higher.</p>
                ) : domainInfo ? (
                  <div className="mt-2 space-y-2 rounded-xl border border-[var(--pp-border)] p-3">
                    <div className="font-semibold">{domainInfo.host} · <span className="text-[var(--pp-accent)]">{domainInfo.status}</span></div>
                    {domainInfo.records.map((r, idx) => (
                      <div key={idx} className="rounded bg-[var(--pp-surface-subtle)] p-2 font-mono text-[11px]">{r.type} | {r.name} → {r.value}</div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2 flex gap-2">
                    <input value={customHost} onChange={(e) => setCustomHost(e.target.value)} placeholder="offer.yourbrand.com" className="flex-1 rounded-lg border border-[var(--pp-border-strong)] p-2" />
                    <button type="button" onClick={addCustomDomain} className="rounded-lg bg-[var(--pp-accent)] px-3 py-2 font-bold text-white">Connect</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {historyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Published Versions</h2>
              <button type="button" onClick={() => setHistoryOpen(false)}><X className="h-5 w-5 text-[var(--pp-muted)]" /></button>
            </div>
            {versions.length === 0 ? (
              <p className="text-xs text-[var(--pp-muted)]">No published versions yet.</p>
            ) : (
              <div className="space-y-2">
                {versions.map((v) => (
                  <div key={v.id} className="flex items-center justify-between rounded-xl border border-[var(--pp-border)] p-3 text-xs">
                    <span><strong>v{v.versionNum}</strong> · {new Date(v.createdAt).toLocaleString()}</span>
                    <button type="button" onClick={() => restoreVersion(v.id)} className="rounded-lg bg-[var(--pp-ink)] px-2.5 py-1 font-semibold text-white">Restore</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[var(--pp-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--pp-border)] px-5 py-3">
              <span className="text-sm font-bold">Safe Sandboxed Preview</span>
              <button type="button" onClick={() => setPreviewOpen(false)}><X className="h-5 w-5 text-[var(--pp-muted)]" /></button>
            </div>
            <iframe sandbox="allow-scripts" title="Page Preview" srcDoc={previewSrcDoc} className="flex-1 w-full border-0" />
          </div>
        </div>
      )}

      {publishedUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold">Your page is live!</h2>
              <button type="button" onClick={() => setPublishedUrl(null)}><X className="h-5 w-5 text-[var(--pp-muted)]" /></button>
            </div>
            <input readOnly value={publishedUrl} className="w-full rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-2.5 font-mono text-xs" />
            <div className="mt-4 flex justify-end gap-2">
              <a href={publishedUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pp-accent)] px-4 py-2 text-xs font-bold text-white">
                Open live page <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
