<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import { Button, Input, Textarea, Label, Table, THead, TBody, TR, TH, TD, Empty } from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { seedNotes, createNote, updateNote, deleteNote, restoreNote } from "@/lib/notesStore";

const {
  IconPlus,
  IconCheck,
  IconChevronRight,
  IconClock,
  IconTrash,
  IconArrowLeft,
  IconAlertCircle,
  IconCheckCircle,
} = Icons;
const navigate = useNavigate();

const MAX_CHARS = 4000;

const seed = [
  {
    id: "n-16",
    title: "Rent review, 42 Dalston Lane",
    content:
      "Letter arrived 4 Dec. New figure is 1,485 a month from 1 Feb.\nAsk Ruth whether the service charge sits inside that or on top.\nCheck the 2024 agreement, clause 7, before replying.\nReply is due by 20 Dec.",
    created_at: "2026-12-04T18:02:00",
    updated_at: "2026-12-07T09:14:00",
  },
  {
    id: "n-15",
    title: "Standup, Thursday",
    content:
      "Shipped the CSV import.\n**not bold** - this app keeps the asterisks exactly as typed.\n- waiting on Marta for the Hamburg numbers\n- move the Friday review to 15:30",
    created_at: "2026-12-06T16:35:00",
    updated_at: "2026-12-06T16:40:00",
  },
  {
    id: "n-14",
    title: "Pasta e ceci, Nonna's way",
    content:
      "250g chickpeas, soaked overnight, cooked slow.\nRosemary in the oil first, then garlic, then the tomato paste.\nKeep a cup of the cooking water back for the sauce.",
    created_at: "2026-11-29T19:20:00",
    updated_at: "2026-12-05T20:05:00",
  },
  {
    id: "n-13",
    title: "Bike service, Brick Lane Cycles",
    content:
      "Play in the rear hub, and drop the bars 2cm.\nQuote was 96. Booked in for 12 Dec, drop off before 09:00.",
    created_at: "2026-12-03T08:22:00",
    updated_at: "2026-12-03T08:22:00",
  },
  {
    id: "n-12",
    title: "Books to find at the Barbican",
    content:
      "Gerald Murnane, The Plains\nKathleen Jamie, Sightlines\nTeju Cole, Open City (lent mine to Dan, never came back)",
    created_at: "2026-11-30T19:48:00",
    updated_at: "2026-11-30T19:48:00",
  },
  {
    id: "n-11",
    title: "Passport renewal",
    content:
      "Photo booth on Kingsland Road, the one by the chemist.\nOld passport expires 14 Mar 2027.\nFee is 88.50 online, 100 by post.",
    created_at: "2026-11-28T11:05:00",
    updated_at: "2026-11-28T11:05:00",
  },
  {
    id: "n-10",
    title: "Things Theo said this week",
    content:
      '"The moon is following the bus and it is not even trying."\n"I am seven percent tired."',
    created_at: "2026-11-24T21:30:00",
    updated_at: "2026-11-24T21:30:00",
  },
];

const hairline = `color-mix(in srgb, ${brand.primaryColor} 16%, transparent)`;
const sharp = { borderRadius: brand.radius };

const screenState = ref("loading");
const notes = ref(seedNotes(seed));
const initialNote =
  notes.value.slice().sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))[0] || null;
const activeId = ref(initialNote ? initialNote.id : null);
const draft = reactive({
  title: initialNote ? initialNote.title : "",
  content: initialNote ? initialNote.content : "",
});
const saving = ref(false);
const savedAt = ref(null);
const emptyError = ref(false);
const tooLong = ref(false);
const confirmKind = ref(null);
const pendingId = ref(null);
const deleted = ref(null);
const contentEl = ref(null);
const confirmEl = ref(null);

const timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

const activeNote = computed(() => notes.value.find((n) => n.id === activeId.value) || null);
const ordered = computed(() =>
  notes.value.slice().sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1)),
);
const others = computed(() => ordered.value.filter((n) => n.id !== activeId.value).slice(0, 5));

