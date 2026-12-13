import { profileText } from "@/lib/profile-text";

export const dynamic = "force-static";

export function GET() {
  return profileText("llms-full.txt");
}
