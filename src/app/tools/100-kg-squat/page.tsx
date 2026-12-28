import { LiftingMilestoneView, milestoneMeta } from "@/components/site/LiftingMilestoneView";

export const metadata = milestoneMeta("100-kg-squat");

export default function Page() {
  return <LiftingMilestoneView slug="100-kg-squat" />;
}
