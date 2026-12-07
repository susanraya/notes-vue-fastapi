<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { Button, Input, Label, Empty } from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";

const { IconPlus, IconX, IconChevronRight, IconArrowLeft, IconAlertCircle } = Icons;
const navigate = useNavigate();

// AC-025: notes live only in this browser, on this device, with no backup/export and
// no cross-device sync, and clearing browser data erases them. The authoritative wording
// comes back from /api/docs-content; this line is shown while that content is loading or
// unreachable, so the limitation is never silently missing from the screen.
const STORAGE_NOTICE =
  "Notes stay only in this browser, on this device. There is no account, no backup, no export and no cross-device sync, so clearing your browser data, or opening this app in another browser or device, will not show these notes.";

const query = ref("");
const active = ref("");
const state = ref("loading");
const sections = ref([]);

const matches = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return sections.value;
  return sections.value.filter((s) => (s.title + " " + s.body).toLowerCase().includes(q));
});

const current = computed(
  () => matches.value.find((s) => s.title === active.value) || matches.value[0],
);

watch(matches, (list) => {
  if (list.length && !list.some((s) => s.title === active.value)) active.value = list[0].title;
});

async function loadDocs() {
  state.value = "loading";
  try {
    const { data, error } = await api.GET("/api/docs-content");
    if (error || !data) {
      state.value = "error";
      return;
    }
    sections.value = data.sections;
    active.value = data.sections[0]?.title ?? "";
    state.value = "ready";
  } catch {
    state.value = "error";
  }
}

onMounted(loadDocs);

function openFirstMatch() {
  if (matches.value.length) active.value = matches.value[0].title;
}

function clearSearch() {
  query.value = "";
}

const ring = {
  outlineColor: brand.accentColor,
};
</script>

