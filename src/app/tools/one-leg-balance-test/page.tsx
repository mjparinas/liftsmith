import { fitnessTestMeta, FitnessTestView } from "@/components/site/FitnessTestView";

export const metadata = fitnessTestMeta("balance");

export default function Page() {
  return <FitnessTestView test="balance" />;
}
