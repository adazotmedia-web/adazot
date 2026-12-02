import { getAdminSession } from "@/lib/auth/session";
import { listSubmissions } from "@/lib/submissions/repo";

/** Downloads all inquiries as a CSV file (opens in Excel / Google Sheets). */
export async function GET() {
  if (!(await getAdminSession())) return new Response("Unauthorized", { status: 401 });

  const rows = await listSubmissions();
  const header = ["Date", "Status", "Full name", "Business / brand", "Email", "Phone / WhatsApp", "Asked about", "Project details", "Consent given at"];
  const lines = [header, ...rows.map((s) => [s.createdAt, s.status, s.name, s.company, s.email, s.phone, s.interest, s.message, s.consentAt])];
  const csv = "﻿" + lines.map((cols) => cols.map(csvCell).join(",")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inquiries-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

function csvCell(value: string): string {
  let text = String(value ?? "");
  // Stop spreadsheet apps from treating visitor input as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
