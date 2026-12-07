import { useState, useEffect, useCallback } from 'react';

const BOARDS_STORAGE_KEY = 'self-improve-boards-v1';
const DEFAULT_BOARDS = ['Bisnis', 'Konten', 'Pribadi', 'Tech'];

function loadBoards(): string[] {
  try {
    const raw = localStorage.getItem(BOARDS_STORAGE_KEY);
    if (!raw) return DEFAULT_BOARDS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_BOARDS;
  } catch {
    return DEFAULT_BOARDS;
  }
}

export function useBoards() {
  const [boards, setBoards] = useState<string[]>(loadBoards);

  useEffect(() => {
    try {
      localStorage.setItem(BOARDS_STORAGE_KEY, JSON.stringify(boards));
    } catch {
      // Ignore storage errors
    }
  }, [boards]);

  const addBoard = useCallback((name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setBoards((prev) =>
      prev.some((b) => b.toLowerCase() === clean.toLowerCase())
        ? prev
        : [...prev, clean]
    );
  }, []);

  return { boards, addBoard };
}
