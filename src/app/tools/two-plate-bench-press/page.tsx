import { LiftingMilestoneView, milestoneMeta } from "@/components/site/LiftingMilestoneView";

export const metadata = milestoneMeta("two-plate-bench-press");

export default function Page() {
  return <LiftingMilestoneView slug="two-plate-bench-press" />;
}
