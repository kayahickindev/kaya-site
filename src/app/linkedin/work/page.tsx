import { metadata as work } from "@/app/work/page";
import { pageMetadata } from "@/lib/page-metadata";
import { linkedInWork } from "@/lib/portfolio-path";

// LinkedIn saves the preview URL as the Featured link. Give this entry its
// own URL while keeping the original Work page as the searchable result.
export const metadata = {
  ...pageMetadata(linkedInWork.source, "Work", work.description),
  robots: { index: false, follow: true },
};

export { default } from "@/app/work/page";
