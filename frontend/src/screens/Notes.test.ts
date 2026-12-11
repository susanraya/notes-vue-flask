import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter, type RouteRecordRaw } from "vue-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Notes from "./Notes.vue";
import { notes as notesStore, updateNote } from "@/lib/notes";

const routes: RouteRecordRaw[] = [
  { path: "/", component: { template: "<div />" } },
  { path: "/notes", component: Notes },
  { path: "/note", component: { template: "<div />" } },
  { path: "/about", component: { template: "<div />" } },
];

async function mountNotes() {
  const router = createRouter({ history: createMemoryHistory(), routes });
  await router.push("/notes");
  await router.isReady();
  const wrapper = mount(Notes, { global: { plugins: [router] } });
  await flushPromises();
  // The screen shows a brief loading skeleton before the real list renders.
  await new Promise((resolve) => setTimeout(resolve, 600));
  await flushPromises();
  return { wrapper, router };
}

function titlesInOrder(wrapper: Awaited<ReturnType<typeof mountNotes>>["wrapper"]): string[] {
  return wrapper.findAll("span.font-medium").map((el) => el.text());
}

describe("Notes", () => {
  beforeEach(() => {
    notesStore.value = [
      { id: "a", text: "First note\nbody", updatedAt: "2026-12-01T10:00:00.000Z" },
      { id: "b", text: "Second note\nbody", updatedAt: "2026-12-02T10:00:00.000Z" },
      { id: "c", text: "Third note\nbody", updatedAt: "2026-12-03T10:00:00.000Z" },
    ];
  });

  it("[AC-005] moves an edited note to the top of the list as the most recently edited", async () => {
    const { wrapper } = await mountNotes();
    expect(titlesInOrder(wrapper)[0]).toBe("Third note");

    updateNote("a", "First note, now updated");
    await flushPromises();

    expect(titlesInOrder(wrapper)[0]).toBe("First note, now updated");
  });

  it("[AC-005] opens a note carrying its id so the edit is saved to that note", async () => {
    const { wrapper, router } = await mountNotes();
    const pushSpy = vi.spyOn(router, "push");

    const firstRow = wrapper.find('ul[role="list"] li button');
    await firstRow.trigger("click");
    await flushPromises();

    expect(pushSpy).toHaveBeenCalledWith(
      expect.objectContaining({ path: "/note", query: { id: "c" } }),
    );
  });
});
