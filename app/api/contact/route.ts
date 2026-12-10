import { NextResponse } from "next/server";
import { getServerClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // honeypot: pretend success so bots learn nothing
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });

  const clean = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const name = clean(body.name);
  const email = clean(body.email);
  const subject = clean(body.subject);
  const message = clean(body.message);

  const fields: Record<string, string> = {};
  if (!name) fields.name = "Please enter your name.";
  else if (name.length > 120) fields.name = "Name is too long.";
  if (!email) fields.email = "Please enter your email.";
  else if (!EMAIL.test(email) || email.length > 200) fields.email = "Please enter a valid email address.";
  if (!subject) fields.subject = "Please enter a subject.";
  else if (subject.length > 200) fields.subject = "Subject is too long.";
  if (!message) fields.message = "Please write a message.";
  else if (message.length < 10) fields.message = "Message is too short (10 characters minimum).";
  else if (message.length > 5000) fields.message = "Message is too long (5000 characters maximum).";

  if (Object.keys(fields).length) return NextResponse.json({ error: "Please fix the highlighted fields.", fields }, { status: 422 });

  const sb = getServerClient();
  if (!sb) return NextResponse.json({ error: "The site is not connected to its database yet." }, { status: 503 });

  const { error } = await sb.from("messages").insert({ name, email, subject, message });
  if (error) return NextResponse.json({ error: "Could not send your message. Please try again later." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
