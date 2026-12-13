// First-time acquisitions from the Dec 12, 2026 store reports. The marketing
// feed uses a different lifetime total. Keep these two first-time counts together.
const ios = 85860; // App Store through Dec 10
const android = 22946; // Google Play through Dec 8
const downloads = ios + android;

export const storeReach = {
  users: `${Math.floor(downloads / 1000)}K+`,
};
