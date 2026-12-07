import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Help from "./Help.vue";
import { api } from "@/api/client";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn() },
}));

const mockGet = api.GET as unknown as ReturnType<typeof vi.fn>;

async function mountHelp(): Promise<VueWrapper> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/help", component: Help },
      { path: "/notes", component: { template: "<div />" } },
      { path: "/note", component: { template: "<div />" } },
    ],
  });
  await router.push("/help");
  await router.isReady();
  const wrapper = mount(Help, { global: { plugins: [router] } });
  await flushPromises();
  return wrapper;
}

const SECTIONS = [
  {
    title: "Creating, editing, deleting and searching notes",
    body: "Create a note with New note, edit it by opening it and typing, delete it with Delete note after confirming, and search with the search field at the top of your list.",
  },
  {
    title: "Where your notes live",
    body: "Notes are stored only in this browser, on this device. There is no backup, no export and no cross-device sync. Clearing your browser data erases them permanently.",
  },
];

describe("Help", () => {
  beforeEach(() => {
    mockGet.mockReset();
  });

  it("[AC-024] shows a loading state while the documentation is fetched", async () => {
    let resolve: (value: unknown) => void = () => {};
    mockGet.mockReturnValue(
      new Promise((r) => {
        resolve = r;
      }),
    );

    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/help", component: Help },
        { path: "/notes", component: { template: "<div />" } },
        { path: "/note", component: { template: "<div />" } },
      ],
    });
    await router.push("/help");
    await router.isReady();
    const wrapper = mount(Help, { global: { plugins: [router] } });
    await flushPromises();

    expect(wrapper.find('[aria-busy="true"]').exists()).toBe(true);

    resolve({ data: { sections: SECTIONS }, error: undefined });
    await flushPromises();
  });

  it("[AC-024] explains how to create, edit, delete and search notes once the documentation loads", async () => {
    mockGet.mockResolvedValue({ data: { sections: SECTIONS }, error: undefined });

    const wrapper = await mountHelp();

    expect(wrapper.text()).toContain("Creating, editing, deleting and searching notes");
    expect(wrapper.text()).toContain(
      "Create a note with New note, edit it by opening it and typing, delete it with Delete note after confirming, and search with the search field at the top of your list.",
    );
  });

  it("[AC-025] states that notes are stored only on this device with no backup, export or sync, and that clearing browser data erases them", async () => {
    mockGet.mockResolvedValue({ data: { sections: SECTIONS }, error: undefined });

    const wrapper = await mountHelp();

    const nav = wrapper.findAll("button").find((b) => b.text() === "Where your notes live");
    expect(nav).toBeTruthy();
    await nav!.trigger("click");
    await flushPromises();

    expect(wrapper.text()).toContain(
      "Notes are stored only in this browser, on this device. There is no backup, no export and no cross-device sync. Clearing your browser data erases them permanently.",
    );
  });

  it("[AC-024] shows an error state and lets the user retry when the documentation cannot be read", async () => {
    mockGet.mockResolvedValueOnce({ data: undefined, error: { detail: "boom" } });

    const wrapper = await mountHelp();

    expect(wrapper.text()).toContain("The help text could not be read");

    mockGet.mockResolvedValueOnce({ data: { sections: SECTIONS }, error: undefined });
    const retryButton = wrapper
      .findAll("button")
      .find((b) => b.text() === "Load the help text again");
    expect(retryButton).toBeTruthy();
    await retryButton!.trigger("click");
    await flushPromises();

    expect(wrapper.text()).toContain("Creating, editing, deleting and searching notes");
  });

  it("[AC-024] shows an empty state when the documentation has no content", async () => {
    mockGet.mockResolvedValue({ data: { sections: [] }, error: undefined });

    const wrapper = await mountHelp();

    expect(wrapper.text()).toContain("No help topics are available");
  });

  it("[AC-024] filters topics as the user searches and restores them once cleared", async () => {
    mockGet.mockResolvedValue({ data: { sections: SECTIONS }, error: undefined });

    const wrapper = await mountHelp();

    const search = wrapper.find('input[type="search"]');
    await search.setValue("backup");
    await flushPromises();

    expect(wrapper.text()).toContain("Where your notes live");
    expect(wrapper.text()).not.toContain("Creating, editing, deleting and searching notes");

    const clearButton = wrapper
      .findAll("button")
      .find((b) => b.attributes("aria-label") === "Clear the help search");
    await clearButton!.trigger("click");
    await flushPromises();

    expect(wrapper.text()).toContain("Creating, editing, deleting and searching notes");
    expect(wrapper.text()).toContain("Where your notes live");
  });
});
