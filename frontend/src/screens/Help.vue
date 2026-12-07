<script setup>
/* eslint-disable @typescript-eslint/no-unused-vars -- generated imports, matched generously */
import { ref, computed, watch } from "vue";
import { Button, Input, Label, Select, Table, THead, TBody, TR, TH, TD, Empty } from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { IconPlus, IconX, IconChevronRight, IconArrowLeft, IconAlertCircle } = Icons;
const navigate = useNavigate();

const LOADED_AT = "7 Dec 2026, 09:14";
const STORAGE_NOTICE =
  "Notes stay only in this browser, on this device. There is no account, no backup, no export and no cross-device sync, so clearing your browser data, or opening this app in another browser or device, will not show these notes.";

const TOPICS = [
  {
    key: "create",
    title: "Create a note",
    summary: "Notes are plain text. What you type is exactly what is stored, nothing more.",
    steps: [
      "Open My notes and press New note.",
      "Type your text. The first line becomes the title shown in the list.",
      "Leave the editor. The note is saved as soon as it has text in it.",
    ],
    facts: [
      "Asterisks, dashes and hash marks stay as the characters you typed. There is no markdown, no rich text, no checklists, no tags and no folders.",
      "An empty note is never saved. Start one, type nothing, leave, and your list is unchanged.",
    ],
  },
  {
    key: "edit",
    title: "Edit a note",
    summary: "Open a note, change the text, and the new text replaces the old one on this device.",
    steps: [
      "Select the note in My notes to read its full text.",
      "Change the text in the editor.",
      "Press Save changes, or leave the editor to save.",
    ],
    facts: [
      "An edited note jumps to the top of the list. The list is ordered by most recently edited, newest first.",
      "Reopen a note any time to read all of it, not just the two-line preview.",
    ],
  },
  {
    key: "delete",
    title: "Delete a note",
    summary:
      "Deleting is permanent on this device. There is no trash, no undo and no backup to restore from.",
    steps: [
      "Open the note you no longer want.",
      "Press Delete note.",
      "Confirm when the app asks. It asks once, every time.",
    ],
    facts: [
      "The note leaves the list straight away and stays gone after you reload the app.",
      "If you are unsure, clear the text instead and keep the note until you are.",
    ],
  },
  {
    key: "search",
    title: "Search your notes",
    summary: "Search reads the text of every note and narrows the list while you type.",
    steps: [
      "Press the search field at the top of My notes.",
      "Type a word, a name or part of a word.",
      "Clear the field to bring the whole list back in most recently edited order.",
    ],
    facts: [
      "The list filters on every keystroke. There is no search button to press.",
      "When no note contains what you typed, the list tells you nothing matched instead of showing a blank page.",
    ],
  },
  {
    key: "storage",
    title: "Where your notes live",
    summary:
      "Your notes are kept in this browser's local storage, on this device, and nowhere else.",
    steps: [],
    facts: [
      "There is no account and no sign-in. Nothing about you or your notes is sent anywhere.",
      "Open this app in another browser or on another phone or laptop and you will see an empty list, not these notes.",
    ],
    ledger: [
      {
        what: "Where notes are kept",
        how: "Local storage in this browser, on this device",
        flag: false,
      },
      {
        what: "Works without a network",
        how: "Yes. Create, edit, delete and search all run offline",
        flag: false,
      },
      { what: "Backup or export", how: "Not provided. There is no file to download", flag: false },
      {
        what: "Sync to another device",
        how: "Not available. Each browser keeps its own notes",
        flag: false,
      },
      { what: "Clearing browser data", how: "Erases every note here, permanently", flag: true },
    ],
  },
];

const query = ref("");
const active = ref("create");
const state = ref("ready");

