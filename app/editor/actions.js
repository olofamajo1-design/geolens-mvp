"use server";

import { revalidatePath } from "next/cache";
import { getEditor } from "../../lib/auth/server";
import { asEditor, getStory, sql } from "../../lib/db";
import { statusKeys } from "../components/StatusBadge";

const CLAIM_MAX = 300; // a "use server" file may only export async functions
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NOT_EDITOR = "You must be signed in with an editor account to do this.";
const KINDS = ["brief", "timeline", "agree", "disagree"];

// Every save checks the editor on the server. Hiding the editor page is not enough,
// because anyone can send a form straight to these actions.
async function requireEditor() {
  const { user, isEditor } = await getEditor();
  return user && isEditor ? user : null;
}

async function findSourceId(storyId, sourceNumber) {
  const rows = await sql`select id from sources where story_id = ${storyId} and number = ${sourceNumber}`;
  return rows[0]?.id ?? null;
}

function refreshPages() {
  for (const path of ["/", "/timeline", "/accounts", "/sources", "/editor"]) revalidatePath(path);
}

// Must 1: the editor adds one side's account to a disputed point.
export async function addAccount(prevState, formData) {
  const values = {
    point: String(formData.get("point") ?? "").trim(),
    side: String(formData.get("side") ?? "").trim(),
    claimed_by: String(formData.get("claimed_by") ?? "").trim(),
    body: String(formData.get("body") ?? "").trim(),
    status: String(formData.get("status") ?? "").trim(),
    source_number: String(formData.get("source_number") ?? "").trim(),
  };

  const editor = await requireEditor();
  if (!editor) return { ok: false, errors: { form: NOT_EDITOR }, values };

  const errors = {};
  if (!values.point) errors.point = "Enter the disputed point.";
  else if (values.point.length > 200) errors.point = "Keep the disputed point to 200 characters or less.";
  if (!values.side) errors.side = "Enter which side makes this claim.";
  else if (values.side.length > 60) errors.side = "Keep the side to 60 characters or less.";
  if (!values.claimed_by) errors.claimed_by = "Enter who makes the claim.";
  else if (values.claimed_by.length > 120) errors.claimed_by = "Keep this to 120 characters or less.";
  if (!values.body) errors.body = "Enter the claim.";
  else if (values.body.length > CLAIM_MAX) errors.body = `The claim is ${values.body.length} characters. Keep it to ${CLAIM_MAX} or less.`;
  if (!statusKeys.includes(values.status)) errors.status = "Choose a status.";

  let sourceNumber = null;
  if (values.source_number) {
    sourceNumber = Number(values.source_number);
    if (!Number.isInteger(sourceNumber) || sourceNumber < 1 || sourceNumber > 999) errors.source_number = "The source number must be a whole number from 1 to 999.";
  }

  const story = await getStory();
  if (!story) return { ok: false, errors: { form: "The story is missing from the database. Run db/schema.sql in Neon." }, values };

  let sourceId = null;
  if (sourceNumber && !errors.source_number) {
    sourceId = await findSourceId(story.id, sourceNumber);
    if (!sourceId) errors.source_number = `There is no source [${sourceNumber}] yet. Add it first, or leave this blank.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };

  try {
    await asEditor(editor, (tx) => [
      tx`insert into claims (story_id, kind, point, side, claimed_by, body, status, source_id, created_by)
         values (${story.id}, 'account', ${values.point}, ${values.side}, ${values.claimed_by},
                 ${values.body}, ${values.status}, ${sourceId}, ${editor.id})`,
    ]);
  } catch (error) {
    console.error("Saving the account failed:", error);
    return { ok: false, errors: { form: "We couldn't save the account. Please try again." }, values };
  }

  refreshPages();
  return { ok: true, errors: {}, values: { point: values.point }, savedAt: Date.now() };
}

// Must 2: the editor changes the status of a claim. Row Level Security only lets an editor
// change claims they added themselves; for anyone else's claim the update changes 0 rows.
export async function updateStatus(prevState, formData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");

  const editor = await requireEditor();
  if (!editor) return { ok: false, message: NOT_EDITOR };
  if (!UUID.test(id)) return { ok: false, message: "That claim could not be found." };
  if (!statusKeys.includes(status)) return { ok: false, message: "Choose Confirmed, Disputed, Unverified or Unknown." };

  const story = await getStory();
  if (!story) return { ok: false, message: "The story is missing from the database." };

  let rows;
  try {
    [rows] = await asEditor(editor, (tx) => [
      tx`update claims set status = ${status} where id = ${id} and story_id = ${story.id} returning id`,
    ]);
  } catch (error) {
    console.error("Updating the status failed:", error);
    return { ok: false, message: "We couldn't update the status. Please try again." };
  }
  if (rows.length === 0) return { ok: false, message: "You can only change claims that you added." };

  refreshPages();
  return { ok: true, message: "Status updated" };
}

// Must 3: the editor adds a numbered source (publisher, title, date, link).
export async function addSource(prevState, formData) {
  const values = {
    number: String(formData.get("number") ?? "").trim(),
    publisher: String(formData.get("publisher") ?? "").trim(),
    title: String(formData.get("title") ?? "").trim(),
    published_on: String(formData.get("published_on") ?? "").trim(),
    url: String(formData.get("url") ?? "").trim(),
  };

  const editor = await requireEditor();
  if (!editor) return { ok: false, errors: { form: NOT_EDITOR }, values };

  const errors = {};
  const number = Number(values.number);
  if (!values.number) errors.number = "Enter the source number, like 1.";
  else if (!Number.isInteger(number) || number < 1 || number > 999) errors.number = "The source number must be a whole number from 1 to 999.";
  if (!values.publisher) errors.publisher = "Enter the publisher.";
  else if (values.publisher.length > 120) errors.publisher = "Keep the publisher to 120 characters or less.";
  if (!values.title) errors.title = "Enter the title of the article or document.";
  else if (values.title.length > 250) errors.title = "Keep the title to 250 characters or less.";
  if (values.published_on && (!/^\d{4}-\d{2}-\d{2}$/.test(values.published_on) || Number.isNaN(Date.parse(values.published_on)))) {
    errors.published_on = "Enter a real date.";
  }
  if (!values.url) errors.url = "Enter the link to the source.";
  else if (values.url.length > 2000) errors.url = "Keep the link to 2,000 characters or less.";
  if (!errors.url && values.url) {
    let parsed = null;
    try { parsed = new URL(values.url); } catch {}
    if (!parsed || parsed.protocol !== "https:") errors.url = "Enter a full link that starts with https://";
  }

  const story = await getStory();
  if (!story) return { ok: false, errors: { form: "The story is missing from the database. Run db/schema.sql in Neon." }, values };

  if (!errors.number && (await findSourceId(story.id, number))) {
    errors.number = `Source [${number}] already exists. Use the next free number.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };

  try {
    await asEditor(editor, (tx) => [
      tx`insert into sources (story_id, number, publisher, title, published_on, url, created_by)
         values (${story.id}, ${number}, ${values.publisher}, ${values.title},
                 ${values.published_on || null}, ${values.url}, ${editor.id})`,
    ]);
  } catch (error) {
    console.error("Saving the source failed:", error);
    return { ok: false, errors: { form: "We couldn't save the source. Please try again." }, values };
  }

  refreshPages();
  return { ok: true, errors: {}, values: {}, savedNumber: number, savedAt: Date.now() };
}

