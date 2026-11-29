import { handleLeadPost } from "@/lib/lead-delivery";

export async function POST(request: Request) {
  return handleLeadPost(request);
}
