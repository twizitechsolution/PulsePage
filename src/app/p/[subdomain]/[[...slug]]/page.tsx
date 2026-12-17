import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subdomain: string; slug?: string[] }>;
}): Promise<Metadata> {
  const { subdomain, slug } = await params;
  const pageSlug = slug?.[0] || "";
  const sub = await prisma.subdomain.findUnique({ where: { name: subdomain.toLowerCase() } });
  if (!sub) return { title: "Page Not Found" };

  const page = await prisma.landingPage.findFirst({
    where: { subdomainId: sub.id, slug: pageSlug, status: "PUBLISHED" },
    select: { name: true, pageSettings: true },
  });
  if (!page) return { title: "Page Not Found" };

  const settings = (page.pageSettings || {}) as { seoTitle?: string; seoDescription?: string };
  return {
    title: settings.seoTitle || page.name,
    description: settings.seoDescription || undefined,
  };
}

export default async function PublishedLandingPage({
  params,
}: {
  params: Promise<{ subdomain: string; slug?: string[] }>;
}) {
  const { subdomain, slug } = await params;
  const pageSlug = slug?.[0] || "";

  const sub = await prisma.subdomain.findUnique({ where: { name: subdomain.toLowerCase() } });
  if (!sub) return notFound();

  const page = await prisma.landingPage.findFirst({
    where: {
      subdomainId: sub.id,
      slug: pageSlug,
      status: "PUBLISHED",
    },
    include: {
      connection: { select: { metaPixelId: true } },
    },
  });

  if (!page) return notFound();

  const pixelId =
    page.trackingMode === "TELEGRAM"
      ? page.connection?.metaPixelId || ""
      : page.trackingMode === "PIXEL"
        ? page.pixelId || ""
        : "";

  const runtimeConfig = JSON.stringify({
    pageId: page.id,
    trackingMode: page.trackingMode,
    pixelId,
    instantRedirect: page.instantRedirect,
  });

  const css = page.publishedCss || page.css;
  const html = page.publishedHtml || page.html;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <Script
        id="pp-runtime-cfg"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: `window.PULSEPAGE_RUNTIME = ${runtimeConfig};` }}
      />
      <Script src="/pp-track.js" strategy="afterInteractive" />
    </>
  );
}