const firstLine = (t) => ((t || "").split("\n").find((l) => l.trim()) || "").trim();
const displayTitle = computed(
  () =>
    draft.title.trim() ||
    firstLine(draft.content).slice(0, 64) ||
    (activeNote.value ? "Untitled note" : "New note"),
);
const dirty = computed(() => {
  const n = activeNote.value;
  if (!n) return draft.title.trim().length > 0 || draft.content.length > 0;
  return draft.title !== n.title || draft.content !== n.content;
});
const chars = computed(() => draft.content.length);
const words = computed(() => (draft.content.trim() ? draft.content.trim().split(/\s+/).length : 0));
const overBy = computed(() => Math.max(0, chars.value - MAX_CHARS));

const pad = (n) => String(n).padStart(2, "0");
const fmt = (iso) => {
  const d = new Date(iso);
  const now = new Date();
  const mins = (now - d) / 60000;
  const clock = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (mins < 1) return "Just now";
  if (mins < 60) return `${Math.round(mins)} min ago`;
  if (d.toDateString() === now.toDateString()) return `Today ${clock}`;
  const m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    d.getMonth()
  ];
  return `${d.getDate()} ${m} ${clock}`;
};

function newNote() {
  if (dirty.value) return askSwitch(null);
  activeId.value = null;
  draft.title = "";
  draft.content = "";
  savedAt.value = null;
  emptyError.value = false;
  tooLong.value = false;
  nextTick(() => contentEl.value && contentEl.value.focus && contentEl.value.focus());
}

function openNote(id) {
  if (dirty.value) return askSwitch(id);
  loadNote(id);
}

function loadNote(id) {
  const n = notes.value.find((x) => x.id === id);
  activeId.value = id;
  draft.title = n ? n.title : "";
  draft.content = n ? n.content : "";
  savedAt.value = null;
  emptyError.value = false;
  tooLong.value = false;
}

function askSwitch(id) {
  pendingId.value = id;
  confirmKind.value = "switch";
  focusConfirm();
}

function focusConfirm() {
  nextTick(() => confirmEl.value && confirmEl.value.focus());
}

function closeConfirm() {
  confirmKind.value = null;
  pendingId.value = null;
}

function save(thenOpen) {
  emptyError.value = false;
  tooLong.value = false;
  if (!draft.content.trim() && !draft.title.trim()) {
    emptyError.value = true;
    nextTick(() => contentEl.value && contentEl.value.focus && contentEl.value.focus());
    return;
  }
  if (chars.value > MAX_CHARS) {
    tooLong.value = true;
    return;
  }
  saving.value = true;
  later(() => {
    const title = draft.title.trim() || firstLine(draft.content).slice(0, 64) || "Untitled note";
    const existing = activeNote.value;
    let savedNote;
    if (existing) {
      savedNote = updateNote(existing.id, { title, content: draft.content });
      if (savedNote) {
        const index = notes.value.findIndex((n) => n.id === existing.id);
        if (index !== -1) notes.value[index] = savedNote;
      }
    } else {
      savedNote = createNote({ title, content: draft.content });
      notes.value.unshift(savedNote);
      activeId.value = savedNote.id;
    }
    draft.title = title;
    saving.value = false;
    savedAt.value = savedNote ? savedNote.updated_at : new Date().toISOString();
    if (thenOpen !== undefined) loadNote(thenOpen);
  }, 420);
}

function confirmSwitch(saveFirst) {
  const target = pendingId.value;
  closeConfirm();
  if (saveFirst) save(target);
  else if (target) loadNote(target);
  else newNote();
}

function askDelete() {
  confirmKind.value = "delete";
  focusConfirm();
}

function doDelete() {
  const n = activeNote.value;
  if (!n) return closeConfirm();
  deleted.value = { ...n };
  deleteNote(n.id);
  notes.value = notes.value.filter((x) => x.id !== n.id);
  closeConfirm();
  const next = ordered.value[0];
  if (next) loadNote(next.id);
  else {
    activeId.value = null;
    draft.title = "";
    draft.content = "";
  }
}

function undoDelete() {
  if (!deleted.value) return;
  restoreNote(deleted.value);
  notes.value.unshift(deleted.value);
  loadNote(deleted.value.id);
  deleted.value = null;
}

function onKey(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
    e.preventDefault();
    if (dirty.value && !saving.value) save();
  }
  if (e.key === "Escape" && confirmKind.value) closeConfirm();
}

