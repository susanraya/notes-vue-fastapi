import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it } from "vitest";

import App, { routes } from "./App.vue";

describe("App", () => {
  it("renders a screen inside the app shell and shows its menu", async () => {
    const router = createRouter({ history: createMemoryHistory(), routes });
    await router.push("/notes");
    await router.isReady();
    const wrapper = mount(App, { global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.text()).toContain("Notes");
  });

  it("[AC-022] boots straight into the Notes screen with no login, account or authentication step", async () => {
    const router = createRouter({ history: createMemoryHistory(), routes });
    await router.push("/");
    await router.isReady();
    const wrapper = mount(App, { global: { plugins: [router] } });
    await flushPromises();
    expect(router.currentRoute.value.path).toBe("/notes");
    const text = wrapper.text().toLowerCase();
    expect(text).not.toContain("log in");
    expect(text).not.toContain("sign in");
    expect(text).not.toContain("sign up");
    expect(text).not.toContain("password");
    expect(text).not.toContain("username");
    expect(text).not.toContain("authenticate");
  });

  it("[AC-022] has no login, sign-up or account route defined in the app's routes", () => {
    const paths = routes.map((route) => String(route.path).toLowerCase());
    expect(paths.some((path) => path.includes("login"))).toBe(false);
    expect(paths.some((path) => path.includes("signup"))).toBe(false);
    expect(paths.some((path) => path.includes("account"))).toBe(false);
  });

  it("[AC-023] never shows payment, plan or billing wording anywhere in the app shell", async () => {
    const router = createRouter({ history: createMemoryHistory(), routes });
    await router.push("/notes");
    await router.isReady();
    const wrapper = mount(App, { global: { plugins: [router] } });
    await flushPromises();
    const text = wrapper.text().toLowerCase();
    expect(text).not.toContain("payment");
    expect(text).not.toContain("billing");
    expect(text).not.toContain("plan");
    expect(text).not.toContain("subscribe");
    expect(text).not.toContain("upgrade");
  });
});
