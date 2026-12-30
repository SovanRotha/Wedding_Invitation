"use client";

import { Failed } from "@/admin/ui";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-svh place-items-center bg-ivory px-4">
      <Failed message="The dashboard could not reach the server." retry={() => { reset(); location.reload(); }} />
    </main>
  );
}
