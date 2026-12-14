import { portfolioPath } from "@/lib/portfolio-path";

// A pasted fragment can create a history entry without router state.
// Let Next associate it with the mounted page so Back restores the section.
export function listenToSection(path: string) {
  return (restore: () => void) => {
    function restoreHash() {
      if (portfolioPath(location.pathname) === path && history.state === null) {
        history.replaceState(null, "", location.href);
      }
      restore();
    }
    window.addEventListener("hashchange", restoreHash);
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("hashchange", restoreHash);
      window.removeEventListener("popstate", restore);
    };
  };
}

export function replaceSection(hash: string) {
  if (location.hash === hash) return;
  const oldURL = location.href;
  history.replaceState(
    history.state,
    "",
    location.pathname + location.search + hash,
  );
  window.dispatchEvent(
    new HashChangeEvent("hashchange", { oldURL, newURL: location.href }),
  );
}
