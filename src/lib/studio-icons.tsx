import React from "react";
import {
  ArrowRight,
  Send,
  MessageCircle,
  Check,
  Star,
  Zap,
  Flame,
  Rocket,
  Lock,
  Users,
  Play,
  Crown,
  Sparkles,
  Download,
  Bell,
  TrendingUp,
  Heart,
  Phone,
  Mail,
  Gift,
  ShieldCheck,
  Globe,
  Target,
  Award,
} from "lucide-react";

export interface StudioIconDef {
  id: string;
  label: string;
  component: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  svgInner: string;
}

export const STUDIO_ICONS: StudioIconDef[] = [
  { id: "ArrowRight", label: "Arrow", component: ArrowRight, svgInner: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>' },
  { id: "Send", label: "Telegram", component: Send, svgInner: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>' },
  { id: "MessageCircle", label: "Chat", component: MessageCircle, svgInner: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>' },
  { id: "Check", label: "Check", component: Check, svgInner: '<path d="M20 6 9 17l-5-5"/>' },
  { id: "Star", label: "Star", component: Star, svgInner: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
  { id: "Zap", label: "Zap", component: Zap, svgInner: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>' },
  { id: "Flame", label: "Flame", component: Flame, svgInner: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>' },
  { id: "Rocket", label: "Rocket", component: Rocket, svgInner: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>' },
  { id: "Lock", label: "Lock", component: Lock, svgInner: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' },
  { id: "Users", label: "Users", component: Users, svgInner: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
  { id: "Play", label: "Play", component: Play, svgInner: '<polygon points="6 3 20 12 6 21 6 3"/>' },
  { id: "Crown", label: "Crown", component: Crown, svgInner: '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>' },
  { id: "Sparkles", label: "Sparkles", component: Sparkles, svgInner: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>' },
  { id: "Download", label: "Download", component: Download, svgInner: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>' },
  { id: "Bell", label: "Bell", component: Bell, svgInner: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>' },
  { id: "TrendingUp", label: "Trending", component: TrendingUp, svgInner: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>' },
  { id: "Heart", label: "Heart", component: Heart, svgInner: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>' },
  { id: "Phone", label: "Phone", component: Phone, svgInner: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>' },
  { id: "Mail", label: "Mail", component: Mail, svgInner: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>' },
  { id: "Gift", label: "Gift", component: Gift, svgInner: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>' },
  { id: "ShieldCheck", label: "Shield", component: ShieldCheck, svgInner: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>' },
  { id: "Globe", label: "Globe", component: Globe, svgInner: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>' },
  { id: "Target", label: "Target", component: Target, svgInner: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>' },
  { id: "Award", label: "Award", component: Award, svgInner: '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>' },
];

const LEGACY_MAP: Record<string, string> = {
  "→": "ArrowRight",
  "➤": "Send",
  "💬": "MessageCircle",
  "✓": "Check",
  "★": "Star",
  "⚡": "Zap",
  "🔥": "Flame",
  "🚀": "Rocket",
  "🔒": "Lock",
  "👥": "Users",
  "▶": "Play",
  "👑": "Crown",
  "✨": "Sparkles",
  "⬇": "Download",
  "🔔": "Bell",
  "📈": "TrendingUp",
};

export function resolveStudioIcon(name?: string | null): StudioIconDef | null {
  if (!name) return null;
  const mapped = LEGACY_MAP[name] || name;
  return STUDIO_ICONS.find((i) => i.id.toLowerCase() === mapped.toLowerCase()) || null;
}

export function StudioIcon({
  name,
  className = "h-4 w-4",
  style,
}: {
  name?: string | null;
  className?: string;
  style?: React.CSSProperties;
}) {
  const def = resolveStudioIcon(name);
  if (!def) return null;
  const Comp = def.component;
  return <Comp className={className} style={style} />;
}

export function renderStudioIconSvg(name?: string | null, size = 16, color = "currentColor"): string {
  const def = resolveStudioIcon(name);
  if (!def) return "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;flex-shrink:0">${def.svgInner}</svg>`;
}
