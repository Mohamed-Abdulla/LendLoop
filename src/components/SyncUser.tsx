"use client";

import { useEffect, useRef } from "react";
import { useConvexAuth, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export function SyncUser() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const syncUser = useMutation(api.users.syncUser);
  const syncedRef = useRef(false);

  useEffect(() => {
    if (isLoading || !isAuthenticated) {
      syncedRef.current = false;
      return;
    }

    if (syncedRef.current) {
      return;
    }

    syncedRef.current = true;
    syncUser().catch(() => {
      syncedRef.current = false;
    });
  }, [isAuthenticated, isLoading, syncUser]);

  return null;
}
