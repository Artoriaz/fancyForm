export async function fetchLocations(signal) {
  await sleep(250);
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  return ["USA", "Canada", "Brazil", "China"];
}

export async function checkNameTaken(name, signal) {
  await sleep(300);
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

  // mock: pretend these are taken
  const taken = new Set(["tony", "steve", "natasha"]);
  return taken.has(name.trim().toLowerCase());
}

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}