// Shared first-run setup clicks for component tests (three questions + optional save / Pro).
import { screen } from "@testing-library/react";
import type { userEvent } from "@testing-library/user-event";

type User = ReturnType<typeof userEvent.setup>;

/** Exact "Continue" so "Continue with Apple/email" on the save step never matches. */
const continueBtn = () => screen.getByRole("button", { name: /^Continue$/ });

/**
 * From the goal step through Today's workout. Picks kilograms so fixtures that expect kg stay
 * stable when the runner's locale would seed pounds (unitFromLocale).
 */
export async function finishOnboarding(user: User, gym: RegExp | string = /Commercial gym/, opts: { declinePro?: boolean } = {}) {
  await user.click(continueBtn());
  await user.click(screen.getByRole("button", { name: gym }));
  // Seed pounds on en-US runners; tests and fixtures expect kilograms.
  const kg = screen.queryByRole("button", { name: /^Kilograms$/ });
  if (kg && kg.getAttribute("aria-pressed") !== "true") await user.click(kg);
  await user.click(continueBtn());
  // Days → save when save is in the flow; signed-in setup skips save and shows Start training here.
  const daysContinue = screen.queryByRole("button", { name: /^Continue$/ });
  if (daysContinue) await user.click(daysContinue);
  if (opts.declinePro) {
    // Save → Pro when billing is live.
    const saveContinue = screen.queryByRole("button", { name: /^Continue$/ });
    if (saveContinue) await user.click(saveContinue);
    await user.click(await screen.findByRole("button", { name: /Not now, keep the free plan/ }));
  } else {
    await user.click(screen.getByRole("button", { name: "Start training" }));
  }
  await screen.findByText("Today's workout");
}
