"use client";

import { useEffect } from "react";
import { ErrorView } from "@/components/error-view";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled runtime error:", error);
  }, [error]);

  return (
    <ErrorView
      badge="500 / Application Error"
      error={error}
      reset={reset}
      resetLabel="Try again"
    />
  );
}
