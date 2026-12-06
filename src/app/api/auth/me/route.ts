import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ user: null });
  return NextResponse.json({ user: { id: u.id, phone: u.phone, name: u.name } });
}
