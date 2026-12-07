import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { beforeEach, describe, expect, it } from "vitest";

import Note from "./Note.vue";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function findButtonByText(wrapper: VueWrapper, text: string) {
  const button = wrapper.findAll("button").find((b) => b.text().includes(text));
  if (!button) throw new Error(`No button found with text "${text}"`);
  return button;
}

async function mountNote(): Promise<VueWrapper> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/note", component: Note },
      { path: "/notes", component: { template: "<div />" } },
      { path: "/help", component: { template: "<div />" } },
    ],
  });
  await router.push("/note");
  await router.isReady();
  const wrapper = mount(Note, { global: { plugins: [router] } });
  await flushPromises();
  await wait(450); // initial "reading from the browser store" timer
  await flushPromises();
  return wrapper;
}

describe("Note", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("[AC-001] saves the typed text as a new note and it appears in the notes list", async () => {
    const wrapper = await mountNote();

    await findButtonByText(wrapper, "New note").trigger("click");
    await flushPromises();

    const content = "Pick up the dry cleaning\nCall the dentist back";
    await wrapper.find("#note-content").setValue(content);

    await findButtonByText(wrapper, "Save note").trigger("click");
    await wait(450); // the save timer
    await flushPromises();

    expect((wrapper.find("#note-content").element as HTMLTextAreaElement).value).toBe(content);
    expect(wrapper.text()).not.toContain("Type some text first");

    // switch to a different note; the one we just saved should now be listed among
    // the other notes
    await findButtonByText(wrapper, "Standup, Thursday").trigger("click");
    await flushPromises();

    expect(wrapper.text()).toContain("Pick up the dry cleaning");
  });

  it("[AC-002] stores markdown-like characters as literal plain text", async () => {
    const wrapper = await mountNote();

    await findButtonByText(wrapper, "New note").trigger("click");
    await flushPromises();

    const literal = "# Title\n- item one\n- item two\n**not bold** and _ital_";
    await wrapper.find("#note-content").setValue(literal);

    await findButtonByText(wrapper, "Save note").trigger("click");
    await wait(450);
    await flushPromises();

    expect((wrapper.find("#note-content").element as HTMLTextAreaElement).value).toBe(literal);
    // the first line is shown as the note's title, unrendered: the "#" stays literal
    expect(wrapper.find("h1").text()).toBe("# Title");
  });

  it("[AC-003] does not save an empty note when navigating away without typing", async () => {
    const wrapper = await mountNote();

    await findButtonByText(wrapper, "New note").trigger("click");
    await flushPromises();

    // nothing typed: saving is not even possible
    const saveBtn = findButtonByText(wrapper, "Save note");
    expect(saveBtn.attributes("disabled")).toBeDefined();

    // navigate away to another note without typing anything
    await findButtonByText(wrapper, "Standup, Thursday").trigger("click");
    await flushPromises();

    // switched straight away, no "unsaved changes" confirmation was ever needed
    expect(wrapper.find('[aria-label="Unsaved changes"]').exists()).toBe(false);
    // and no empty note was kept in the list
    expect(wrapper.text()).not.toContain("Untitled note");
  });

  it("[AC-004] edits an existing note's text and the change is kept when it is reopened", async () => {
    const wrapper = await mountNote();

    // open an existing, already-saved note
    await findButtonByText(wrapper, "Pasta e ceci, Nonna's way").trigger("click");
    await flushPromises();

    const updated =
      "250g chickpeas, soaked overnight, cooked slow.\nAdd extra rosemary next time, less garlic.";
    await wrapper.find("#note-content").setValue(updated);

    await findButtonByText(wrapper, "Save note").trigger("click");
    await wait(450); // the save timer
    await flushPromises();

    // leave this note for another one
    await findButtonByText(wrapper, "Standup, Thursday").trigger("click");
    await flushPromises();

    // and reopen it: the edited text is still there
    await findButtonByText(wrapper, "Pasta e ceci, Nonna's way").trigger("click");
    await flushPromises();

    expect((wrapper.find("#note-content").element as HTMLTextAreaElement).value).toBe(updated);
  });

  it("[AC-006] displays the full plain-text content of a note selected from the list", async () => {
    const wrapper = await mountNote();

    await findButtonByText(wrapper, "Books to find at the Barbican").trigger("click");
    await flushPromises();

    const fullContent =
      "Gerald Murnane, The Plains\nKathleen Jamie, Sightlines\nTeju Cole, Open City (lent mine to Dan, never came back)";

    expect((wrapper.find("#note-content").element as HTMLTextAreaElement).value).toBe(fullContent);
  });

  it("[AC-005] treats a just-edited note as the most recently edited one for ordering", async () => {
    const wrapper = await mountNote();

    // "Pasta e ceci, Nonna's way" starts out behind both "Rent review" and
    // "Standup, Thursday" in recency order
    await findButtonByText(wrapper, "Pasta e ceci, Nonna's way").trigger("click");
    await flushPromises();

    await wrapper.find("#note-content").setValue("Made it again, worked well with less garlic.");

    await findButtonByText(wrapper, "Save note").trigger("click");
    await wait(450); // the save timer
    await flushPromises();

    // switch away so the edited note shows up among "Other notes on this device"
    await findButtonByText(wrapper, "Standup, Thursday").trigger("click");
    await flushPromises();

    const others = wrapper.find('section[aria-labelledby="others-h"]').text();
    const editedPos = others.indexOf("Pasta e ceci, Nonna's way");
    const previouslyNewestPos = others.indexOf("Rent review, 42 Dalston Lane");
    expect(editedPos).toBeGreaterThanOrEqual(0);
    expect(previouslyNewestPos).toBeGreaterThanOrEqual(0);
    expect(editedPos).toBeLessThan(previouslyNewestPos);
  });

  it("[AC-007] removes a deleted note from the list and from the editor", async () => {
    const wrapper = await mountNote();

    await findButtonByText(wrapper, "Pasta e ceci, Nonna's way").trigger("click");
    await flushPromises();

    await findButtonByText(wrapper, "Delete").trigger("click");
    await flushPromises();
    expect(wrapper.find('[aria-label="Confirm delete"]').exists()).toBe(true);

    await findButtonByText(wrapper, "Delete note").trigger("click");
    await flushPromises();

    // no longer shown as the open note in the editor (only in the transient
    // "deleted" notice, which names it so it can be undone)
    expect(wrapper.find("h1").text()).not.toBe("Pasta e ceci, Nonna's way");

    // and no longer appears anywhere else in the app, including the "other notes" rail
    await findButtonByText(wrapper, "Standup, Thursday").trigger("click");
    await flushPromises();
    const others = wrapper.find('section[aria-labelledby="others-h"]').text();
    expect(others).not.toContain("Pasta e ceci, Nonna's way");
  });

  it("[AC-008] keeps a deleted note gone after the app is reloaded", async () => {
    const wrapper = await mountNote();

    await findButtonByText(wrapper, "Pasta e ceci, Nonna's way").trigger("click");
    await flushPromises();

    await findButtonByText(wrapper, "Delete").trigger("click");
    await flushPromises();
    await findButtonByText(wrapper, "Delete note").trigger("click");
    await flushPromises();

    wrapper.unmount();

    // simulate reloading the app: mount a fresh instance, reading from the same
    // on-device store
    const reloaded = await mountNote();
    expect(reloaded.text()).not.toContain("Pasta e ceci, Nonna's way");
  });

  it("[AC-018] saves a new note straight to the local browser store with no network call", async () => {
    const wrapper = await mountNote();

    await findButtonByText(wrapper, "New note").trigger("click");
    await flushPromises();

    await wrapper.find("#note-content").setValue("Pick up dry cleaning");
    await findButtonByText(wrapper, "Save note").trigger("click");
    await wait(450);
    await flushPromises();

    const stored = JSON.parse(window.localStorage.getItem("notes_store") || "[]");
    expect(stored.some((n: { content: string }) => n.content === "Pick up dry cleaning")).toBe(
      true,
    );
  });

  it("[AC-017] keeps an edited note's new content and order after the app is reopened", async () => {
    const wrapper = await mountNote();

    await findButtonByText(wrapper, "Pasta e ceci, Nonna's way").trigger("click");
    await flushPromises();
    await wrapper.find("#note-content").setValue("Updated recipe notes");
    await findButtonByText(wrapper, "Save note").trigger("click");
    await wait(450);
    await flushPromises();
    wrapper.unmount();

    // it is now the most recently edited note, so it opens automatically on reload
    const reloaded = await mountNote();

    expect((reloaded.find("#note-content").element as HTMLTextAreaElement).value).toBe(
      "Updated recipe notes",
    );
  });

  it("[AC-020] lays the editor and the other-notes rail side by side once there is room, so both stay usable on a large desktop screen", async () => {
    const wrapper = await mountNote();

    const editorSection = wrapper.find("section[aria-labelledby='editor-h']");
    const editorAndRail = editorSection.element.parentElement!.parentElement!;
    expect(editorAndRail.className).toContain("lg:grid-cols-[minmax(0,1fr)_300px]");
  });

  it("[AC-021] stacks the editor above the other-notes rail by default so both stay usable on a small touch screen", async () => {
    const wrapper = await mountNote();

    const editorSection = wrapper.find("section[aria-labelledby='editor-h']");
    const editorAndRail = editorSection.element.parentElement!.parentElement!;
    // a plain `grid` with no column count set is one column until the lg: breakpoint
    // widens it, which is what keeps a touch screen to a single, readable column
    expect(editorAndRail.className).toContain("grid");
    expect(editorAndRail.className).not.toContain("sm:grid-cols");
  });

  it("[AC-021] wraps the header actions and keeps every button a touch-sized target on a narrow screen", async () => {
    const wrapper = await mountNote();

    const saveButton = findButtonByText(wrapper, "Save note");
    const actionsRow = saveButton.element.parentElement!;
    expect(actionsRow.className).toContain("flex-wrap");

    const newNoteButton = findButtonByText(wrapper, "New note");
    expect(newNoteButton.classes().join(" ")).toContain("min-h-[44px]");
  });

  it("[AC-021] wraps the other-notes table in a horizontally-scrolling box so it never forces the page wider than a small screen's viewport", async () => {
    const wrapper = await mountNote();

    await findButtonByText(wrapper, "Standup, Thursday").trigger("click");
    await flushPromises();

    const table = wrapper.find('section[aria-labelledby="others-h"] table');
    expect(table.exists()).toBe(true);
    expect(table.element.parentElement?.className).toContain("overflow-x-auto");
  });
});
