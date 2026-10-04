import { goto } from "$app/navigation";
import { page } from "$app/state";

// Merge rapid control changes before navigation has updated page.url.
let pendingUrl: URL | undefined;
let revision = 0;
export function updateResearchUrl(changes: Record<string, string | number | undefined>, options: { navigate?: boolean } = {}) {
  const url = new URL(pendingUrl?.pathname === page.url.pathname ? pendingUrl : page.url);
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === "") url.searchParams.delete(key);
    else url.searchParams.set(key, String(value));
  }
  if (options.navigate) url.hash = "";
  pendingUrl = url;
  const currentRevision = ++revision;
  return goto(`${url.pathname}${url.search}${url.hash}`, { replaceState: !options.navigate, noScroll: !options.navigate, keepFocus: !options.navigate }).finally(() => {
    if (revision === currentRevision) pendingUrl = undefined;
  });
}
