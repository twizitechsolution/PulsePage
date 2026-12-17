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
  FolderOpen,
  Upload,
} from "lucide-react";
import { apiFetch, ensureClientCsrf, setClientCsrf } from "@/lib/client-api";
import { DEFAULT_PAGE_SETTINGS, EditorBlock, EditorBlockKind, PageSettings, renderBlocksToHtml } from "@/lib/templates-catalog";
import { BrandLogo } from "@/components/BrandLogo";
import { useToast } from "@/components/ui/ToastProvider";
import { InspectorPanel } from "@/components/editor/InspectorPanel";
import { StudioIcon } from "@/lib/studio-icons";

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
      { kind: "heading", label: "Headline", icon: Heading1, defaultProps: { text: "Your headline goes here", headingLevel: "h1", align: "center" } },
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
      { kind: "icon", label: "Icon", icon: Star, defaultProps: { label: "Star", iconSize: 40 } },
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
      { kind: "join-button", label: "Telegram Join", icon: Send, defaultProps: { label: "Join free Telegram", sublabel: "Request to join · Opens in Telegram", href: "", trackedTelegram: true, buttonAction: "open_url", newWindow: false, iconBefore: "", iconAfter: "ArrowRight", bgColor: "#ea580c", textColor: "#ffffff" } },
      { kind: "form", label: "Form", icon: ClipboardList, defaultProps: { title: "Stay in the loop", submitLabel: "Subscribe", action: "#" } },
      { kind: "form-input", label: "Form input", icon: TextCursorInput, defaultProps: { label: "Your answer", fieldName: "field", fieldType: "text", placeholder: "Enter your answer", required: false } },
      { kind: "button", label: "Button", icon: MousePointerClick, defaultProps: { label: "Click here", sublabel: "", href: "#", trackedTelegram: false, buttonAction: "open_url", newWindow: false, iconBefore: "", iconAfter: "ArrowRight", bgColor: "#18181b", textColor: "#ffffff" } },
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
  const [htmlFolderOpen, setHtmlFolderOpen] = useState(false);
  const [htmlDraft, setHtmlDraft] = useState("");

  // Tracking form
  const [connections, setConnections] = useState<ConnectionItem[]>([]);
  const [trackingMode, setTrackingMode] = useState<"NONE" | "PIXEL" | "TELEGRAM">("NONE");
  const [pixelId, setPixelId] = useState("");
  const [connectionId, setConnectionId] = useState("");
  const [instantRedirect, setInstantRedirect] = useState(false);
  const [allowMetaTools, setAllowMetaTools] = useState(false);

  // History & Custom Domain
  const [versions, setVersions] = useState<{ id: string; versionNum: number; createdAt: string }[]>([]);
  const [subdomainsList, setSubdomainsList] = useState<{ id: string; name: string }[]>([]);
  const [addrSubId, setAddrSubId] = useState("");
  const [addrSlug, setAddrSlug] = useState("");
  const [customHost, setCustomHost] = useState("");
  const [domainInfo, setDomainInfo] = useState<{
    host: string;
    status: string;
    lastError?: string | null;
    records: { type: string; purpose: string; name: string; value: string }[];
  } | null>(null);
  const [domainLocked, setDomainLocked] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setTrackingOpen(false);
        setSettingsOpen(false);
        setHistoryOpen(false);
        setPreviewOpen(false);
        setPublishedUrl(null);
        setHtmlFolderOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
    const token = await ensureClientCsrf();
    const res = await fetch("/api/media", {
      method: "POST",
      credentials: "same-origin",
      headers: token ? { "X-CSRF-Token": token } : undefined,
      body: form,
    });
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
    pageSettings: PageSettings;
  }>) {
    setSaveState("Saving...");
    try {
      const nextSettings = overrides?.pageSettings ?? settings;
      const res = await apiFetch<{ page: PageData }>(`/api/pages/${id}`, {
        method: "PUT",
        body: {
          name,
          blocks,
          pageSettings: nextSettings,
          trackingMode: overrides?.trackingMode ?? trackingMode,
          pixelId: overrides?.pixelId ?? pixelId,
          connectionId: overrides?.connectionId ?? connectionId,
          instantRedirect: overrides?.instantRedirect ?? instantRedirect,
          allowMetaTools: overrides?.allowMetaTools ?? allowMetaTools,
        },
      });
      setPage(res.page);
      setSaveState("All changes saved");
    } catch (err) {
      setSaveState("Save failed");
      throw err;
    }
  }

  async function toggleHtmlPageMode() {
    const next = !settings.htmlPageMode;
    if (next) {
      const ok = window.confirm(
        "Switch this page from Drag & Drop to HTML page?\n• The drag & drop editor closes and you upload or edit your own index.html.\n• Your drag & drop design is saved and comes back if you switch HTML page off.",
      );
      if (!ok) return;
    }
    const nextSettings: PageSettings = { ...settings, htmlPageMode: next };
    setSettings(nextSettings);
    try {
      await handleSave({ pageSettings: nextSettings });
      toast(next ? "Switched to HTML page mode." : "Switched back to Drag & Drop editor.", "info");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save mode change", "error");
    }
  }

  async function generateSmartTrackingKey() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const trackingUrl = `${origin}/t/${code}`;
    const nextSettings: PageSettings = { ...settings, smartTrackingCode: code, smartTrackingKey: trackingUrl };
    setSettings(nextSettings);
    try {
      await handleSave({ pageSettings: nextSettings });
      toast("Tracking link ready. Put it in your button's href, then upload index.html.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not generate tracking link", "error");
    }
  }

  async function saveCustomHtml(e: React.FormEvent) {
    e.preventDefault();
    const nextSettings: PageSettings = { ...settings, htmlPageMode: true, customHtml: htmlDraft };
    setSettings(nextSettings);
    try {
      await handleSave({ pageSettings: nextSettings });
      setHtmlFolderOpen(false);
      toast("index.html saved!", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save index.html", "error");
    }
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
    const [dom, subs] = await Promise.all([
      apiFetch<{ domain: typeof domainInfo; locked: boolean }>(`/api/pages/${id}/domain`),
      apiFetch<{ subdomains: { id: string; name: string }[] }>("/api/subdomains"),
    ]);
    setDomainInfo(dom.domain);
    setDomainLocked(dom.locked);
    setSubdomainsList(subs.subdomains);
    if (page) {
      setAddrSubId(page.subdomain.id);
      setAddrSlug(page.slug);
    }
    setSettingsOpen(true);
  }

  async function savePageAddress() {
    try {
      const res = await apiFetch<{ subdomain: string; slug: string; url: string }>(`/api/pages/${id}/address`, {
        method: "PATCH",
        body: { subdomainId: addrSubId, slug: addrSlug },
      });
      if (page) {
        setPage({ ...page, slug: res.slug, subdomain: { id: addrSubId, name: res.subdomain } });
      }
      toast("Page address updated.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to update address", "error");
    }
  }

  async function verifyCustomDomain() {
    try {
      const res = await apiFetch<{ domain: typeof domainInfo }>(`/api/pages/${id}/domain/verify`, { method: "POST" });
      setDomainInfo(res.domain);
      toast("Domain verified & SSL active!", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "DNS verification failed", "error");
    }
  }

  async function removeCustomDomain() {
    await apiFetch(`/api/pages/${id}/domain`, { method: "DELETE" });
    setDomainInfo(null);
    toast("Custom domain removed.", "info");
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
    <div className="flex h-screen flex-col overflow-x-hidden bg-[var(--pp-bg)] text-[var(--pp-ink)]">
      {/* Studio Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--pp-border)] bg-[var(--pp-surface)] px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <Link
            href="/pages"
            aria-label="Back to landing pages"
            className="rounded-lg p-1.5 text-[var(--pp-muted)] hover:bg-[var(--pp-surface-subtle)] hover:text-[var(--pp-ink)]"
          >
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
            className="min-w-0 max-w-[180px] rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold outline-none hover:border-[var(--pp-border)] focus:border-[var(--pp-accent)] focus:bg-[var(--pp-surface)] sm:max-w-xs"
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
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(settings.htmlPageMode)}
            onClick={toggleHtmlPageMode}
            title="Off = drag & drop page (default). On = upload your own index.html."
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
          >
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                settings.htmlPageMode ? "bg-[var(--pp-accent)]" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                  settings.htmlPageMode ? "translate-x-4" : "translate-x-1"
                }`}
              />
            </span>
            <span>HTML page</span>
          </button>
          <span className="mr-1 text-xs text-[var(--pp-muted)]">{saveState}</span>
          {!settings.htmlPageMode && (
            <>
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
            </>
          )}
          <button
            type="button"
            onClick={openTracking}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pp-accent-border)] bg-[var(--pp-accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--pp-accent)]"
          >
            <Zap className="h-3.5 w-3.5" /> Tracking
          </button>
          {!settings.htmlPageMode && (
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </button>
          )}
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

      {settings.htmlPageMode ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
          <aside className="w-full shrink-0 space-y-4 overflow-y-auto border-b border-[var(--pp-border)] bg-[var(--pp-surface)] p-5 md:w-80 md:border-r md:border-b-0">
            <div>
              <h2 className="text-base font-extrabold text-[var(--pp-ink)]">HTML landing page</h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--pp-muted)]">
                Upload or edit your own <code className="rounded bg-[var(--pp-surface-subtle)] px-1">index.html</code>. Smart Tracking works on the button that uses your tracking link.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--pp-border)] p-4 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--pp-accent-soft)] text-[11px] font-bold text-[var(--pp-accent)]">1</span>
                <span>Your public folder</span>
              </div>
              <p className="mt-2 text-[var(--pp-muted)]">
                {settings.customHtml
                  ? `index.html saved (${Math.max(1, Math.round(settings.customHtml.length / 1024))} KB).`
                  : "No files yet. Upload index.html or write custom HTML + CSS."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setHtmlDraft(settings.customHtml || "");
                  setHtmlFolderOpen(true);
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--pp-accent)] px-3.5 py-2 text-xs font-bold text-white hover:bg-[var(--pp-accent-hover)]"
              >
                <FolderOpen className="h-3.5 w-3.5" /> Open public folder
              </button>
            </div>

            <div className="rounded-2xl border border-[var(--pp-border)] p-4 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--pp-accent-soft)] text-[11px] font-bold text-[var(--pp-accent)]">2</span>
                <span>Smart Tracking link</span>
              </div>
              <p className="mt-2 text-[var(--pp-muted)]">
                Use this link as the <code className="rounded bg-[var(--pp-surface-subtle)] px-1">href</code> of the button that should open Telegram with Smart Tracking. Other buttons with other links stay normal links.
              </p>
              {settings.smartTrackingKey && (
                <div className="mt-2.5 flex items-center gap-1.5">
                  <input
                    readOnly
                    value={settings.smartTrackingKey}
                    className="min-w-0 flex-1 rounded-lg border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] px-2.5 py-1.5 font-mono text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(settings.smartTrackingKey || "");
                      toast("Copied tracking link!", "success");
                    }}
                    className="rounded-lg border border-[var(--pp-border)] px-2.5 py-1.5 font-semibold hover:bg-[var(--pp-surface-subtle)]"
                  >
                    Copy
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={generateSmartTrackingKey}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[var(--pp-border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)]"
              >
                <Zap className="h-3.5 w-3.5 text-[var(--pp-accent)]" /> {settings.smartTrackingKey ? "Regenerate key" : "Generate key"}
              </button>
            </div>

            <div className="rounded-2xl border border-[var(--pp-border)] p-4 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--pp-accent-soft)] text-[11px] font-bold text-[var(--pp-accent)]">3</span>
                <span>Turn on tracking &amp; publish</span>
              </div>
              <p className="mt-2 leading-relaxed text-[var(--pp-muted)]">
                Click <strong>Tracking → Smart Tracking</strong> and choose your channel, then <strong>Publish</strong>. Re-upload your <code className="rounded bg-[var(--pp-surface-subtle)] px-1">index.html</code> any time and publish again.
              </p>
            </div>

            <details className="rounded-2xl border border-[var(--pp-border)] p-3 text-xs">
              <summary className="cursor-pointer font-bold">Example button</summary>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-2.5 font-mono text-[10.5px] text-slate-100">
{`<a href="${settings.smartTrackingKey || "#pp-track-key"}"
   style="display:inline-block;padding:14px 28px;background:#ea580c;color:#fff;border-radius:10px;text-decoration:none;font-weight:700">
  Join Free Telegram
</a>`}
              </pre>
            </details>
          </aside>

          <section className="flex flex-1 flex-col items-center justify-center bg-[#f4f1ea] p-6">
            <div className="w-[340px] max-w-full overflow-hidden rounded-[36px] border-[10px] border-zinc-900 bg-white shadow-2xl">
              <div className="mx-auto h-5 w-28 rounded-b-2xl bg-zinc-900" />
              {settings.customHtml ? (
                <iframe
                  title="HTML Mobile Preview"
                  sandbox="allow-same-origin"
                  srcDoc={settings.customHtml}
                  className="h-[560px] w-full border-0 bg-white"
                />
              ) : (
                <div className="flex h-[560px] items-center justify-center p-8 text-center text-xs text-slate-500">
                  Upload your index.html to see the mobile preview here.
                </div>
              )}
            </div>
            <p className="mt-3 text-[11px] text-slate-500">Mobile preview · links and tracking are off in this preview</p>
          </section>
        </div>
      ) : (
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Studio Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--pp-border)] bg-[var(--pp-surface)] md:flex xl:w-72">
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
        <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--pp-bg)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--pp-border)] bg-[var(--pp-surface)] px-4 py-2">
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

          <div className="flex flex-1 justify-center overflow-y-auto p-3 sm:p-6">
            <div
              className="min-h-[640px] w-full rounded-xl border border-[var(--pp-border)] shadow-sm transition-all"
              style={{
                maxWidth: device === "mobile" ? "390px" : device === "tablet" ? "768px" : "100%",
                backgroundColor: settings.backgroundColor,
                backgroundImage:
                  settings.bgPattern === "grid"
                    ? "radial-gradient(circle at 50% 42%, rgba(225, 29, 72, 0.24) 0%, rgba(127, 29, 29, 0.08) 42%, transparent 72%), linear-gradient(rgba(225, 29, 72, 0.11) 1px, transparent 1px), linear-gradient(90deg, rgba(225, 29, 72, 0.11) 1px, transparent 1px)"
                    : settings.bgPattern === "dots"
                      ? `radial-gradient(circle at 50% 45%, rgba(34, 211, 238, 0.14) 0%, transparent 65%), radial-gradient(rgba(255, 255, 255, 0.35) 1px, transparent 1px)${settings.backgroundMode === "gradient" ? `, linear-gradient(${settings.bgGradAngle}deg, ${settings.bgGradColor1}, ${settings.bgGradColor2})` : ""}`
                      : settings.backgroundMode === "gradient"
                        ? `linear-gradient(${settings.bgGradAngle}deg, ${settings.bgGradColor1}, ${settings.bgGradColor2})`
                        : undefined,
                backgroundSize:
                  settings.bgPattern === "grid"
                    ? "100% 100%, 34px 34px, 34px 34px"
                    : settings.bgPattern === "dots"
                      ? "100% 100%, 44px 44px"
                      : undefined,
                color: settings.textColor,
              }}
            >
              <div
                className={`mx-auto max-w-xl space-y-3 p-4 sm:p-10 ${
                  settings.cardStyle === "glass"
                    ? "my-6 rounded-3xl border border-white/15 bg-white/5 shadow-2xl backdrop-blur-md"
                    : settings.cardStyle === "dark-card"
                      ? "my-6 rounded-3xl border border-white/10 bg-slate-900/65 shadow-2xl backdrop-blur-md"
                      : ""
                }`}
              >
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

                      {b.kind === "eyebrow" &&
                        (b.props.pillStyle === "live-bar" ? (
                          <div className="flex items-center justify-between gap-2 rounded-2xl border border-rose-500/30 bg-white/[0.03] px-3.5 py-2.5 text-left">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-rose-600 to-rose-900 text-white shadow-md shadow-rose-900/50">
                                <StudioIcon name="Flame" className="h-4 w-4" />
                              </span>
                              <div>
                                <div className="text-xs font-bold text-white">{String(b.props.text || "")}</div>
                                <div className="mt-0.5 flex items-center gap-1 text-[10.5px] text-white/60">
                                  <StudioIcon name="Send" className="h-2.5 w-2.5" />
                                  <span>{String(b.props.subtext || "Telegram channel")}</span>
                                </div>
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-400">
                              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80]" /> LIVE
                            </span>
                          </div>
                        ) : (
                          <div className="text-xs font-bold uppercase tracking-widest opacity-80">{String(b.props.text || "")}</div>
                        ))}
                      {(b.kind === "heading" || (b.kind as string) === "headline") && (
                        <h1
                          className="text-3xl font-extrabold tracking-tight sm:text-5xl"
                          style={{
                            fontSize: b.props.fontSize ? `${Number(b.props.fontSize)}px` : undefined,
                            fontWeight: b.props.fontWeight ? String(b.props.fontWeight) : undefined,
                            color: b.props.textColor ? String(b.props.textColor) : undefined,
                            textTransform: (b.props.textTransform as React.CSSProperties["textTransform"]) || undefined,
                          }}
                        >
                          {String(b.props.text || "")}
                        </h1>
                      )}
                      {b.kind === "text" && (
                        <p
                          className={b.props.muted ? "text-xs opacity-60" : "text-base leading-relaxed opacity-80"}
                          style={{
                            fontSize: b.props.fontSize ? `${Number(b.props.fontSize)}px` : undefined,
                            fontWeight: b.props.fontWeight ? String(b.props.fontWeight) : undefined,
                            color: b.props.textColor ? String(b.props.textColor) : undefined,
                            textTransform: (b.props.textTransform as React.CSSProperties["textTransform"]) || undefined,
                          }}
                        >
                          {String(b.props.text || "")}
                        </p>
                      )}
                      {b.kind === "content-box" && (
                        <div className="rounded-xl border border-black/10 bg-white/85 p-5 text-left text-slate-900">
                          <div className="font-bold">{String(b.props.title || "Content Box")}</div>
                          <div className="mt-1 text-xs opacity-80">{String(b.props.text || "")}</div>
                        </div>
                      )}
                      {b.kind === "bullets" && (
                        <ul className="mx-auto max-w-md space-y-2 text-left text-sm">
                          {(Array.isArray(b.props.items) ? b.props.items : []).map((it, i2) => (
                            <li key={i2} className="rounded-lg bg-black/5 px-3 py-2 font-medium">
                              {b.props.listType === "ol" ? `${i2 + 1}. ` : "✓ "}
                              {String(it)}
                            </li>
                          ))}
                        </ul>
                      )}
                      {(b.kind === "join-button" || b.kind === "button") && (
                        <div className="py-2">
                          <span
                            className={`inline-flex flex-col items-center rounded-xl px-8 py-3.5 text-sm font-bold shadow-sm ${
                              b.props.buttonWidth === "fill" ? "w-full" : ""
                            }`}
                            style={{
                              background: b.props.bgGradient ? String(b.props.bgGradient) : String(b.props.bgColor || "#ea580c"),
                              color: String(b.props.textColor || "#ffffff"),
                              borderRadius: b.props.borderRadius !== undefined ? `${Number(b.props.borderRadius)}px` : undefined,
                              boxShadow: b.props.glowColor ? `0 12px 32px -4px ${String(b.props.glowColor)}` : undefined,
                            }}
                          >
                            <span className="inline-flex items-center gap-2">
                              {b.props.iconBefore ? <StudioIcon name={String(b.props.iconBefore)} className="h-4 w-4" /> : null}
                              <span>{String(b.props.label || "Join free Telegram")}</span>
                              {b.props.iconAfter !== "" ? <StudioIcon name={String(b.props.iconAfter ?? "ArrowRight")} className="h-4 w-4" /> : null}
                            </span>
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
                      {b.kind === "icon" && (
                        <div className="flex justify-center">
                          <StudioIcon
                            name={String(b.props.label || "Star")}
                            style={{
                              width: `${Number(b.props.iconSize || 40)}px`,
                              height: `${Number(b.props.iconSize || 40)}px`,
                              color: b.props.iconColor ? String(b.props.iconColor) : undefined,
                            }}
                          />
                        </div>
                      )}
                      {b.kind === "raw-html" && (
                        <div
                          className="rounded-xl border border-dashed border-slate-300 p-3 text-left"
                          dangerouslySetInnerHTML={{
                            __html: String(b.props.html || "").replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ""),
                          }}
                        />
                      )}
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
                        <div className={b.props.src ? "py-2" : "rounded-xl border border-dashed border-slate-300 p-4 text-xs opacity-70"}>
                          {b.props.src ? (
                            <span
                              className={
                                b.props.ringColor
                                  ? "inline-flex rounded-full border border-dashed border-rose-500/45 p-2.5 shadow-[0_0_40px_rgba(225,29,72,0.2)]"
                                  : "inline-flex"
                              }
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={String(b.props.src)}
                                alt={String(b.props.alt || "")}
                                className="mx-auto max-h-60 object-cover"
                                style={{
                                  width: b.props.maxWidth ? `${Number(b.props.maxWidth)}px` : undefined,
                                  maxWidth: "100%",
                                  height: b.props.maxWidth ? `${Number(b.props.maxWidth)}px` : undefined,
                                  borderRadius: b.props.borderRadius !== undefined ? `${Number(b.props.borderRadius)}px` : "12px",
                                  border: b.props.ringColor ? `3px solid ${String(b.props.ringColor)}` : undefined,
                                  boxShadow: b.props.ringColor ? `0 0 24px ${String(b.props.ringColor)}55` : undefined,
                                }}
                              />
                            </span>
                          ) : (
                            "Select an image from Media or paste an HTTPS URL in the inspector"
                          )}
                        </div>
                      )}
                      {b.kind === "divider" && (
                        <hr
                          className="mx-auto"
                          style={{
                            width: `${Number(b.props.lineWidth || 100)}%`,
                            borderTopStyle: (b.props.lineStyle as React.CSSProperties["borderTopStyle"]) || "solid",
                            borderTopWidth: `${Number(b.props.lineThickness || 1)}px`,
                            borderColor: String(b.props.lineColor || "#cbd5e1"),
                          }}
                        />
                      )}
                      {b.kind === "spacer" && <div style={{ height: `${Number(b.props.height || 24)}px` }} />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Right Studio Inspector */}
        <aside className="hidden w-72 shrink-0 flex-col border-l border-[var(--pp-border)] bg-[var(--pp-surface)] lg:flex xl:w-80">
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
                <InspectorPanel
                  block={selectedBlock}
                  tab={inspectorTab}
                  settings={settings}
                  onUpdateProps={updateBlockProps}
                  onUpdateSettings={(patch) => {
                    setSettings({ ...settings, ...patch });
                    setSaveState("Unsaved changes");
                  }}
                  onOpenTracking={openTracking}
                  onUploadMedia={async (file) => {
                    try {
                      const fd = new FormData();
                      fd.append("file", file);
                      const token = await ensureClientCsrf();
                      const res = await fetch("/api/media", {
                        method: "POST",
                        credentials: "same-origin",
                        headers: token ? { "X-CSRF-Token": token } : undefined,
                        body: fd,
                      });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error || "Upload failed");
                      toast("Image uploaded!", "success");
                      return data.asset?.url || null;
                    } catch (err) {
                      toast(err instanceof Error ? err.message : "Upload failed", "error");
                      return null;
                    }
                  }}
                />

                <div className="mt-6 grid grid-cols-2 gap-2 border-t border-[var(--pp-border)] pt-4">
                  <button
                    type="button"
                    disabled={selectedIndex <= 0}
                    onClick={() => moveBlock(selectedIndex, -1)}
                    className="rounded-lg border border-[var(--pp-border)] py-2 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)] disabled:opacity-40"
                  >
                    Move up
                  </button>
                  <button
                    type="button"
                    disabled={selectedIndex >= blocks.length - 1}
                    onClick={() => moveBlock(selectedIndex, 1)}
                    className="rounded-lg border border-[var(--pp-border)] py-2 text-xs font-semibold hover:bg-[var(--pp-surface-subtle)] disabled:opacity-40"
                  >
                    Move down
                  </button>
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
      )}

      {htmlFolderOpen && (
        <div role="dialog" aria-modal="true" aria-label="Public Folder HTML Editor" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--pp-border)] px-6 py-4">
              <div>
                <h2 className="text-base font-bold">Public Folder · index.html</h2>
                <p className="text-xs text-[var(--pp-muted)]">Upload an HTML file or edit your full landing page HTML &amp; CSS directly.</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => setHtmlFolderOpen(false)}>
                <X className="h-5 w-5 text-[var(--pp-muted)]" />
              </button>
            </div>
            <form onSubmit={saveCustomHtml} className="flex flex-1 flex-col space-y-3 overflow-y-auto p-6 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-[var(--pp-accent)] bg-[var(--pp-accent-soft)] px-3.5 py-2 font-semibold text-[var(--pp-accent)]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload index.html</span>
                  <input
                    type="file"
                    accept=".html,.htm"
                    hidden
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const text = await file.text();
                      setHtmlDraft(text);
                      toast(`Loaded ${file.name}`, "info");
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setHtmlDraft(
                      `<!doctype html>\n<html>\n<head>\n  <meta charset="utf-8" />\n  <style>\n    body { font-family: system-ui, sans-serif; margin: 0; padding: 48px 20px; background: #faf8f5; color: #18181b; text-align: center; }\n    .card { max-width: 520px; margin: 0 auto; background: #fff; padding: 40px 28px; border-radius: 20px; box-shadow: 0 20px 50px -20px rgba(0,0,0,0.12); }\n    .cta { display: inline-block; margin-top: 20px; padding: 14px 32px; background: #ea580c; color: #fff; border-radius: 12px; font-weight: 700; text-decoration: none; }\n  </style>\n</head>\n<body>\n  <div class="card">\n    <h1>Join Our Free Community</h1>\n    <p>Daily insights, market updates, and live discussions.</p>\n    <a class="cta" href="${settings.smartTrackingKey || "#pp-track-key"}">Join Free Telegram →</a>\n  </div>\n</body>\n</html>`,
                    )
                  }
                  className="rounded-lg border border-[var(--pp-border)] px-3 py-2 font-semibold hover:bg-[var(--pp-surface-subtle)]"
                >
                  Load starter HTML
                </button>
              </div>
              <textarea
                rows={16}
                value={htmlDraft}
                onChange={(e) => setHtmlDraft(e.target.value)}
                placeholder="Paste or upload your full index.html here..."
                className="w-full flex-1 rounded-xl border border-[var(--pp-border-strong)] bg-slate-950 p-4 font-mono text-[11.5px] leading-relaxed text-slate-100 outline-none focus:border-[var(--pp-accent)]"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setHtmlFolderOpen(false)} className="rounded-lg border border-[var(--pp-border)] px-4 py-2 font-semibold">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[var(--pp-accent)] px-5 py-2 font-bold text-white hover:bg-[var(--pp-accent-hover)]">
                  Save index.html
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modals (Tracking, Page Settings, History, Preview, Published) */}
      {trackingOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Page Tracking Settings</h2>
              <button type="button" aria-label="Close" onClick={() => setTrackingOpen(false)}>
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
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Page Settings, Address &amp; Custom Domain</h2>
              <button type="button" aria-label="Close" onClick={() => setSettingsOpen(false)}><X className="h-5 w-5 text-[var(--pp-muted)]" /></button>
            </div>
            <div className="space-y-5 text-xs">
              <div className="rounded-xl border border-[var(--pp-border)] bg-[var(--pp-surface-subtle)] p-4 space-y-3">
                <div className="font-bold">Page Address</div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Subdomain</label>
                    <select value={addrSubId} onChange={(e) => setAddrSubId(e.target.value)} className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2">
                      {subdomainsList.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}.pulsepage.io</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">URL Path / Slug</label>
                    <input value={addrSlug} onChange={(e) => setAddrSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder="my-offer" className="w-full rounded-lg border border-[var(--pp-border-strong)] bg-[var(--pp-surface)] p-2" />
                  </div>
                </div>
                <button type="button" onClick={savePageAddress} className="rounded-lg bg-[var(--pp-accent)] px-3 py-1.5 font-bold text-white">Save address</button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Body Font</label>
                  <select value={settings.fontFamily} onChange={(e) => { setSettings({ ...settings, fontFamily: e.target.value }); setSaveState("Unsaved changes"); }} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2">
                    {["DM Sans", "Inter", "Manrope", "Poppins", "Montserrat", "Rubik", "Karla", "Arial"].map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Heading Font</label>
                  <select value={settings.headingFamily} onChange={(e) => { setSettings({ ...settings, headingFamily: e.target.value }); setSaveState("Unsaved changes"); }} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2">
                    {["Manrope", "DM Sans", "Inter", "Poppins", "Montserrat", "Rubik", "Playfair Display"].map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">SEO Title</label>
                <input value={settings.seoTitle} onChange={(e) => { setSettings({ ...settings, seoTitle: e.target.value }); setSaveState("Unsaved changes"); }} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
              </div>
              <div>
                <label className="mb-1 block font-semibold">SEO Description</label>
                <textarea rows={2} value={settings.seoDescription} onChange={(e) => { setSettings({ ...settings, seoDescription: e.target.value }); setSaveState("Unsaved changes"); }} className="w-full rounded-lg border border-[var(--pp-border-strong)] p-2.5" />
              </div>
              <div className="border-t border-[var(--pp-border)] pt-4">
                <div className="font-bold">Custom Domain &amp; SSL</div>
                {domainLocked ? (
                  <p className="mt-1 text-[var(--pp-muted)]">Custom domains require Starter plan or higher.</p>
                ) : domainInfo ? (
                  <div className="mt-2 space-y-2.5 rounded-xl border border-[var(--pp-border)] p-3">
                    <div className="font-semibold">{domainInfo.host} · <span className="text-[var(--pp-accent)]">{domainInfo.status}</span></div>
                    {domainInfo.records.map((r, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 rounded bg-[var(--pp-surface-subtle)] p-2 font-mono text-[11px]">
                        <span className="truncate">{r.type} | {r.name} → {r.value}</span>
                        <button type="button" onClick={() => { navigator.clipboard.writeText(r.value); toast("Copied DNS value.", "info"); }} className="shrink-0 rounded border border-[var(--pp-border)] bg-[var(--pp-surface)] px-2 py-0.5 font-sans text-[10px] font-semibold">Copy</button>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-1">
                      {domainInfo.status !== "ACTIVE" && (
                        <button type="button" onClick={verifyCustomDomain} className="rounded-lg bg-[var(--pp-accent)] px-3 py-1.5 font-bold text-white">Verify DNS</button>
                      )}
                      <button type="button" onClick={removeCustomDomain} className="rounded-lg border border-red-200 px-3 py-1.5 font-semibold text-red-600">Remove domain</button>
                    </div>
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
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Published Versions</h2>
              <button type="button" aria-label="Close" onClick={() => setHistoryOpen(false)}><X className="h-5 w-5 text-[var(--pp-muted)]" /></button>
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
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[var(--pp-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--pp-border)] px-5 py-3">
              <span className="text-sm font-bold">Safe Sandboxed Preview</span>
              <button type="button" aria-label="Close" onClick={() => setPreviewOpen(false)}><X className="h-5 w-5 text-[var(--pp-muted)]" /></button>
            </div>
            <iframe sandbox="allow-scripts" title="Page Preview" srcDoc={previewSrcDoc} className="flex-1 w-full border-0" />
          </div>
        </div>
      )}

      {publishedUrl && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--pp-border)] bg-[var(--pp-surface)] p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold">Your page is live!</h2>
              <button type="button" aria-label="Close" onClick={() => setPublishedUrl(null)}><X className="h-5 w-5 text-[var(--pp-muted)]" /></button>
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
