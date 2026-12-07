export type NoteBoard = 'Bisnis' | 'Konten' | 'Pribadi' | 'Tech';

export interface Note {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  board?: string;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number | null;
}