onMounted(() => {
  window.addEventListener("keydown", onKey);
  later(() => (screenState.value = "ready"), 420);
});
onUnmounted(() => {
  window.removeEventListener("keydown", onKey);
  timers.forEach(clearTimeout);
});
</script>

<template>
  <div
    class="min-h-full"
    :style="{
      backgroundColor: brand.backgroundColor,
      fontFamily: brand.fontBody,
      color: brand.primaryColor,
    }"
  >
    <div class="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <nav aria-label="Breadcrumb" class="mb-4 flex items-center gap-2 text-[13px]">
        <button
          type="button"
          class="inline-flex min-h-[32px] items-center gap-1 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          :style="{ color: brand.neutralColor, outlineColor: brand.accentColor }"
          @click="navigate('notes')"
        >
          <IconArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />All notes
        </button>
        <IconChevronRight
          class="h-3 w-3"
          aria-hidden="true"
          :style="{ color: brand.neutralColor }"
        />
        <span class="truncate" :style="{ color: brand.neutralColor }">{{ displayTitle }}</span>
      </nav>

      <header
        class="flex flex-wrap items-end justify-between gap-4 border-b-2 pb-4"
        :style="{ borderColor: brand.primaryColor }"
      >
        <div class="min-w-0">
          <p
            class="mb-1 text-[11px] uppercase tracking-[0.18em]"
            :style="{ color: brand.neutralColor }"
          >
            {{ activeNote ? "Note " + activeNote.id : "Not saved yet" }}
          </p>
          <h1
            class="truncate text-[28px] font-bold leading-tight tracking-tight sm:text-[34px]"
            :style="{ fontFamily: brand.fontHeading }"
          >
            {{ displayTitle }}
          </h1>
          <p
            class="mt-2 text-[13px]"
            style="font-variant-numeric: tabular-nums"
            :style="{ color: brand.neutralColor }"
          >
            {{
              activeNote
                ? "Created " +
                  fmt(activeNote.created_at) +
                  " / Edited " +
                  fmt(activeNote.updated_at)
                : "This note is kept once you save it."
            }}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-2 border-2 bg-white px-3 text-[14px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"
            :style="{
              ...sharp,
              borderColor: brand.primaryColor,
              color: brand.primaryColor,
              outlineColor: brand.accentColor,
            }"
            @click="newNote"
          >
            <IconPlus class="h-4 w-4" aria-hidden="true" />New note
          </Button>
          <Button
            type="button"
            :disabled="!activeNote"
            class="inline-flex min-h-[44px] items-center gap-2 border-2 bg-white px-3 text-[14px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"
            :style="{
              ...sharp,
              borderColor: activeNote ? brand.accentColor : brand.neutralColor,
              color: activeNote ? brand.accentColor : brand.neutralColor,
              outlineColor: brand.accentColor,
            }"
            @click="askDelete"
          >
            <IconTrash class="h-4 w-4" aria-hidden="true" />Delete
          </Button>
          <Button
            type="button"
            :disabled="!dirty || saving"
            class="inline-flex min-h-[44px] items-center gap-2 px-5 text-[14px] font-semibold text-white transition-opacity duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-35"
            :style="{
              ...sharp,
              backgroundColor: brand.primaryColor,
              outlineColor: brand.accentColor,
            }"
            @click="save()"
          >
            <IconCheck class="h-4 w-4" aria-hidden="true" />{{
              saving ? "Saving note" : "Save note"
            }}
          </Button>
        </div>
      </header>

      <!-- loading -->
      <div
        v-if="screenState === 'loading'"
        class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]"
        aria-busy="true"
      >
        <div class="border-2 p-4" :style="{ ...sharp, borderColor: hairline }">
          <p class="text-[13px]" :style="{ color: brand.neutralColor }">
            Reading this note from your browser store.
          </p>
          <div class="mt-4 space-y-3 motion-safe:animate-pulse">
            <div
              class="h-9 w-2/3"
              :style="{ backgroundColor: brand.primaryColor, opacity: 0.08 }"
            ></div>
            <div
              v-for="w in ['100%', '94%', '86%', '70%', '96%', '52%']"
              :key="w"
              class="h-4"
              :style="{ width: w, backgroundColor: brand.primaryColor, opacity: 0.08 }"
            ></div>
          </div>
        </div>
        <div class="space-y-3 motion-safe:animate-pulse">
          <div
            v-for="i in 4"
            :key="i"
            class="h-12"
            :style="{ backgroundColor: brand.primaryColor, opacity: 0.08 }"
          ></div>
        </div>
      </div>

      <div v-else class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div class="min-w-0">
          <!-- deleted -->
          <div
            v-if="deleted"
            class="mb-4 flex flex-wrap items-center justify-between gap-3 border-2 px-4 py-3 text-[14px]"
            :style="{ ...sharp, borderColor: brand.primaryColor }"
            role="status"
          >
            <span class="flex items-center gap-2">
              <IconCheckCircle class="h-4 w-4" aria-hidden="true" />
              Deleted "{{ deleted.title }}". It is gone from this browser.
            </span>
            <span class="flex gap-2">
              <button
                type="button"
                class="min-h-[36px] px-2 text-[13px] font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{ outlineColor: brand.accentColor }"
                @click="undoDelete"
              >
                Put it back
              </button>
              <button
                type="button"
                class="min-h-[36px] px-2 text-[13px] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{ color: brand.neutralColor, outlineColor: brand.accentColor }"
                @click="deleted = null"
              >
                Dismiss
              </button>
            </span>
          </div>

          <!-- storage limit -->
          <div
            v-if="tooLong"
            class="mb-4 border-2 px-4 py-3"
            :style="{ ...sharp, borderColor: brand.accentColor }"
            role="alert"
          >
            <p
              class="flex items-center gap-2 text-[14px] font-semibold"
              :style="{ color: brand.accentColor }"
            >
              <IconAlertCircle class="h-4 w-4" aria-hidden="true" />This note is too long for the
              browser store
            </p>
            <p class="mt-1 text-[14px] leading-6">
              The store on this device holds up to
              <span style="font-variant-numeric: tabular-nums">{{
                MAX_CHARS.toLocaleString()
              }}</span>
              characters in one note. Your text is still on screen, nothing was lost. Cut about
              <span style="font-variant-numeric: tabular-nums">{{ overBy.toLocaleString() }}</span>
              characters, then save again.
            </p>
          </div>

          <!-- confirm: switch -->
          <div
            v-if="confirmKind === 'switch'"
            ref="confirmEl"
            role="alertdialog"
            aria-label="Unsaved changes"
            tabindex="-1"
            class="mb-4 border-2 px-4 py-3 motion-safe:animate-[fadeIn_150ms_ease-out]"
            :style="{ ...sharp, borderColor: brand.primaryColor }"
            @keydown.esc="closeConfirm"
          >
            <p class="text-[14px] font-semibold">
              Save "{{ displayTitle }}" before you open another note?
            </p>
            <p class="mt-1 text-[14px]" :style="{ color: brand.neutralColor }">
              Your edits are not in the browser store yet.
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                class="min-h-[40px] px-4 text-[13px] font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{
                  ...sharp,
                  backgroundColor: brand.primaryColor,
                  outlineColor: brand.accentColor,
                }"
                @click="confirmSwitch(true)"
                >Save, then open</Button
              >
              <Button
                type="button"
                class="min-h-[40px] border-2 bg-white px-4 text-[13px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{
                  ...sharp,
                  borderColor: brand.primaryColor,
                  outlineColor: brand.accentColor,
                }"
                @click="confirmSwitch(false)"
                >Discard my edits</Button
              >
              <Button
                type="button"
                class="min-h-[40px] px-3 text-[13px] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{ color: brand.neutralColor, outlineColor: brand.accentColor }"
                @click="closeConfirm"
                >Keep editing</Button
              >
            </div>
          </div>

          <!-- confirm: delete -->
          <div
            v-if="confirmKind === 'delete'"
            ref="confirmEl"
            role="alertdialog"
            aria-label="Confirm delete"
            tabindex="-1"
            class="mb-4 border-2 px-4 py-3 motion-safe:animate-[fadeIn_150ms_ease-out]"
            :style="{ ...sharp, borderColor: brand.accentColor }"
            @keydown.esc="closeConfirm"
          >
            <p class="text-[14px] font-semibold" :style="{ color: brand.accentColor }">
              Delete "{{ displayTitle }}"?
            </p>
            <p class="mt-1 text-[14px]">
              It leaves this browser for good. There is no backup and no copy on a server to restore
              it from.
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                class="min-h-[40px] px-4 text-[13px] font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{
                  ...sharp,
                  backgroundColor: brand.accentColor,
                  outlineColor: brand.primaryColor,
                }"
                @click="doDelete"
                >Delete note</Button
              >
              <Button
                type="button"
                class="min-h-[40px] border-2 bg-white px-4 text-[13px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{
                  ...sharp,
                  borderColor: brand.primaryColor,
                  outlineColor: brand.accentColor,
                }"
                @click="closeConfirm"
                >Keep note</Button
              >
            </div>
          </div>

          <!-- editor -->
          <section
            aria-labelledby="editor-h"
            class="border-2"
            :style="{ ...sharp, borderColor: brand.primaryColor }"
          >
            <h2 id="editor-h" class="sr-only">Note text</h2>
            <div class="border-b-2 p-4" :style="{ borderColor: hairline }">
              <Label
                for="note-title"
                class="block text-[11px] font-semibold uppercase tracking-[0.18em]"
                >Title</Label
              >
              <p class="mb-2 mt-1 text-[13px]" :style="{ color: brand.neutralColor }">
                Leave it blank and the first line of your note becomes the title.
              </p>
              <Input
                id="note-title"
                v-model="draft.title"
                placeholder="Rent review, 42 Dalston Lane"
                class="w-full border-2 bg-white px-3 py-2 text-[15px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{
                  ...sharp,
                  borderColor: brand.primaryColor,
                  outlineColor: brand.accentColor,
                }"
              />
            </div>

            <div class="p-4">
              <Label
                for="note-content"
                class="block text-[11px] font-semibold uppercase tracking-[0.18em]"
                >Note</Label
              >
              <p class="mb-2 mt-1 text-[13px]" :style="{ color: brand.neutralColor }">
                Plain text. Asterisks, dashes and hashes stay exactly as you type them.
              </p>
              <Textarea
                id="note-content"
                ref="contentEl"
                v-model="draft.content"
                spellcheck="true"
                :aria-invalid="emptyError || tooLong ? 'true' : 'false'"
                aria-describedby="note-help"
                placeholder="Start typing. Nothing leaves this browser."
                class="min-h-[320px] w-full resize-y border-2 bg-white px-3 py-3 text-[15px] leading-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                :style="{
                  ...sharp,
                  borderColor: emptyError || tooLong ? brand.accentColor : brand.primaryColor,
                  outlineColor: brand.accentColor,
                }"
              />
              <p
                v-if="emptyError"
                id="note-help"
                class="mt-2 flex items-center gap-2 text-[13px] font-medium"
                :style="{ color: brand.accentColor }"
              >
                <IconAlertCircle class="h-4 w-4" aria-hidden="true" />Type some text first. An empty
                note is not kept.
              </p>
              <p
                v-else
                id="note-help"
                class="mt-2 text-[13px]"
                :style="{ color: brand.neutralColor }"
              >
                Ctrl + S saves without leaving the keyboard.
              </p>
            </div>

            <div
              class="flex flex-wrap items-center justify-between gap-3 border-t-2 px-4 py-3"
              :style="{ borderColor: hairline }"
            >
              <p
                class="text-[13px]"
                style="font-variant-numeric: tabular-nums"
                :style="{ color: brand.neutralColor }"
              >
                {{ chars.toLocaleString() }} / {{ MAX_CHARS.toLocaleString() }} characters &middot;
                {{ words.toLocaleString() }} words
              </p>
              <p
                v-if="saving"
                class="flex items-center gap-2 text-[13px] font-medium"
                role="status"
              >
                <IconClock class="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />Writing to
                this browser
              </p>
              <p
                v-else-if="dirty"
                class="flex items-center gap-2 text-[13px] font-semibold"
                :style="{ color: brand.accentColor }"
                role="status"
              >
                <IconAlertCircle class="h-4 w-4" aria-hidden="true" />Unsaved changes
              </p>
              <p
                v-else-if="savedAt"
                class="flex items-center gap-2 text-[13px] font-medium"
                style="font-variant-numeric: tabular-nums"
                role="status"
              >
                <IconCheckCircle class="h-4 w-4" aria-hidden="true" />Saved to this browser,
                {{ fmt(savedAt) }}
              </p>
              <p v-else class="text-[13px]" :style="{ color: brand.neutralColor }">
                {{ activeNote ? "No changes since the last save." : "Nothing to save yet." }}
              </p>
            </div>
          </section>
        </div>

        <!-- rail -->
        <aside class="space-y-6">
          <section aria-labelledby="details-h">
            <h2
              id="details-h"
              class="border-b-2 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em]"
              :style="{ borderColor: brand.primaryColor }"
            >
              Details
            </h2>
            <dl class="mt-3 space-y-2 text-[13px]" style="font-variant-numeric: tabular-nums">
              <div class="flex justify-between gap-3">
                <dt :style="{ color: brand.neutralColor }">Note id</dt>
                <dd>{{ activeNote ? activeNote.id : "assigned on save" }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt :style="{ color: brand.neutralColor }">Created</dt>
                <dd>{{ activeNote ? fmt(activeNote.created_at) : "-" }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt :style="{ color: brand.neutralColor }">Last edited</dt>
                <dd>{{ activeNote ? fmt(activeNote.updated_at) : "-" }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt :style="{ color: brand.neutralColor }">Format</dt>
                <dd>Plain text</dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="storage-h"
            class="border-2 p-3"
            :style="{ ...sharp, borderColor: hairline }"
          >
            <h2 id="storage-h" class="text-[11px] font-semibold uppercase tracking-[0.18em]">
              Where this note lives
            </h2>
            <p class="mt-2 text-[13px] leading-6">
              In this browser, on this device. No account, no server copy, no sync to your phone.
            </p>
            <button
              type="button"
              class="mt-2 inline-flex min-h-[36px] items-center gap-1 text-[13px] font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              :style="{ outlineColor: brand.accentColor }"
              @click="navigate('help')"
            >
              Read how storage works<IconChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </section>

          <section aria-labelledby="others-h">
            <h2
              id="others-h"
              class="border-b-2 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em]"
              :style="{ borderColor: brand.primaryColor }"
            >
              Other notes on this device
            </h2>
            <Table
              v-if="others.length"
              class="w-full text-left"
              style="font-variant-numeric: tabular-nums"
            >
              <THead>
                <TR>
                  <TH class="sr-only">Note</TH>
                  <TH class="sr-only">Last edited</TH>
                </TR>
              </THead>
              <TBody>
                <TR
                  v-for="n in others"
                  :key="n.id"
                  class="border-b"
                  :style="{ borderColor: hairline }"
                >
                  <TD class="py-0">
                    <button
                      type="button"
                      class="flex w-full min-h-[44px] flex-col justify-center py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      :style="{ outlineColor: brand.accentColor }"
                      @click="openNote(n.id)"
                    >
                      <span class="truncate text-[14px] font-medium">{{ n.title }}</span>
                      <span class="truncate text-[12px]" :style="{ color: brand.neutralColor }">{{
                        firstLine(n.content).slice(0, 44)
                      }}</span>
                    </button>
                  </TD>
                  <TD
                    class="whitespace-nowrap py-2 align-middle text-right text-[12px]"
                    :style="{ color: brand.neutralColor }"
                  >
                    {{ fmt(n.updated_at) }}
                  </TD>
                </TR>
              </TBody>
            </Table>
            <div v-else class="pt-3">
              <Empty
                title="This is your only note"
                description="Save another one and it will show up here, newest edit first."
              >
                <template #action>
                  <Button
                    type="button"
                    class="inline-flex min-h-[40px] items-center gap-2 px-4 text-[13px] font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    :style="{
                      ...sharp,
                      backgroundColor: brand.primaryColor,
                      outlineColor: brand.accentColor,
                    }"
                    @click="newNote"
                  >
                    <IconPlus class="h-4 w-4" aria-hidden="true" />New note
                  </Button>
                </template>
              </Empty>
            </div>
          </section>
        </aside>
      </div>
    </div>
  </div>
</template>
