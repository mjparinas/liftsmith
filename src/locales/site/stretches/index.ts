import type { SiteLang } from "@/lib/siteLang";

import de from "./de";
import en from "./en";
import es from "./es";
import fr from "./fr";
import it from "./it";
import ja from "./ja";
import ko from "./ko";
import pl from "./pl";
import pt from "./pt";
import tr from "./tr";

export const STRETCH_TEXT: Record<SiteLang, typeof en> = { en, es, fr, de, it, ja, pt, ko, pl, tr };
export type { StretchText } from "./en";
