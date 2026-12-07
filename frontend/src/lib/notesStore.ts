// AC-017 / AC-018: notes are the user's only data store. There is no server-side
// storage and no REST API for notes — every create, edit and delete goes straight to
// this browser's local storage, with no network call involved, and the same list
// (with its order) comes back exactly as it was left when the app is reopened.
export type NoteRecord = {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

const STORAGE_KEY = "notes_store";

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `n-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function cloneNotes(notes: NoteRecord[]): NoteRecord[] {
  return notes.map((n) => ({ ...n }));
}

// AC-011 / AC-012: the list is always handed out most-recently-edited first. A saved
// edit bumps updated_at, so the very next read puts that note back at the top.
function sortByRecency(notes: NoteRecord[]): NoteRecord[] {
  return [...notes].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
  );
}

// The order written to storage is just insertion order; it is readAll's callers
// (listNotes, seedNotes) that apply the most-recently-edited-first order.
function readAll(): NoteRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(notes: NoteRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Storage unavailable (private mode, quota): the change stays in memory only.
  }
}

// Reads the persisted note list. The first time there is nothing to read, `seed`
// becomes the starting list and is written through so later reads (and the other
// screen) see the same notes.
export function seedNotes(seed: NoteRecord[]): NoteRecord[] {
  if (typeof window === "undefined") return sortByRecency(cloneNotes(seed));
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const initial = cloneNotes(seed);
      writeAll(initial);
      return sortByRecency(initial);
    }
    const parsed = JSON.parse(raw);
    return sortByRecency(Array.isArray(parsed) ? parsed : cloneNotes(seed));
  } catch {
    return sortByRecency(cloneNotes(seed));
  }
}

// AC-011: always most-recently-edited first.
export function listNotes(): NoteRecord[] {
  return sortByRecency(readAll());
}

export function getNote(id: string): NoteRecord | undefined {
  return readAll().find((n) => n.id === id);
}

export function createNote(input: { title: string; content: string }): NoteRecord {
  const stamp = new Date().toISOString();
  const note: NoteRecord = {
    id: newId(),
    title: input.title,
    content: input.content,
    created_at: stamp,
    updated_at: stamp,
  };
  const notes = readAll();
  notes.unshift(note);
  writeAll(notes);
  return note;
}

export function updateNote(
  id: string,
  patch: { title?: string; content?: string },
): NoteRecord | null {
  const notes = readAll();
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return null;
  const updated: NoteRecord = {
    ...notes[index],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  notes[index] = updated;
  writeAll(notes);
  return updated;
}

export function deleteNote(id: string): void {
  const notes = readAll().filter((n) => n.id !== id);
  writeAll(notes);
}

// Puts a full record back (used to undo a delete): a no-op if a note with that id is
// already present, so it never duplicates one.
export function restoreNote(note: NoteRecord): NoteRecord {
  const notes = readAll();
  if (!notes.some((n) => n.id === note.id)) {
    notes.unshift({ ...note });
    writeAll(notes);
  }
  return note;
}

// AC-014 / AC-015 / AC-016: a blank (or whitespace-only) term matches everything, so
// clearing the search field restores the full list in whatever order it was given.
// Otherwise a note matches when its title or its text contains the term, ignoring case.
export function searchNotes(notes: NoteRecord[], term: string): NoteRecord[] {
  const q = term.trim().toLowerCase();
  if (!q) return notes;
  return notes.filter((n) => `${n.title} ${n.content}`.toLowerCase().includes(q));
}
