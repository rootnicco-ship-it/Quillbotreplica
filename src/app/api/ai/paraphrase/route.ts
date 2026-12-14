import { handleToolRequest } from "@/lib/server/handle-tool";

export const maxDuration = 60;

export async function POST(request: Request) {
  return handleToolRequest("paraphrase", request);
}
