// "Which anime is this?" with Claude, using the VISITOR'S OWN API key.
// Runs entirely in the visitor's browser: the key is kept in their browser and sent only to Anthropic.
// No server, and nothing is billed to the site owner.
// Bundled into ../vendor/claude-identify.js with `npm run build:ai` (see package.json).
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
export type IdentifyResult = z.infer<typeof Candidates>;

const SYSTEM = `You help people find an anime they half-remember but can't name.
Return up to 5 real anime that fit the description, best match first. Only list titles you are confident exist.
Use the official MyAnimeList title in "title". Prefer the specific season or movie the details point to.
Memories are often fuzzy or slightly wrong (colors, names, order of events), so weigh distinctive details most.
If the description is too vague, still give your best guesses with low confidence and ask one follow-up question.
Write "why" and "follow_up" in the same language the user wrote in.`;

export class IdentifyError extends Error {
  constructor(public code: "auth" | "rate" | "refusal" | "unreadable" | "api", message: string) {
    super(message);
  }
}

export async function identify(apiKey: string, memory: string): Promise<IdentifyResult> {
  // Allowed here because the key belongs to the person using this browser, not to the site.
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 1 });
  try {
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      system: SYSTEM,
      messages: [{ role: "user", content: memory.slice(0, 800) }],
      output_config: { effort: "low", format: betaZodOutputFormat(Candidates) },
      // If a safety check declines the request, the API retries it on a suitable fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    if (response.stop_reason === "refusal") {
      throw new IdentifyError("refusal", "That description can't be searched. Try describing the story or characters.");
    }
    if (!response.parsed_output) throw new IdentifyError("unreadable", "The AI answer couldn't be read. Try again.");
    return response.parsed_output;
  } catch (error) {
    if (error instanceof IdentifyError) throw error;
    if (error instanceof Anthropic.AuthenticationError) throw new IdentifyError("auth", "Anthropic didn't accept this API key. Check it and save it again.");
    if (error instanceof Anthropic.PermissionDeniedError) throw new IdentifyError("auth", "This API key isn't allowed to use Claude. Check your Anthropic account.");
    if (error instanceof Anthropic.RateLimitError) throw new IdentifyError("rate", "Your key hit its rate limit. Try again in a minute.");
    if (error instanceof Anthropic.APIError) throw new IdentifyError("api", `Claude couldn't answer (${error.status ?? "network error"}). ${error.status === 400 ? "Check that your Anthropic account has credit." : "Try again."}`);
    throw error;
  }
}
