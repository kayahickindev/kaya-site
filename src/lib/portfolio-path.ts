// Keep the entry URL in the address bar for path-based analytics. Navigation
// and gallery state should behave exactly as they do on the canonical page.
export const linkedInEntries = [
  { source: "/linkedin", destination: "/" },
  { source: "/linkedin/work", destination: "/work" },
];

export function portfolioPath(pathname: string) {
  return linkedInEntries.find(({ source }) => source === pathname)?.destination ?? pathname;
}
