import { LiftingMilestoneView, milestoneMeta } from "@/components/site/LiftingMilestoneView";

export const metadata = milestoneMeta("315-lb-deadlift");

export default function Page() {
  return <LiftingMilestoneView slug="315-lb-deadlift" />;
}
