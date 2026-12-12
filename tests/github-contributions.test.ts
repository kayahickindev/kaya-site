import assert from "node:assert/strict";
import test from "node:test";
import { getContributionCalendar } from "../src/lib/github-contributions.ts";

test("a temporary outage reuses a recent calendar only for its owner", async (t) => {
  const day = 86_400_000;
  let now = Date.UTC(2026, 11, 12);
  t.mock.method(Date, "now", () => now);
  const fetchMock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ contributions: [{ date: "2026-12-11", count: 7 }] }),
  );
  const calendar = await getContributionCalendar("owner");
  assert.equal(calendar?.total, 7);
  fetchMock.mock.mockImplementation(
    async () => new Response(null, { status: 503 }),
  );
  assert.equal(await getContributionCalendar("owner"), calendar);
  assert.equal(await getContributionCalendar("someone-else"), null);

  // An invalid success must neither replace nor prolong the saved result.
  fetchMock.mock.mockImplementation(async () =>
    Response.json({ contributions: [] }),
  );
  now += day;
  assert.equal(await getContributionCalendar("owner"), calendar);
  now += day;
  assert.equal(await getContributionCalendar("owner"), null);
});
