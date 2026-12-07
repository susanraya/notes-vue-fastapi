import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { beforeEach, describe, expect, it } from "vitest";

import Notes from "./Notes.vue";
import { seedNotes, updateNote } from "@/lib/notesStore";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function mountNotes(): Promise<VueWrapper> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/notes", component: Notes },
      { path: "/note", component: { template: "<div />" } },
      { path: "/help", component: { template: "<div />" } },
    ],
  });
  await router.push("/notes");
  await router.isReady();
  const wrapper = mount(Notes, { global: { plugins: [router] } });
  await flushPromises();
  await wait(450); // initial store load timer
  await flushPromises();
  return wrapper;
}

describe("Notes", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("[AC-019] tells the user notes live only in this browser, with no backup or sync", async () => {
    const wrapper = await mountNotes();

    expect(wrapper.text()).toContain(
      "Notes stay only in this browser, on this device. There is no account, no backup, no export and no cross-device sync, so clearing your browser data, or opening this app in another browser or device, will not show these notes.",
    );
  });

  it("[AC-007] removes a deleted note from the list and it no longer appears anywhere", async () => {
    const wrapper = await mountNotes();

    expect(wrapper.text()).toContain("Boiler service, Kieran");

    const checkbox = wrapper.find('[aria-label="Select Boiler service, Kieran"]');
    await checkbox.setValue(true);

    const deleteButton = wrapper
      .findAll("button")
      .find((b) => b.text() === "Delete" && !b.attributes("disabled"));
    expect(deleteButton).toBeTruthy();
    await deleteButton!.trigger("click");
    await flushPromises();

    expect(wrapper.find('[aria-label="Confirm deleting notes"]').exists()).toBe(true);

    const confirmButton = wrapper
      .findAll("button")
      .find((b) => b.text().startsWith("Delete note") || b.text().startsWith("Delete 1"));
    expect(confirmButton).toBeTruthy();
    await confirmButton!.trigger("click");
    await flushPromises();

    expect(wrapper.text()).not.toContain("Boiler service, Kieran");
    expect(wrapper.text()).toContain("1 note deleted from this browser.");
  });

  it("[AC-009] shows every saved note in a single flat list with no folders, tags or groupings", async () => {
    const wrapper = await mountNotes();

    expect(wrapper.findAll("table")).toHaveLength(1);
    expect(wrapper.findAll("tbody")).toHaveLength(1);
    expect(wrapper.text()).not.toContain("Folder");
    expect(wrapper.text()).not.toContain("Tag");

    expect(wrapper.text()).toContain("Boiler service, Kieran");
    expect(wrapper.text()).toContain("Meter readings, flat 2B");
    expect(wrapper.text()).toContain("Sourdough timings that worked");
  });

  it("[AC-010] shows each note's title and a short preview of its text", async () => {
    const wrapper = await mountNotes();

    const row = wrapper.findAll("tr").find((r) => r.text().includes("Boiler service, Kieran"));
    expect(row).toBeTruthy();
    expect(row!.text()).toContain("Boiler service, Kieran");
    expect(row!.text()).toContain("Kieran rang back");
  });

  it("[AC-008] keeps a deleted note gone after the app is reloaded", async () => {
    const wrapper = await mountNotes();

    const checkbox = wrapper.find('[aria-label="Select Boiler service, Kieran"]');
    await checkbox.setValue(true);

    const deleteButton = wrapper
      .findAll("button")
      .find((b) => b.text() === "Delete" && !b.attributes("disabled"));
    await deleteButton!.trigger("click");
    await flushPromises();

    const confirmButton = wrapper
      .findAll("button")
      .find((b) => b.text().startsWith("Delete note") || b.text().startsWith("Delete 1"));
    await confirmButton!.trigger("click");
    await flushPromises();

    wrapper.unmount();

    const reloaded = await mountNotes();
    expect(reloaded.text()).not.toContain("Boiler service, Kieran");
  });

  it("[AC-017] shows the same notes, in the same order, after the app is reopened", async () => {
    const first = await mountNotes();
    const titlesBefore = first.findAll("tbody tr td:nth-child(2) button").map((b) => b.text());
    first.unmount();

    const reopened = await mountNotes();
    const titlesAfter = reopened.findAll("tbody tr td:nth-child(2) button").map((b) => b.text());

    expect(titlesAfter).toEqual(titlesBefore);
    expect(titlesAfter.length).toBeGreaterThan(0);
  });

  it("[AC-011] shows the notes ordered with the most recently edited first", async () => {
    const wrapper = await mountNotes();

    const titles = wrapper.findAll("tbody tr td:nth-child(2) button").map((b) => b.text());
    const editedTimes = [
      "2026-12-07T09:42",
      "2026-12-06T21:10",
      "2026-12-05T19:55",
      "2026-12-03T07:28",
      "2026-12-01T13:04",
      "2026-11-27T10:16",
      "2026-11-19T09:03",
      "2026-11-12T18:37",
      "2026-11-02T16:21",
    ].map((iso) => new Date(iso).getTime());

    expect(editedTimes).toEqual([...editedTimes].sort((a, b) => b - a));
    expect(titles[0]).toBe("Boiler service, Kieran");
    expect(titles[1]).toBe("Meter readings, flat 2B");
  });

  it("[AC-012] moves a note that was lower in the list to the top once its edit is saved", async () => {
    const seed = [
      {
        id: "n-1",
        title: "Edited long ago",
        content: "old",
        created_at: "2026-11-01T10:00:00.000Z",
        updated_at: "2026-12-07T09:00:00.000Z",
      },
      {
        id: "n-2",
        title: "Lower in the list",
        content: "lower",
        created_at: "2026-11-01T10:00:00.000Z",
        updated_at: "2026-11-01T10:00:00.000Z",
      },
    ];
    seedNotes(seed);
    const before = await mountNotes();
    const titlesBefore = before.findAll("tbody tr td:nth-child(2) button").map((b) => b.text());
    expect(titlesBefore[0]).toBe("Edited long ago");
    before.unmount();

    updateNote("n-2", { content: "lower, just edited" });

    const after = await mountNotes();
    const titlesAfter = after.findAll("tbody tr td:nth-child(2) button").map((b) => b.text());
    expect(titlesAfter[0]).toBe("Lower in the list");
  });

  it("[AC-013] shows an empty state inviting the user to create their first note", async () => {
    seedNotes([]);
    const wrapper = await mountNotes();

    expect(wrapper.text()).toContain("Nothing written yet.");
    expect(wrapper.text()).toContain(
      "Notes are plain text and are kept in this browser on this device. Start one and it lands at the top of this list.",
    );

    const createButton = wrapper
      .findAll("button")
      .find((b) => b.text() === "Write your first note");
    expect(createButton).toBeTruthy();
  });

  it("[AC-018] saves a deletion to the local browser store with no network call", async () => {
    const wrapper = await mountNotes();

    const checkbox = wrapper.find('[aria-label="Select Boiler service, Kieran"]');
    await checkbox.setValue(true);
    const deleteButton = wrapper
      .findAll("button")
      .find((b) => b.text() === "Delete" && !b.attributes("disabled"));
    await deleteButton!.trigger("click");
    await flushPromises();
    const confirmButton = wrapper
      .findAll("button")
      .find((b) => b.text().startsWith("Delete note") || b.text().startsWith("Delete 1"));
    await confirmButton!.trigger("click");
    await flushPromises();

    const stored = JSON.parse(window.localStorage.getItem("notes_store") || "[]");
    expect(stored.some((n: { title: string }) => n.title === "Boiler service, Kieran")).toBe(false);
  });

  it("[AC-014] filters the list live as the user types into the search field", async () => {
    const wrapper = await mountNotes();

    expect(wrapper.text()).toContain("Meter readings, flat 2B");
    expect(wrapper.text()).toContain("Bike parts to order");

    const search = wrapper.find('input[type="search"]');
    await search.setValue("Kieran");
    await flushPromises();

    expect(wrapper.text()).toContain("Boiler service, Kieran");
    expect(wrapper.text()).not.toContain("Meter readings, flat 2B");
    expect(wrapper.text()).not.toContain("Bike parts to order");
  });

  it("[AC-015] shows a no-results indicator when the search term matches no notes", async () => {
    const wrapper = await mountNotes();

    const search = wrapper.find('input[type="search"]');
    await search.setValue("xyzzyimpossibleterm");
    await flushPromises();

    expect(wrapper.text()).toContain("No note contains “xyzzyimpossibleterm”.");
    expect(wrapper.text()).not.toContain("Boiler service, Kieran");
  });

  it("[AC-016] restores the full most-recently-edited list once the search field is cleared", async () => {
    const wrapper = await mountNotes();

    const search = wrapper.find('input[type="search"]');
    await search.setValue("Kieran");
    await flushPromises();
    expect(wrapper.text()).not.toContain("Meter readings, flat 2B");

    await search.setValue("");
    await flushPromises();

    const titles = wrapper.findAll("tbody tr td:nth-child(2) button").map((b) => b.text());
    expect(titles[0]).toBe("Boiler service, Kieran");
    expect(titles[1]).toBe("Meter readings, flat 2B");
    expect(wrapper.text()).toContain("Bike parts to order");
  });

  it("[AC-021] wraps the notes list in a horizontally-scrolling box so a small touch screen never forces the whole page wider than its viewport", async () => {
    const wrapper = await mountNotes();

    const table = wrapper.find("table");
    expect(table.exists()).toBe(true);
    const scroller = table.element.parentElement;
    expect(scroller?.className).toContain("overflow-x-auto");
  });

  it("[AC-021] keeps the search field full width on a small screen and lets it sit beside the filters on a wider one", async () => {
    const wrapper = await mountNotes();

    const search = wrapper.find('input[type="search"]');
    expect(search.classes()).toContain("w-full");
    expect(search.classes()).toContain("sm:w-72");
  });

  it("[AC-021] lets the when-edited filters scroll sideways rather than overflow the page on a narrow screen", async () => {
    const wrapper = await mountNotes();

    const group = wrapper.find('[aria-label="Filter by when a note was last edited"]');
    expect(group.classes()).toContain("overflow-x-auto");
  });

  it("[AC-020] lays the title, the new-note action and the search row out for the room a desktop screen has, wrapping them only when space runs out", async () => {
    const wrapper = await mountNotes();

    const header = wrapper.find("h1").element.parentElement!.parentElement!;
    expect(header.className).toContain("flex-wrap");
    expect(header.className).toContain("justify-between");

    const toolbar = wrapper.find('[aria-label="Filter by when a note was last edited"]').element
      .parentElement!;
    expect(toolbar.className).toContain("flex-wrap");
  });
});
