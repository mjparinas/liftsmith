// The app's fitness test instructions and explanations, for the English public pages. Server only: the page passes
// the interactive test its own lines as props.
import type { FitTest } from "@/lib/types";
import { en } from "@/locales/text/ft";

export function fitnessTestWords(test: FitTest) {
  return {
    why: en[`ft.${test}.why`],
    how: [en[`ft.${test}.how.1`], en[`ft.${test}.how.2`], en[`ft.${test}.how.3`]],
    field: en[`ft.field.${test}`],
    todo: en[`ft.todo.${test}`],
    topped: en["ft.todo.topped"],
    disclaimer: en["ft.disclaimer"],
  };
}
