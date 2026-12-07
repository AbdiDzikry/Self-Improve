import type { Note } from '../types/note';
import { NoteEditorPane } from './NoteEditorPane';

interface NoteEditorModalProps {
  note: Note | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, content: string, pinned: boolean, board?: string) => void;
  onDelete?: (id: string) => void;
  onDevelopWithAI?: (title: string, content: string) => void;
}

export function NoteEditorModal({
  note,
  isOpen,
  onClose,
  onSave,
  onDelete,
  onDevelopWithAI,
}: NoteEditorModalProps) {
  if (!isOpen) return null;

  return (
    <div className="animate-ios-slide-up fixed inset-0 z-50 md:hidden">
      <NoteEditorPane
        note={note}
        isNew={!note}
        showBackButton
        onBack={onClose}
        onSave={onSave}
        onDelete={onDelete}
        onDevelopWithAI={onDevelopWithAI}
      />
    </div>
  );
}
