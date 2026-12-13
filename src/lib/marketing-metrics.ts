export type MarketingMetric = {
  raw: number;
  display: string;
  label: string;
};

export type MarketingMetricsSnapshot = {
  generatedAt: string;
  metrics: {
    appDownloads: MarketingMetric;
    appStoreRating: MarketingMetric;
    appStoreReviews: MarketingMetric;
    // iOS plus Android 5-star ratings, summed upstream. Optional in the feed:
    // a snapshot without it keeps the fallback figure below.
    fiveStarRatings: MarketingMetric;
    futureSelfActions: MarketingMetric;
    coachingValueDelivered: MarketingMetric;
    paidSubscribersEver: MarketingMetric;
    arr: MarketingMetric;
    // Derived on the server from the feed's `paidSubscribers` count, floored to
    // the thousand ("5,000+"). `raw` is that published floor, never the exact count.
    payingSubscribers: MarketingMetric;
  };
};

export type PublicMarketingMetricsSnapshot = Omit<
  MarketingMetricsSnapshot,
  "metrics"
> & {
  metrics: Omit<
    MarketingMetricsSnapshot["metrics"],
    "paidSubscribersEver" | "arr"
  > & {
    paidSubscribersEver: Omit<MarketingMetric, "raw">;
    arr: Omit<MarketingMetric, "raw">;
  };
};

// The portfolio uses only the two display figures dated below. The other
// fields preserve the existing GitHub profile feed’s fallback shape. Its
// lifetime download total includes repeats. See store-reach for first installs.
export const publishedOn = "2026-12-13";
export const FALLBACK_MARKETING_METRICS: MarketingMetricsSnapshot = {
  generatedAt: "fallback",
  metrics: {
    // The live feed carries the exact download count; this raw is the floor of
    // the published 117K+ and only ever feeds the `raw > 0` shape check.
    appDownloads: { raw: 117000, display: "117K+", label: "Downloads" },
    appStoreRating: {
      raw: 4.637719878706199,
      display: "4.6",
      label: "App Store rating",
    },
    appStoreReviews: { raw: 2968, display: "2,968", label: "Ratings" },
    // iOS plus Android, feed snapshot 2026-12-11.
    fiveStarRatings: { raw: 2313, display: "2,300+", label: "5-star ratings" },
    futureSelfActions: {
      raw: 224557,
      display: "225K+",
      label: "Future Self Actions",
    },
    coachingValueDelivered: {
      raw: 18507999,
      display: "$18.5M+",
      label: "Modeled Coaching Value",
    },
    paidSubscribersEver: {
      raw: 0,
      display: "5.7K+",
      label: "Active Paid Subscribers",
    },
    arr: { raw: 0, display: "$238K", label: "ARR" },
    payingSubscribers: {
      raw: 6000,
      display: "6,000+",
      label: "Paying subscribers",
    },
  },
};

export type MetricDisplayParts = {
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
};

// Splits a published figure ("5,000+", "$189K", "92K+", "2,335") into the parts
// the animated tiles need. The tiles count up to the number inside the published
// string rather than to `raw`, so the animation can never land on a figure the
// site does not publish, and the private financial raws stay out of the payload.
export function parseMetricDisplay(display: string): MetricDisplayParts {
  const match = /^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/.exec(display);

  if (!match) {
    return { value: 0, prefix: "", suffix: display, decimals: 0 };
  }

  const [, prefix, digits, suffix] = match;
  const cleaned = digits.replace(/,/g, "");
  const decimalPoint = cleaned.indexOf(".");

  return {
    value: Number(cleaned),
    prefix,
    suffix,
    decimals: decimalPoint === -1 ? 0 : cleaned.length - decimalPoint - 1,
  };
}

const DEFAULT_METRICS_URL =
  "https://us-central1-success-ai-dbdf7.cloudfunctions.net/getMarketingMetrics";

// Upstream metrics a snapshot must carry. `paidSubscribers` is the exact paid
// subscription count; the site only ever publishes its thousand floor.
const REQUIRED_METRIC_NAMES = [
  "appDownloads",
  "appStoreRating",
  "appStoreReviews",
  "futureSelfActions",
  "coachingValueDelivered",
  "paidSubscribersEver",
  "paidSubscribers",
  "arr",
] as const;

