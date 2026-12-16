// Latest verified store totals, rounded down. A delayed public report must
// never replace this with an older count or one that includes repeat installs.
export const recordedReach = {
  asOf: "2026-12-16",
  appStoreThrough: "2026-12-14",
  googlePlayThrough: "2026-12-12",
  floor: 110_000,
};

type Report = typeof recordedReach;

function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(value);
  return Number.isFinite(+day) && day.toISOString().startsWith(value);
}

export function formatReach(input: unknown) {
  const report = input as Partial<Report> | null;
  if (
    !report ||
    !validDate(report.asOf) ||
    !validDate(report.appStoreThrough) ||
    !validDate(report.googlePlayThrough) ||
    report.asOf < recordedReach.asOf ||
    report.asOf > new Date().toISOString().slice(0, 10) ||
    report.appStoreThrough < recordedReach.appStoreThrough ||
    report.googlePlayThrough < recordedReach.googlePlayThrough ||
    report.appStoreThrough > report.asOf ||
    report.googlePlayThrough > report.asOf ||
    typeof report.floor !== "number" ||
    !Number.isSafeInteger(report.floor) ||
    report.floor < recordedReach.floor ||
    report.floor % 1000 !== 0
  )
    return null;

  return {
    asOf: report.asOf,
    display: `${report.floor / 1000}K+`,
    appStoreThrough: report.appStoreThrough,
    googlePlayThrough: report.googlePlayThrough,
  };
}

export function reportDate(day: string, month: "long" | "short" = "long") {
  return new Date(day).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month,
    day: "numeric",
  });
}

export function describeReach(report: Pick<Report, "appStoreThrough" | "googlePlayThrough">) {
  return [
    `We estimate users from first-time App Store downloads through ${reportDate(report.appStoreThrough)} (UTC) and Google Play first installs through ${reportDate(report.googlePlayThrough)} (Pacific).`,
    "People using both stores may count twice. Repeat downloads are excluded.",
  ].join(" ");
}

export async function getStoreReach() {
  try {
    const response = await fetch("https://myfutureselfapp.com/first-time-downloads.json", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) {
      const current = formatReach(await response.json());
      if (current) return current;
    }
  } catch {
    // Store report temporarily unavailable.
  }
  return formatReach(recordedReach)!;
}
