// lib/auth.js
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// Use this in any API route to get current user
export async function getSession() {
  return await getServerSession(authOptions);
}

// Use this to protect API routes
export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized - Please login");
  }
  return session;
}