"use client";

// The website's error page: anything that fails while drawing a site page lands here instead of Next.js's bare "This
// page couldn't load". The app (/app/) has its own, nearer one (src/app/app/error.tsx), which says its data is safe.
import { SiteError } from "@/components/site/SiteError";

type Props = { error: Error & { digest?: string }; reset?: () => void; unstable_retry?: () => void };

export default function SiteErrorPage({ reset, unstable_retry }: Props) {
  return <SiteError retry={unstable_retry ?? reset ?? (() => location.reload())} />;
}
