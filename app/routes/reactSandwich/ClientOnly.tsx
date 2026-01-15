"use client";

import { useState, useEffect, type ReactNode } from "react";

interface ClientOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * ClientOnly - A buffer component that prevents hydration mismatches
 *
 * Renders nothing (or fallback) on server and first client render,
 * then renders children after useEffect confirms we're on the client.
 */
export function ClientOnly({ children, fallback = null }: ClientOnlyProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    console.log("ClientOnly: useEffect fired, setting mounted=true");
    setMounted(true);
  }, []);

  console.log("ClientOnly render, mounted:", mounted);

  if (!mounted) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
