import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it } from "vitest";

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
});
