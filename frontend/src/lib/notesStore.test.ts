import { beforeEach, describe, expect, it } from "vitest";

import {
  createNote,
  deleteNote,
  getNote,
  listNotes,
  restoreNote,
  seedNotes,
  updateNote,
} from "./notesStore";

describe("notesStore", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("[AC-017] seeds the store from the given list the first time there is nothing saved", () => {
    const seed = [
      {
        id: "n-1",
        title: "First",
        content: "First content",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-01T10:00:00.000Z",
      },
    ];

    const result = seedNotes(seed);

    expect(result).toEqual(seed);
    expect(listNotes()).toEqual(seed);
  });

  it("[AC-017] does not reseed once a store already exists, and order is preserved", () => {
    const seed = [
      { id: "n-1", title: "A", content: "a", created_at: "t1", updated_at: "t1" },
      { id: "n-2", title: "B", content: "b", created_at: "t2", updated_at: "t2" },
    ];
    seedNotes(seed);

    createNote({ title: "C", content: "c" });
    const again = seedNotes(seed);

    expect(again.map((n) => n.title)).toEqual(["C", "A", "B"]);
  });

  it("[AC-018] creates a note with no network call and it is readable right away", () => {
    const created = createNote({ title: "Shopping", content: "Milk, eggs" });

    expect(created.id).toBeTruthy();
    expect(created.title).toBe("Shopping");
    expect(getNote(created.id)).toEqual(created);
    expect(listNotes()[0]).toEqual(created);
  });

  it("[AC-018] updates a note in place and bumps its updated_at", async () => {
    const created = createNote({ title: "Original", content: "first draft" });
    await new Promise((resolve) => setTimeout(resolve, 5));

    const updated = updateNote(created.id, { title: "Changed", content: "second draft" });

    expect(updated).not.toBeNull();
    expect(updated!.title).toBe("Changed");
    expect(updated!.content).toBe("second draft");
    expect(updated!.created_at).toBe(created.created_at);
    expect(updated!.updated_at).not.toBe(created.updated_at);
    expect(getNote(created.id)!.title).toBe("Changed");
  });

  it("[AC-018] returns null updating a note that does not exist", () => {
    expect(updateNote("missing", { title: "x" })).toBeNull();
  });

  it("[AC-018] deletes a note and it is gone from the list", () => {
    const created = createNote({ title: "Temp", content: "temp" });

    deleteNote(created.id);

    expect(getNote(created.id)).toBeUndefined();
    expect(listNotes()).toEqual([]);
  });

  it("[AC-017] keeps notes present with content and order preserved across a fresh read of the store", () => {
    const first = createNote({ title: "One", content: "one" });
    const second = createNote({ title: "Two", content: "two" });

    // simulate "reopening the app": read the store fresh, with no re-seeding
    const reread = listNotes();

    expect(reread.map((n) => n.id)).toEqual([second.id, first.id]);
    expect(reread[1]).toEqual(first);
  });

  it("[AC-017] restores a deleted note without duplicating one that is still present", () => {
    const note = createNote({ title: "Keep me", content: "keep" });
    deleteNote(note.id);

    restoreNote(note);
    restoreNote(note);

    expect(listNotes().filter((n) => n.id === note.id)).toHaveLength(1);
  });
});
