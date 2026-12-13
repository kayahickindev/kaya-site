import assert from "node:assert/strict";
import test from "node:test";
import { createTravel } from "../src/components/aperture.ts";
import { storeReach } from "../src/data/store-reach.ts";

test("the home animation has one position and stops notifying detached panels", () => {
  const travel = createTravel();
  const orbit: number[] = [];
  const panel: number[] = [];
  travel.subscribe(() => orbit.push(travel.get()));
  const detach = travel.subscribe((position) => panel.push(position));
  assert.equal(travel.get(), 0);
  travel.set(0.36);
  travel.set(0.36);
  travel.set(0.15);
  detach();
  travel.set(0);
  assert.deepEqual(orbit, [0.36, 0.15, 0]);
  assert.deepEqual(panel, [0.36, 0.15]);
});

test("the activity total and the rounded Home figure describe the same downloads", () => {
  const installs = 85_860 + 22_946;
  assert.equal(storeReach.downloads, installs.toLocaleString("en-US"));
  assert.equal(storeReach.users, `${Math.floor(installs / 1000)}K+`);
});
