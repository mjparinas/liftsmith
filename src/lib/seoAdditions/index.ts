import * as printables from "./printables";
import * as stretches from "./stretches";
import * as tools from "./tools";
import * as translations from "./translations";

const GROUPS = [stretches, tools, printables, translations];

export const addedRoutes = () => GROUPS.flatMap((g) => g.routes());
export function addedOg(path: string): string | undefined {
  for (const g of GROUPS) {
    const f = g.og(path);
    if (f) return f;
  }
  return undefined;
}
