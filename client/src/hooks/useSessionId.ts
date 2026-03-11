import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const SESSION_KEY = 'rick_morty_session_id';

/**
 * Returns a stable session ID stored in localStorage.
 * This is used to persist favorites across page reloads without auth.
 */
export function useSessionId(): string {
  const [sessionId] = useState<string>(() => {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const newId = uuidv4();
    localStorage.setItem(SESSION_KEY, newId);
    return newId;
  });

  return sessionId;
}
