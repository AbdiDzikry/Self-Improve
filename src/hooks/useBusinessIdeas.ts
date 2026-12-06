import { useState, useEffect, useCallback } from 'react';
import type { BusinessIdea } from '../types/business';

const STORAGE_KEY = 'self-improve-business-v1';

function loadIdeas(): BusinessIdea[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useBusinessIdeas() {
  const [ideas, setIdeas] = useState<BusinessIdea[]>(loadIdeas);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
    } catch {
      // Ignore storage quota errors
    }
  }, [ideas]);

  const addIdea = useCallback(
    (data: Omit<BusinessIdea, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = Date.now();
      const newIdea: BusinessIdea = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      setIdeas((prev) => [newIdea, ...prev]);
      return newIdea;
    },
    []
  );

  const updateIdea = useCallback(
    (
      id: string,
      updates: Partial<Omit<BusinessIdea, 'id' | 'createdAt' | 'updatedAt'>>
    ) => {
      setIdeas((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, ...updates, updatedAt: Date.now() } : item
        )
      );
    },
    []
  );

  const deleteIdea = useCallback((id: string) => {
    setIdeas((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const sortedIdeas = [...ideas].sort((a, b) => b.updatedAt - a.updatedAt);

  return {
    ideas: sortedIdeas,
    addIdea,
    updateIdea,
    deleteIdea,
  };
}