<template>
  <div
    class="min-h-full"
    :style="{
      backgroundColor: brand.backgroundColor,
      color: brand.primaryColor,
      fontFamily: brand.fontBody,
    }"
  >
    <div class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div class="max-w-xl">
          <h1
            class="text-3xl font-bold tracking-tight sm:text-4xl"
            :style="{ fontFamily: brand.fontHeading }"
          >
            Help
          </h1>
          <p class="mt-2 text-base leading-relaxed" :style="{ color: brand.neutralColor }">
            How to create, edit, delete and search notes, and what happens to them when this browser
            is cleared.
          </p>
        </div>
        <Button
          class="min-h-[44px] px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          :style="{
            backgroundColor: brand.primaryColor,
            color: brand.backgroundColor,
            borderRadius: brand.radius,
            ...ring,
          }"
          @click="navigate('notes')"
        >
          <IconArrowLeft class="mr-2 h-4 w-4" aria-hidden="true" />
          Back to my notes
        </Button>
      </header>

      <div class="mt-6 h-0.5 w-full" :style="{ backgroundColor: brand.primaryColor }"></div>

      <p
        class="mt-3 flex items-start gap-2 text-sm leading-relaxed"
        :style="{ color: brand.neutralColor }"
      >
        <IconAlertCircle
          class="mt-0.5 h-4 w-4 shrink-0"
          aria-hidden="true"
          :style="{ color: brand.neutralColor }"
        />
        <span>{{ STORAGE_NOTICE }}</span>
      </p>

      <!-- LOADING -->
      <div
        v-if="state === 'loading'"
        class="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]"
        aria-busy="true"
      >
        <div class="space-y-3">
          <div
            v-for="n in 5"
            :key="n"
            class="h-11 w-full animate-pulse motion-reduce:animate-none"
            :style="{ backgroundColor: brand.neutralColor, opacity: 0.14 }"
          ></div>
        </div>
        <div class="space-y-4">
          <div
            class="h-7 w-2/5 animate-pulse motion-reduce:animate-none"
            :style="{ backgroundColor: brand.neutralColor, opacity: 0.18 }"
          ></div>
          <div
            v-for="n in 6"
            :key="n"
            class="h-4 w-full animate-pulse motion-reduce:animate-none"
            :style="{ backgroundColor: brand.neutralColor, opacity: 0.12 }"
          ></div>
        </div>
        <p class="sr-only">Loading the help text…</p>
      </div>

      <!-- ERROR -->
      <div
        v-else-if="state === 'error'"
        class="mt-8 border-2 p-6"
        :style="{ borderColor: brand.accentColor, borderRadius: brand.radius }"
      >
        <h2
          class="flex items-center gap-2 text-lg font-bold"
          :style="{ fontFamily: brand.fontHeading }"
        >
          <IconAlertCircle
            class="h-5 w-5"
            :style="{ color: brand.accentColor }"
            aria-hidden="true"
          />
          The help text could not be read
        </h2>
        <p class="mt-2 max-w-xl text-sm leading-relaxed" :style="{ color: brand.neutralColor }">
          The documentation could not be reached right now. Your notes are untouched, and you can
          keep writing while this is broken.
        </p>
        <div class="mt-5 flex flex-wrap gap-3">
          <Button
            class="min-h-[44px] px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            :style="{
              backgroundColor: brand.primaryColor,
              color: brand.backgroundColor,
              borderRadius: brand.radius,
              ...ring,
            }"
            @click="loadDocs"
          >
            Load the help text again
          </Button>
          <Button
            class="min-h-[44px] border-2 bg-transparent px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            :style="{
              borderColor: brand.primaryColor,
              color: brand.primaryColor,
              borderRadius: brand.radius,
              ...ring,
            }"
            @click="navigate('notes')"
          >
            Go to my notes
          </Button>
        </div>
      </div>

      <!-- EMPTY: the content endpoint answered but has nothing to show -->
      <div
        v-else-if="!sections.length"
        class="mt-8 border-2 p-4"
        :style="{ borderColor: brand.primaryColor, borderRadius: brand.radius }"
      >
        <Empty
          title="No help topics are available"
          description="The documentation has no content right now. Your notes are untouched."
        >
          <template #action>
            <Button
              class="min-h-[44px] px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              :style="{
                backgroundColor: brand.primaryColor,
                color: brand.backgroundColor,
                borderRadius: brand.radius,
                ...ring,
              }"
              @click="navigate('notes')"
            >
              Go to my notes
            </Button>
          </template>
        </Empty>
      </div>

      <!-- READY -->
      <div v-else class="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]">
        <nav aria-labelledby="contents-heading" class="lg:sticky lg:top-6 lg:self-start">
          <h2 id="contents-heading" class="text-xs font-bold uppercase tracking-widest">
            Contents
          </h2>

          <div class="mt-3">
            <Label for="help-search" class="block text-sm font-medium">Search help</Label>
            <div class="mt-1.5 flex items-stretch gap-2">
              <Input
                id="help-search"
                v-model="query"
                type="search"
                placeholder="delete, offline, search"
                class="min-h-[44px] w-full border-2 bg-transparent px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{
                  borderColor: brand.primaryColor,
                  color: brand.primaryColor,
                  borderRadius: brand.radius,
                  ...ring,
                }"
                @keydown.enter.prevent="openFirstMatch"
              />
              <Button
                v-if="query"
                class="min-h-[44px] w-11 shrink-0 border-2 bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{
                  borderColor: brand.primaryColor,
                  color: brand.primaryColor,
                  borderRadius: brand.radius,
                  ...ring,
                }"
                aria-label="Clear the help search"
                @click="clearSearch"
              >
                <IconX class="mx-auto h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <p class="mt-2 text-xs tabular-nums" :style="{ color: brand.neutralColor }">
              {{ matches.length }} of {{ sections.length }} topics shown
            </p>
          </div>

          <ul
            v-if="matches.length"
            class="mt-4 border-2"
            :style="{ borderColor: brand.primaryColor, borderRadius: brand.radius }"
          >
            <li
              v-for="(s, i) in matches"
              :key="s.title"
              :class="i === 0 ? '' : 'border-t-2'"
              :style="{ borderColor: brand.primaryColor }"
            >
              <button
                type="button"
                :aria-current="s.title === active ? 'true' : undefined"
                class="flex min-h-[44px] w-full items-center justify-between gap-3 px-3 py-3 text-left text-sm font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 hover:underline decoration-2 underline-offset-4"
                :style="
                  s.title === active
                    ? {
                        backgroundColor: brand.primaryColor,
                        color: brand.backgroundColor,
                        outlineColor: brand.accentColor,
                      }
                    : { color: brand.primaryColor, outlineColor: brand.accentColor }
                "
                @click="active = s.title"
              >
                <span>{{ s.title }}</span>
                <IconChevronRight
                  v-if="s.title === active"
                  class="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              </button>
            </li>
          </ul>

          <div
            v-else
            class="mt-4 border-2 p-4"
            :style="{ borderColor: brand.primaryColor, borderRadius: brand.radius }"
          >
            <Empty
              title="No topic uses that word"
              :description="
                'Nothing in Help mentions “' +
                query +
                '”. Try a plainer word such as delete, search or device.'
              "
            >
              <template #action>
                <Button
                  class="min-h-[44px] px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  :style="{
                    backgroundColor: brand.primaryColor,
                    color: brand.backgroundColor,
                    borderRadius: brand.radius,
                    ...ring,
                  }"
                  @click="clearSearch"
                >
                  Show all topics
                </Button>
              </template>
            </Empty>
          </div>
        </nav>

        <Transition
          mode="out-in"
          enter-active-class="transition duration-200 ease-out motion-reduce:transition-none"
          enter-from-class="opacity-0 translate-y-1"
          leave-active-class="transition duration-100 ease-in motion-reduce:transition-none"
          leave-to-class="opacity-0"
        >
          <article
            v-if="matches.length"
            :key="current.title"
            class="border-2 p-5 sm:p-7"
            :style="{ borderColor: brand.primaryColor, borderRadius: brand.radius }"
          >
            <h2
              class="text-xl font-bold tracking-tight sm:text-2xl"
              :style="{ fontFamily: brand.fontHeading }"
            >
              {{ current.title }}
            </h2>
            <p class="mt-3 max-w-prose whitespace-pre-line text-base leading-relaxed">
              {{ current.body }}
            </p>

            <div class="mt-7 h-0.5 w-full" :style="{ backgroundColor: brand.primaryColor }"></div>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <Button
                class="min-h-[44px] border-2 bg-transparent px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{
                  borderColor: brand.primaryColor,
                  color: brand.primaryColor,
                  borderRadius: brand.radius,
                  ...ring,
                }"
                @click="navigate('note')"
              >
                <IconPlus class="mr-2 h-4 w-4" aria-hidden="true" />
                Start a note
              </Button>
              <p class="text-xs" :style="{ color: brand.neutralColor }">
                No account, no plan, no payment. The app opens straight into your list.
              </p>
            </div>
          </article>
        </Transition>
      </div>
    </div>
  </div>
</template>
