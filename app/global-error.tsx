"use client";

import { useEffect } from "react";
import { ErrorView } from "@/components/error-view";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="m-0 min-h-screen bg-[#F6F5F0] text-[#141414] font-sans antialiased">
        <ErrorView
          badge="500 / System Alert"
          error={error}
          reset={reset}
          resetLabel="Reload Application"
          showChrome={false}
        />
      </body>
    </html>
  );
}