const matches = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return TOPICS;
  return TOPICS.filter((t) => {
    const hay = [
      t.title,
      t.summary,
      ...t.steps,
      ...t.facts,
      ...(t.ledger || []).map((l) => l.what + " " + l.how),
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
});

const current = computed(() => TOPICS.find((t) => t.key === active.value) || TOPICS[0]);

watch(matches, (list) => {
  if (list.length && !list.some((t) => t.key === active.value)) active.value = list[0].key;
});

function openFirstMatch() {
  if (matches.value.length) active.value = matches.value[0].key;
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
            How to write, find and remove notes, and what happens to them when this browser is
            cleared.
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

      <p class="mt-3 text-xs tabular-nums" :style="{ color: brand.neutralColor }">
        Offline copy, read from this device at {{ LOADED_AT }}. No network was used.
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
          This page is stored with the app in your browser, and the browser refused to hand it back.
          Your notes are untouched, and you can keep writing while this is broken.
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
            @click="state = 'ready'"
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
                placeholder="delete, offline, markdown"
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
              {{ matches.length }} of {{ TOPICS.length }} topics shown
            </p>
          </div>

          <ul
            v-if="matches.length"
            class="mt-4 border-2"
            :style="{ borderColor: brand.primaryColor, borderRadius: brand.radius }"
          >
            <li
              v-for="(t, i) in matches"
              :key="t.key"
              :class="i === 0 ? '' : 'border-t-2'"
              :style="{ borderColor: brand.primaryColor }"
            >
              <button
                type="button"
                :aria-current="t.key === active ? 'true' : undefined"
                class="flex min-h-[44px] w-full items-center justify-between gap-3 px-3 py-3 text-left text-sm font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 hover:underline decoration-2 underline-offset-4"
                :style="
                  t.key === active
                    ? {
                        backgroundColor: brand.primaryColor,
                        color: brand.backgroundColor,
                        outlineColor: brand.accentColor,
                      }
                    : { color: brand.primaryColor, outlineColor: brand.accentColor }
                "
                @click="active = t.key"
              >
                <span>{{ t.title }}</span>
                <IconChevronRight
                  v-if="t.key === active"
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
            :key="current.key"
            class="border-2 p-5 sm:p-7"
            :style="{ borderColor: brand.primaryColor, borderRadius: brand.radius }"
          >
            <h2
              class="text-xl font-bold tracking-tight sm:text-2xl"
              :style="{ fontFamily: brand.fontHeading }"
            >
              {{ current.title }}
            </h2>
            <p class="mt-2 max-w-prose text-base leading-relaxed">{{ current.summary }}</p>

            <div v-if="current.steps.length" class="mt-6">
              <h3 class="text-sm font-bold uppercase tracking-widest">Step by step</h3>
              <ol class="mt-3 max-w-prose space-y-3">
                <li
                  v-for="(s, i) in current.steps"
                  :key="s"
                  class="flex gap-3 text-sm leading-relaxed"
                >
                  <span class="w-5 shrink-0 font-bold tabular-nums">{{ i + 1 }}.</span>
                  <span>{{ s }}</span>
                </li>
              </ol>
            </div>

            <div v-if="current.ledger" class="mt-7">
              <h3 class="text-sm font-bold uppercase tracking-widest">Storage facts</h3>
              <div
                class="mt-3 border-2 overflow-x-auto"
                :style="{ borderColor: brand.primaryColor, borderRadius: brand.radius }"
              >
                <Table class="w-full text-left text-sm" style="font-variant-numeric: tabular-nums">
                  <THead>
                    <TR :style="{ borderBottom: '2px solid ' + brand.primaryColor }">
                      <TH class="px-3 py-2 text-xs font-bold uppercase tracking-widest">What</TH>
                      <TH class="px-3 py-2 text-xs font-bold uppercase tracking-widest"
                        >How it works here</TH
                      >
                    </TR>
                  </THead>
                  <TBody>
                    <TR
                      v-for="(row, i) in current.ledger"
                      :key="row.what"
                      :style="{ borderTop: i === 0 ? 'none' : '2px solid ' + brand.primaryColor }"
                    >
                      <TD class="px-3 py-3 align-top font-medium">{{ row.what }}</TD>
                      <TD class="px-3 py-3 align-top">
                        <span v-if="row.flag" class="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <IconAlertCircle
                            class="h-4 w-4 shrink-0"
                            :style="{ color: brand.accentColor }"
                            aria-hidden="true"
                          />
                          <span
                            class="text-xs font-bold uppercase tracking-widest"
                            :style="{ color: brand.accentColor }"
                            >Warning</span
                          >
                          <span :style="{ color: brand.primaryColor }">{{ row.how }}</span>
                        </span>
                        <span v-else>{{ row.how }}</span>
                      </TD>
                    </TR>
                  </TBody>
                </Table>
              </div>
              <p
                class="mt-3 max-w-prose text-sm leading-relaxed"
                :style="{ color: brand.neutralColor }"
              >
                In short: these notes exist in one place. Clearing site data, using private
                browsing, or reinstalling the browser takes them with it, and nothing can bring them
                back.
              </p>
            </div>

            <div class="mt-7">
              <h3 class="text-sm font-bold uppercase tracking-widest">Good to know</h3>
              <ul class="mt-3 max-w-prose space-y-3">
                <li v-for="f in current.facts" :key="f" class="flex gap-3 text-sm leading-relaxed">
                  <span
                    class="mt-1.5 h-2 w-2 shrink-0"
                    :style="{ backgroundColor: brand.primaryColor }"
                    aria-hidden="true"
                  ></span>
                  <span>{{ f }}</span>
                </li>
              </ul>
            </div>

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

      <div
        class="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs"
        :style="{ color: brand.neutralColor }"
      >
        <span>Preview a state:</span>
        <button
          v-for="s in ['ready', 'loading', 'error']"
          :key="s"
          type="button"
          class="min-h-[32px] underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          :style="{
            color: state === s ? brand.primaryColor : brand.neutralColor,
            outlineColor: brand.accentColor,
          }"
          @click="state = s"
        >
          {{ s }}
        </button>
      </div>
    </div>
  </div>
</template>