// 5093 -> "5,000+": floored to the thousand so the site never overstates the
// count and never publishes the exact figure.
export function payingSubscribersMetric(count: number): MarketingMetric {
  const floor = Math.floor(count / 1000) * 1000;
  return {
    raw: floor,
    display: `${floor.toLocaleString("en-US")}+`,
    label: "Paying subscribers",
  };
}

function isMetric(value: unknown): value is MarketingMetric {
  if (!value || typeof value !== "object") return false;
  const metric = value as Partial<MarketingMetric>;
  return (
    typeof metric.raw === "number" &&
    Number.isFinite(metric.raw) &&
    metric.raw > 0 &&
    typeof metric.display === "string" &&
    metric.display.length > 0 &&
    typeof metric.label === "string" &&
    metric.label.length > 0
  );
}

export function normalizeMarketingMetricsSnapshot(
  value: unknown,
): MarketingMetricsSnapshot | null {
  if (!value || typeof value !== "object") return null;
  const snapshot = value as {
    generatedAt?: unknown;
    metrics?: Record<string, unknown>;
  };
  if (
    typeof snapshot.generatedAt !== "string" ||
    !snapshot.generatedAt ||
    !snapshot.metrics ||
    typeof snapshot.metrics !== "object" ||
    !REQUIRED_METRIC_NAMES.every((name) => isMetric(snapshot.metrics?.[name]))
  ) {
    return null;
  }
  const paidSubscribers = snapshot.metrics.paidSubscribers as MarketingMetric;
  if (paidSubscribers.raw < 1000) return null;
  const fiveStarRatings = isMetric(snapshot.metrics.fiveStarRatings)
    ? snapshot.metrics.fiveStarRatings
    : FALLBACK_MARKETING_METRICS.metrics.fiveStarRatings;
  return {
    ...(value as MarketingMetricsSnapshot),
    metrics: {
      ...(snapshot.metrics as MarketingMetricsSnapshot["metrics"]),
      fiveStarRatings,
      payingSubscribers: payingSubscribersMetric(paidSubscribers.raw),
    },
  };
}

// /api/profile-metrics has its own allowlist. Keep exact financial values
// and any additional fields from the authenticated feed on the server.
export function publicMarketingMetricsSnapshot(
  snapshot: MarketingMetricsSnapshot,
): PublicMarketingMetricsSnapshot {
  const { metrics } = snapshot;
  const keep = ({ raw, display, label }: MarketingMetric) => ({
    raw,
    display,
    label,
  });
  return {
    generatedAt: snapshot.generatedAt,
    metrics: {
      appDownloads: keep(metrics.appDownloads),
      appStoreRating: keep(metrics.appStoreRating),
      appStoreReviews: keep(metrics.appStoreReviews),
      fiveStarRatings: keep(metrics.fiveStarRatings),
      futureSelfActions: keep(metrics.futureSelfActions),
      coachingValueDelivered: keep(metrics.coachingValueDelivered),
      paidSubscribersEver: {
        display: metrics.paidSubscribersEver.display,
        label: metrics.paidSubscribersEver.label,
      },
      arr: { display: metrics.arr.display, label: metrics.arr.label },
      payingSubscribers: keep(metrics.payingSubscribers),
    },
  };
}

export async function getMarketingMetrics(): Promise<MarketingMetricsSnapshot> {
  const url = process.env.MARKETING_METRICS_URL || DEFAULT_METRICS_URL;
  const accessToken = process.env.FOUNDER_METRICS_ACCESS_TOKEN?.trim();

  if (!accessToken) return FALLBACK_MARKETING_METRICS;

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${accessToken}` },
      next: { revalidate: 3600 },
    });
    if (!response.ok) return FALLBACK_MARKETING_METRICS;
    const data: unknown = await response.json();
    return (
      normalizeMarketingMetricsSnapshot(data) ??
      FALLBACK_MARKETING_METRICS
    );
  } catch {
    return FALLBACK_MARKETING_METRICS;
  }
}
