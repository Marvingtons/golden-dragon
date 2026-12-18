/**
 * Links that open the class index on one or more groups: "/?classes=arts,language#class-index".
 * On the home page the index is told directly (an event) and the address is updated in place; from
 * anywhere else, or on a reload, the index reads the address when it mounts.
 */
const PARAM = "classes";
const EVENT = "hwgd:pick-classes";
/** The index block inside the classes section (components/sections/Classes.tsx). */
export const CLASS_INDEX_ID = "class-index";

export const classesHref = (groups: readonly string[]) =>
  `/?${PARAM}=${groups.map((g) => encodeURIComponent(g.toLowerCase())).join(",")}#${CLASS_INDEX_ID}`;

export const pickClasses = (groups: readonly string[]) =>
  void window.dispatchEvent(new CustomEvent<readonly string[]>(EVENT, { detail: groups }));

export function onPickClasses(fn: (groups: readonly string[]) => void) {
  const handler = (e: Event) => fn((e as CustomEvent<readonly string[]>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

/** The groups named in the address, limited to the ones that exist. */
export function groupsFromUrl(all: readonly string[]): string[] {
  const asked = (new URLSearchParams(window.location.search).get(PARAM) ?? "").split(",");
  return all.filter((g) => asked.includes(g.toLowerCase()));
}
