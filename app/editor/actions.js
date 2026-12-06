"use server";

import { revalidatePath } from "next/cache";
import { getStory, sql } from "../../lib/db";
import { statusKeys } from "../components/StatusBadge";

const CLAIM_MAX = 300; // a "use server" file may only export async functions

// Must 1: the editor adds one side's account to a disputed point.
// Every check happens here on the server, even though the form also checks in the browser.
export async function addAccount(prevState, formData) {
  const values = {
    point: String(formData.get("point") ?? "").trim(),
    side: String(formData.get("side") ?? "").trim(),
    claimed_by: String(formData.get("claimed_by") ?? "").trim(),
    body: String(formData.get("body") ?? "").trim(),
    status: String(formData.get("status") ?? "").trim(),
    source_number: String(formData.get("source_number") ?? "").trim(),
  };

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
    if (!Number.isInteger(sourceNumber) || sourceNumber < 1) {
      errors.source_number = "The source number must be a whole number, like 3.";
    }
  }

  const story = await getStory();
  if (!story) return { ok: false, errors: { form: "The story is missing from the database. Run schema.sql in Neon." }, values };

  // The source number must match a source already added to this story.
  let sourceId = null;
  if (sourceNumber && !errors.source_number) {
    const rows = await sql`select id from sources where story_id = ${story.id} and number = ${sourceNumber}`;
    if (rows.length === 0) errors.source_number = `There is no source [${sourceNumber}] yet. Add it first, or leave this blank.`;
    else sourceId = rows[0].id;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };

  try {
    await sql`
      insert into claims (story_id, kind, point, side, claimed_by, body, status, source_id)
      values (${story.id}, 'account', ${values.point}, ${values.side}, ${values.claimed_by},
              ${values.body}, ${values.status}, ${sourceId})`;
  } catch (error) {
    console.error("Saving the account failed:", error);
    return { ok: false, errors: { form: "We couldn't save the account. Please try again." }, values };
  }

  revalidatePath("/accounts");
  return { ok: true, errors: {}, values: { point: values.point }, savedAt: Date.now() };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Must 2: the editor changes the status of a claim that is already saved.
export async function updateStatus(prevState, formData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!UUID.test(id)) return { ok: false, message: "That claim could not be found." };
  if (!statusKeys.includes(status)) return { ok: false, message: "Choose Confirmed, Disputed, Unverified or Unknown." };

  const story = await getStory();
  if (!story) return { ok: false, message: "The story is missing from the database." };

  let rows;
  try {
    rows = await sql`
      update claims set status = ${status}
      where id = ${id} and story_id = ${story.id}
      returning id`;
  } catch (error) {
    console.error("Updating the status failed:", error);
    return { ok: false, message: "We couldn't update the status. Please try again." };
  }
  if (rows.length === 0) return { ok: false, message: "That claim could not be found." };

  revalidatePath("/accounts");
  revalidatePath("/editor");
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
  else {
    let parsed = null;
    try { parsed = new URL(values.url); } catch {}
    if (!parsed || parsed.protocol !== "https:") errors.url = "Enter a full link that starts with https://";
  }

  const story = await getStory();
  if (!story) return { ok: false, errors: { form: "The story is missing from the database. Run schema.sql in Neon." }, values };

  if (!errors.number) {
    const taken = await sql`select 1 from sources where story_id = ${story.id} and number = ${number}`;
    if (taken.length > 0) errors.number = `Source [${number}] already exists. Use the next free number.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };

  try {
    await sql`
      insert into sources (story_id, number, publisher, title, published_on, url)
      values (${story.id}, ${number}, ${values.publisher}, ${values.title},
              ${values.published_on || null}, ${values.url})`;
  } catch (error) {
    console.error("Saving the source failed:", error);
    return { ok: false, errors: { form: "We couldn't save the source. Please try again." }, values };
  }

  revalidatePath("/sources");
  revalidatePath("/accounts");
  revalidatePath("/editor");
  return { ok: true, errors: {}, values: {}, savedNumber: number, savedAt: Date.now() };
}

const KINDS = ["brief", "timeline", "agree", "disagree"];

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
    if (!Number.isInteger(sourceNumber) || sourceNumber < 1) errors.source_number = "The source number must be a whole number, like 3.";
  }

  const story = await getStory();
  if (!story) return { ok: false, errors: { form: "The story is missing from the database. Run schema.sql in Neon." }, values };

  let sourceId = null;
  if (sourceNumber && !errors.source_number) {
    const rows = await sql`select id from sources where story_id = ${story.id} and number = ${sourceNumber}`;
    if (rows.length === 0) errors.source_number = `There is no source [${sourceNumber}] yet. Add it first, or leave this blank.`;
    else sourceId = rows[0].id;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };

  try {
    await sql`
      insert into claims (story_id, kind, point, body, event_date, status, source_id)
      values (${story.id}, ${values.kind}, ${values.heading || null}, ${values.body},
              ${values.event_date || null}, ${values.status}, ${sourceId})`;
  } catch (error) {
    console.error("Saving the claim failed:", error);
    return { ok: false, errors: { form: "We couldn't save it. Please try again." }, values };
  }

  revalidatePath("/");
  revalidatePath("/timeline");
  revalidatePath("/accounts");
  revalidatePath("/editor");
  return { ok: true, errors: {}, values: { kind: values.kind }, savedAt: Date.now() };
}

// The story's background paragraph, and the "last reviewed" date.
export async function updateStory(prevState, formData) {
  const background = String(formData.get("background") ?? "").trim();
  const markReviewed = formData.get("mark_reviewed") === "on";

  if (background.length > 2000) {
    return { ok: false, message: `The background is ${background.length} characters. Keep it to 2,000 or less.`, values: { background } };
  }

  const story = await getStory();
  if (!story) return { ok: false, message: "The story is missing from the database.", values: { background } };

  try {
    if (markReviewed) {
      await sql`update stories set background = ${background || null}, reviewed_at = now() where id = ${story.id}`;
    } else {
      await sql`update stories set background = ${background || null} where id = ${story.id}`;
    }
  } catch (error) {
    console.error("Updating the story failed:", error);
    return { ok: false, message: "We couldn't save the story details. Please try again.", values: { background } };
  }

  revalidatePath("/");
  revalidatePath("/timeline");
  revalidatePath("/sources");
  revalidatePath("/editor");
  return { ok: true, message: markReviewed ? "Saved and marked as reviewed today" : "Saved", values: { background } };
}
