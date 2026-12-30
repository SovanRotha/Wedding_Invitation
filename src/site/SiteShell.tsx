import type { ReactNode } from "react";
import { Divider } from "@/components/ornaments/Ornaments";
import type { OnlineSite, Text } from "@/lib/types";
import { SiteProvider } from "./SiteProvider";
import { themeCss } from "./theme";

export function SiteShell({ site, preview, children }: { site: OnlineSite; preview?: boolean; children: ReactNode }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCss(site.content.appearance) }} />
      <SiteProvider site={site} preview={preview}>
        {children}
      </SiteProvider>
    </>
  );
}

/** Shown while the couple has the website switched off, or, before any copy of it was saved, while the backend wakes. */
export function ClosedDoor({ message, waking = false }: { message?: Text; waking?: boolean }) {
  const written = message && (message.en || message.km);
  const en = written ? message.en : "The invitation will be back in a moment. Please try again shortly.";
  const km = written ? message.km : "លិខិតអញ្ជើញនឹងត្រឡប់មកវិញក្នុងពេលឆាប់ៗ។ សូមព្យាយាមម្តងទៀត។";
  return (
    <main className="paper flex min-h-svh flex-col items-center justify-center px-6 text-center">
      {waking && <meta httpEquiv="refresh" content="6" />}
      <Divider className="mb-8" />
      {en && <h1 className="max-w-2xl whitespace-pre-line text-3xl leading-snug sm:text-4xl">{en}</h1>}
      {km && (
        <p lang="km" className="mt-6 max-w-2xl whitespace-pre-line font-display text-xl leading-loose">
          {km}
        </p>
      )}
      <Divider className="mt-8 -scale-y-100" />
    </main>
  );
}
