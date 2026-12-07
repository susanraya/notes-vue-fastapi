import { beforeEach, describe, expect, it } from "vitest";

import {
  createNote,
  deleteNote,
  getNote,
  listNotes,
  restoreNote,
  searchNotes,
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

  it("[AC-017] does not reseed once a store already exists", () => {
    const seed = [
      {
        id: "n-1",
        title: "A",
        content: "a",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-01T10:00:00.000Z",
      },
      {
        id: "n-2",
        title: "B",
        content: "b",
        created_at: "2026-12-02T10:00:00.000Z",
        updated_at: "2026-12-02T10:00:00.000Z",
      },
    ];
    seedNotes(seed);

    createNote({ title: "C", content: "c" });
    const again = seedNotes(seed);

    expect(again.map((n) => n.title)).toEqual(["C", "B", "A"]);
  });

  it("[AC-011] orders the list with the most recently edited note first", () => {
    seedNotes([
      {
        id: "n-1",
        title: "Oldest edit",
        content: "a",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-01T10:00:00.000Z",
      },
      {
        id: "n-2",
        title: "Most recent edit",
        content: "b",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-05T10:00:00.000Z",
      },
      {
        id: "n-3",
        title: "Middle edit",
        content: "c",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-03T10:00:00.000Z",
      },
    ]);

    expect(listNotes().map((n) => n.title)).toEqual([
      "Most recent edit",
      "Middle edit",
      "Oldest edit",
    ]);
  });

  it("[AC-012] moves a note to the top of the list once its edit is saved", () => {
    seedNotes([
      {
        id: "n-1",
        title: "Top before edit",
        content: "a",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-05T10:00:00.000Z",
      },
      {
        id: "n-2",
        title: "Edited to the top",
        content: "b",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-01T10:00:00.000Z",
      },
    ]);

    expect(listNotes().map((n) => n.id)).toEqual(["n-1", "n-2"]);

    updateNote("n-2", { content: "b, edited just now" });

    expect(listNotes().map((n) => n.id)).toEqual(["n-2", "n-1"]);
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

  it("[AC-014] matches a term against the title and the content, ignoring case", () => {
    const notes = [
      {
        id: "n-1",
        title: "Boiler service",
        content: "Kieran rang back about the quote",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-01T10:00:00.000Z",
      },
      {
        id: "n-2",
        title: "Reading list",
        content: "Piranesi is on hold",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-02T10:00:00.000Z",
      },
    ];

    expect(searchNotes(notes, "kieran").map((n) => n.id)).toEqual(["n-1"]);
    expect(searchNotes(notes, "PIRANESI").map((n) => n.id)).toEqual(["n-2"]);
  });

  it("[AC-015] returns no notes when the term matches nothing", () => {
    const notes = [
      {
        id: "n-1",
        title: "Boiler service",
        content: "Kieran rang back",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-01T10:00:00.000Z",
      },
    ];

    expect(searchNotes(notes, "xyzzy")).toEqual([]);
  });

  it("[AC-016] returns the full list unchanged when the term is blank or only whitespace", () => {
    const notes = [
      {
        id: "n-1",
        title: "Boiler service",
        content: "Kieran rang back",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-01T10:00:00.000Z",
      },
      {
        id: "n-2",
        title: "Reading list",
        content: "Piranesi is on hold",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-02T10:00:00.000Z",
      },
    ];

    expect(searchNotes(notes, "")).toEqual(notes);
    expect(searchNotes(notes, "   ")).toEqual(notes);
  });
});
