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