// Quick Brief points, timeline entries, and the "where they agree / disagree" summaries.
export async function addClaim(prevState, formData) {
  const values = {
    kind: String(formData.get("kind") ?? "").trim(),
    heading: String(formData.get("heading") ?? "").trim(),
    body: String(formData.get("body") ?? "").trim(),
    event_date: String(formData.get("event_date") ?? "").trim(),
    status: String(formData.get("status") ?? "").trim(),
    source_number: String(formData.get("source_number") ?? "").trim(),
  };

  const editor = await requireEditor();
  if (!editor) return { ok: false, errors: { form: NOT_EDITOR }, values };

  const errors = {};
  if (!KINDS.includes(values.kind)) errors.kind = "Choose where this goes.";
  if (values.kind === "timeline") {
    if (!values.event_date) errors.event_date = "A timeline entry needs a date.";
    if (!values.heading) errors.heading = "A timeline entry needs a short title.";
  }
  if (values.event_date && (!/^\d{4}-\d{2}-\d{2}$/.test(values.event_date) || Number.isNaN(Date.parse(values.event_date)))) {
    errors.event_date = "Enter a real date.";
  }
  if (values.heading.length > 200) errors.heading = "Keep the title to 200 characters or less.";
  if (!values.body) errors.body = "Enter the text.";
  else if (values.body.length > CLAIM_MAX) errors.body = `This is ${values.body.length} characters. Keep it to ${CLAIM_MAX} or less.`;
  if (!statusKeys.includes(values.status)) errors.status = "Choose a status.";

  let sourceNumber = null;
  if (values.source_number) {
    sourceNumber = Number(values.source_number);
    if (!Number.isInteger(sourceNumber) || sourceNumber < 1 || sourceNumber > 999) errors.source_number = "The source number must be a whole number from 1 to 999.";
  }

  const story = await getStory();
  if (!story) return { ok: false, errors: { form: "The story is missing from the database. Run db/schema.sql in Neon." }, values };

  let sourceId = null;
  if (sourceNumber && !errors.source_number) {
    sourceId = await findSourceId(story.id, sourceNumber);
    if (!sourceId) errors.source_number = `There is no source [${sourceNumber}] yet. Add it first, or leave this blank.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };

  try {
    await asEditor(editor, (tx) => [
      tx`insert into claims (story_id, kind, point, body, event_date, status, source_id, created_by)
         values (${story.id}, ${values.kind}, ${values.heading || null}, ${values.body},
                 ${values.event_date || null}, ${values.status}, ${sourceId}, ${editor.id})`,
    ]);
  } catch (error) {
    console.error("Saving the claim failed:", error);
    return { ok: false, errors: { form: "We couldn't save it. Please try again." }, values };
  }

  refreshPages();
  return { ok: true, errors: {}, values: { kind: values.kind }, savedAt: Date.now() };
}

// The story's background paragraph, and the "last reviewed" date.
export async function updateStory(prevState, formData) {
  const background = String(formData.get("background") ?? "").trim();
  const markReviewed = formData.get("mark_reviewed") === "on";

  const editor = await requireEditor();
  if (!editor) return { ok: false, message: NOT_EDITOR, values: { background } };
  if (background.length > 2000) {
    return { ok: false, message: `The background is ${background.length} characters. Keep it to 2,000 or less.`, values: { background } };
  }

  const story = await getStory();
  if (!story) return { ok: false, message: "The story is missing from the database.", values: { background } };

  try {
    await asEditor(editor, (tx) => [
      markReviewed
        ? tx`update stories set background = ${background || null}, reviewed_at = now() where id = ${story.id}`
        : tx`update stories set background = ${background || null} where id = ${story.id}`,
    ]);
  } catch (error) {
    console.error("Updating the story failed:", error);
    return { ok: false, message: "We couldn't save the story details. Please try again.", values: { background } };
  }

  refreshPages();
  return { ok: true, message: markReviewed ? "Saved and marked as reviewed today" : "Saved", values: { background } };
}
