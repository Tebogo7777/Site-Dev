import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const projectSchema = z.object({
  name: z.string().trim().min(1).max(70),
  template: z.enum(["professional", "minimal", "bold"]),
  content: z.record(z.string(), z.unknown()).default({})
});

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data, error } = await supabase.from("projects")
    .select("id,name,slug,template,updated_at")
    .eq("owner_id", user.id).order("updated_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load projects." }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const parsed = projectSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check the project details." }, { status: 400 });
  const slug = parsed.data.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 55) || "website";
  const { data, error } = await supabase.from("projects").insert({
    owner_id: user.id, name: parsed.data.name, slug: `${slug}-${crypto.randomUUID().slice(0, 6)}`,
    template: parsed.data.template, content: parsed.data.content
  }).select("id,name,slug,template,updated_at").single();
  if (error) return NextResponse.json({ error: "Project could not be saved. Please try again." }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}