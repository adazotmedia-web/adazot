"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthConfig, safeEqual } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { clearRateLimit, clientIp, peekRateLimit, rateLimit } from "@/lib/security";

export type LoginState = { error?: string };

const WINDOW = 15 * 60_000;
const PER_IP = 6; // failed attempts per IP per 15 min
const GLOBAL = 40; // failed attempts across all IPs per 15 min (slows distributed guessing)

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const config = getAuthConfig();
  if (!config.ok) return { error: config.reason };

  const ip = clientIp(await headers());
  const ipKey = `login:${ip}`;
  if (!peekRateLimit(ipKey, PER_IP) || !peekRateLimit("login:all", GLOBAL)) {
    return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };
  }

  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  // Always run both checks so timing doesn't reveal which one failed.
  const userOk = safeEqual(username.toLowerCase(), config.username.toLowerCase());
  const passOk = password.length > 0 && password.length <= 256 ? await config.verify(password) : false;

  if (!userOk || !passOk) {
    rateLimit(ipKey, PER_IP, WINDOW);
    rateLimit("login:all", GLOBAL, WINDOW);
    await new Promise((resolve) => setTimeout(resolve, 350 + Math.random() * 250));
    return { error: "That username and password don't match." };
  }

  clearRateLimit(ipKey);
  await createSession(config.username);
  redirect("/admin");
}
