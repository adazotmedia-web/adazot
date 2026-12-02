import "server-only";

import { randomUUID } from "node:crypto";
import { query, toIso } from "@/lib/db";

export type SubmissionStatus = "new" | "read" | "archived";

export interface Submission {
  id: string;
  createdAt: string;
  status: SubmissionStatus;
  name: string;
  email: string;
  phone: string;
  /** Business / brand name. */
  company: string;
  /** Which button brought the visitor to the form, e.g. "Package: Growth". */
  interest: string;
  /** Approximate budget — only on inquiries sent before the field was removed. */
  budget?: string;
  message: string;
  /** When the visitor ticked the consent box (ISO date). */
  consentAt: string;
}

interface SubmissionRow {
  id: string;
  created_at: Date;
  status: SubmissionStatus;
  name: string;
  company: string;
  email: string;
  phone: string;
  interest: string;
  budget: string;
  message: string;
  consent_at: Date | null;
}

const COLUMNS = "id, created_at, status, name, company, email, phone, interest, budget, message, consent_at";

function fromRow(row: SubmissionRow): Submission {
  return {
    id: row.id,
    createdAt: toIso(row.created_at),
    status: row.status,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    interest: row.interest,
    ...(row.budget ? { budget: row.budget } : {}),
    message: row.message,
    consentAt: toIso(row.consent_at),
  };
}

/** All inquiries, newest first. */
export async function listSubmissions(): Promise<Submission[]> {
  const { rows } = await query<SubmissionRow>(`SELECT ${COLUMNS} FROM submissions ORDER BY created_at DESC`);
  return rows.map(fromRow);
}

export async function addSubmission(data: Omit<Submission, "id" | "createdAt" | "status">): Promise<Submission> {
  const { rows } = await query<SubmissionRow>(
    `INSERT INTO submissions (id, name, company, email, phone, interest, budget, message, consent_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${COLUMNS}`,
    [randomUUID(), data.name, data.company, data.email, data.phone, data.interest, data.budget ?? "", data.message, data.consentAt || null],
  );
  return fromRow(rows[0]);
}

export async function setSubmissionStatus(ids: string[], status: SubmissionStatus): Promise<number> {
  if (!ids.length) return 0;
  const { rowCount } = await query("UPDATE submissions SET status = $2 WHERE id::text = ANY($1::text[]) AND status <> $2", [ids, status]);
  return rowCount ?? 0;
}

export async function deleteSubmission(id: string): Promise<boolean> {
  const { rowCount } = await query("DELETE FROM submissions WHERE id::text = $1", [id]);
  return (rowCount ?? 0) > 0;
}
