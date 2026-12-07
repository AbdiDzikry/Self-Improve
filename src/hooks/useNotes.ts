import { useState, useEffect, useCallback } from 'react';
import type { Note } from '../types/note';

const STORAGE_KEY = 'self-improve-notes-v1';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    // Auto-purge notes that have been in trash for >= 30 days
    return parsed.filter(
      (n: Note) => !n.deletedAt || now - n.deletedAt < THIRTY_DAYS_MS
    );
  } catch {
    return [];
  }
}

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>(loadNotes);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage quota errors
    }
  }, [notes]);

  const addNote = useCallback(
    (title: string, content: string, pinned = false, board?: string) => {
      const now = Date.now();
      const newNote: Note = {
        id: crypto.randomUUID(),
        title: title.trim(),
        content: content.trim(),
        pinned,
        board,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };
      setNotes((prev) => [newNote, ...prev]);
      return newNote;
    },
    []
  );

  const updateNote = useCallback(
    (
      id: string,
      updates: Partial<Pick<Note, 'title' | 'content' | 'pinned' | 'board'>>
    ) => {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === id
            ? { ...note, ...updates, updatedAt: Date.now() }
            : note
        )
      );
    },
    []
  );

  const moveToTrash = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, deletedAt: Date.now(), pinned: false } : note
      )
    );
  }, []);

  const restoreNote = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, deletedAt: null, updatedAt: Date.now() } : note
      )
    );
  }, []);

  const permanentDelete = useCallback((id: string) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }, []);

  const emptyTrash = useCallback(() => {
    setNotes((prev) => prev.filter((note) => !note.deletedAt));
  }, []);

  const togglePin = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, pinned: !note.pinned } : note
      )
    );
  }, []);

  const activeNotes = notes
    .filter((n) => !n.deletedAt)
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });

  const trashedNotes = notes
    .filter((n) => Boolean(n.deletedAt))
    .sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0));

  return {
    notes: activeNotes,
    trashedNotes,
    addNote,
    updateNote,
    moveToTrash,
    restoreNote,
    permanentDelete,
    emptyTrash,
    togglePin,
  };
}
