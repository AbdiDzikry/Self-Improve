import type { Note } from '../types/note';
import { NoteEditorPane } from './NoteEditorPane';

interface NoteEditorModalProps {
  note: Note | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, content: string, pinned: boolean) => void;
  onDelete?: (id: string) => void;
}

export function NoteEditorModal({
  note,
  isOpen,
  onClose,
  onSave,
  onDelete,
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
      />
    </div>
  );
}
