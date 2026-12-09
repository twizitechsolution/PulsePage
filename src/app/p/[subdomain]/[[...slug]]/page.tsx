import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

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

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{page.name}</title>
        <style dangerouslySetInnerHTML={{ __html: page.publishedCss || page.css }} />
      </head>
      <body>
        <div dangerouslySetInnerHTML={{ __html: page.publishedHtml || page.html }} />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.PULSEPAGE_RUNTIME = ${runtimeConfig};`,
          }}
        />
        <script src="/pp-track.js" defer />
      </body>
    </html>
  );
}
