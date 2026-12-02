// "Which anime is this?" — identifies an anime from a vague memory using Claude.
// Runs as a Netlify Function so the API key never reaches the browser.
// Setup: in Netlify, Site configuration → Environment variables → add ANTHROPIC_API_KEY.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const Candidates = z.object({
  candidates: z.array(
    z.object({
      title: z.string().describe("Official title as listed on MyAnimeList (romaji)"),
      english_title: z.string().describe("Official English title, or empty string if none"),
      year: z.number().int().nullable().describe("Year it first aired, or null if unsure"),
      why: z.string().describe("One sentence linking details from the memory to this anime"),
      confidence: z.enum(["high", "medium", "low"]),
    }),
  ),
  follow_up: z.string().describe("One short question that would narrow it down, or empty string"),
});

const SYSTEM = `You help people find an anime they half-remember but can't name.
Return up to 5 real anime that fit the description, best match first. Only list titles you are confident exist.
Use the official MyAnimeList title in "title". Prefer the specific season or movie the details point to.
Memories are often fuzzy or slightly wrong (colors, names, order of events), so weigh distinctive details most.
If the description is too vague, still give your best guesses with low confidence and ask one follow-up question.
Write "why" and "follow_up" in the same language the user wrote in.`;

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export default async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: "AI search isn't set up on this site." }, 503);

  let memory = "";
  try {
    memory = String((await req.json()).memory ?? "").trim();
  } catch {
    return json({ error: "Send JSON like {\"memory\": \"...\"}." }, 400);
  }
  if (memory.length < 8) return json({ error: "Describe a bit more of what you remember." }, 400);
  if (memory.length > 800) return json({ error: "Keep the description under 800 characters." }, 400);

  try {
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      system: SYSTEM,
      messages: [{ role: "user", content: memory }],
      output_config: { effort: "low", format: betaZodOutputFormat(Candidates) },
      // If a safety check declines the request, the API retries it on a suitable fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    if (response.stop_reason === "refusal") {
      return json({ error: "That description can't be searched. Try describing the story or characters." }, 422);
    }
    if (!response.parsed_output) return json({ error: "The AI answer couldn't be read. Try again." }, 502);
    return json(response.parsed_output);
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return json({ error: "Too many searches right now. Try again in a minute." }, 429);
    if (error instanceof Anthropic.AuthenticationError) return json({ error: "AI search isn't set up correctly on this site." }, 503);
    if (error instanceof Anthropic.APIError) return json({ error: `AI search failed (${error.status ?? "network"}).` }, 502);
    throw error;
  }
};

export const config = { path: "/api/identify" };
