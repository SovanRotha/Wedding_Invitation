"use client";

import { MediaBrowser } from "../media/MediaBrowser";
import { PageHeader } from "../ui";

export function MediaLibrary() {
  return (
    <>
      <PageHeader title="Media Library" intro="Every photograph on the website. Open one to describe, crop, reposition, replace or delete it." />
      <MediaBrowser />
    </>
  );
}
