// Keep the entry URL in the address bar for path-based analytics. Navigation
// and gallery state should behave exactly as they do on the canonical page.
export const linkedInHome = { source: "/linkedin", destination: "/" };
export const linkedInWork = { source: "/linkedin/work", destination: "/work" };
const linkedInEntries = [linkedInHome, linkedInWork];

export function portfolioPath(pathname: string) {
  return linkedInEntries.find(({ source }) => source === pathname)?.destination ?? pathname;
}
