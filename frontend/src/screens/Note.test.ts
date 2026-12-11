import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter, type RouteRecordRaw } from "vue-router";
import { beforeEach, describe, expect, it } from "vitest";

import Note from "./Note.vue";
import { notes as notesStore } from "@/lib/notes";

const routes: RouteRecordRaw[] = [
  { path: "/", component: { template: "<div />" } },
  { path: "/note", component: Note },
  { path: "/notes", component: { template: "<div />" } },
  { path: "/about", component: { template: "<div />" } },
];

async function mountNote() {
  const router = createRouter({ history: createMemoryHistory(), routes });
  await router.push("/note");
  await router.isReady();
  const wrapper = mount(Note, { global: { plugins: [router] } });
  await flushPromises();
  return { wrapper, router };
}

function findByText(wrapper: ReturnType<typeof mount>, selector: string, text: string) {
  return wrapper.findAll(selector).find((candidate) => candidate.text().trim() === text);
}

async function startNewNote(wrapper: Awaited<ReturnType<typeof mountNote>>["wrapper"]) {
  const newNoteButton = findByText(wrapper, "button", "New note");
  expect(newNoteButton).toBeTruthy();
  await newNoteButton!.trigger("click");
  await flushPromises();
}

describe("Note", () => {
  beforeEach(() => {
    // Each test starts from an empty, shared notes store, not whatever a previous test
    // (or the module's own seed data) left behind.
    notesStore.value = [];
  });

  it("[AC-002] offers only a plain-text field when starting a new note, with no rich-text, folder or tag controls", async () => {
    const { wrapper } = await mountNote();
    await startNewNote(wrapper);

    const textarea = wrapper.find("#note-text");
    expect(textarea.exists()).toBe(true);
    expect(textarea.element.tagName).toBe("TEXTAREA");

    // Nothing offers formatting, styling, folders or tags anywhere on the screen.
    expect(wrapper.find("select").exists()).toBe(false);
    expect(wrapper.find("[contenteditable]").exists()).toBe(false);
    expect(wrapper.text()).not.toMatch(/bold|italic|underline|heading|folder|tag/i);

    await textarea.setValue("Just plain text, nothing fancy.");
    expect((textarea.element as HTMLTextAreaElement).value).toBe("Just plain text, nothing fancy.");
  });

  it("[AC-001] saves a new note typed as plain text so it appears in the notes list", async () => {
    const { wrapper } = await mountNote();
    await startNewNote(wrapper);

    const textarea = wrapper.find("#note-text");
    await textarea.setValue("Pick up the dry cleaning before Thursday.");

    await wrapper.find("form").trigger("submit.prevent");
    await flushPromises();

    expect(notesStore.value).toHaveLength(1);
    expect(notesStore.value[0].text).toBe("Pick up the dry cleaning before Thursday.");
  });

  it("[AC-003] prevents saving a new note left empty, rather than creating a blank entry", async () => {
    const { wrapper } = await mountNote();
    await startNewNote(wrapper);

    await wrapper.find("form").trigger("submit.prevent");
    await flushPromises();

    expect(wrapper.text()).toContain(
      "This note has no text yet, so there is nothing to save. Type a line, or leave to discard it.",
    );
    expect(notesStore.value).toHaveLength(0);
  });

  it("[AC-003] still refuses to save when the new note's text is only whitespace", async () => {
    const { wrapper } = await mountNote();
    await startNewNote(wrapper);

    const textarea = wrapper.find("#note-text");
    await textarea.setValue("   \n   ");

    await wrapper.find("form").trigger("submit.prevent");
    await flushPromises();

    expect(wrapper.text()).toContain(
      "This note has no text yet, so there is nothing to save. Type a line, or leave to discard it.",
    );
    expect(notesStore.value).toHaveLength(0);
  });
});
