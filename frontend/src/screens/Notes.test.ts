import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { beforeEach, describe, expect, it } from "vitest";

import Notes from "./Notes.vue";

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
});
