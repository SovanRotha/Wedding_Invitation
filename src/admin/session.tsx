"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Ability, User } from "./types";

const SessionContext = createContext<User | null>(null);

export function SessionProvider({ user, children }: { user: User; children: ReactNode }) {
  return <SessionContext.Provider value={user}>{children}</SessionContext.Provider>;
}

export function useUser(): User {
  const user = useContext(SessionContext);
  if (!user) throw new Error("useUser must be used inside the dashboard");
  return user;
}

/** Only tidies the interface. Laravel enforces every permission itself. */
export const useCan = (ability: Ability) => useUser().abilities.includes(ability);
