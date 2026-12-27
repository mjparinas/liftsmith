import { fitnessTestMeta, FitnessTestView } from "@/components/site/FitnessTestView";

export const metadata = fitnessTestMeta("chair");

export default function Page() {
  return <FitnessTestView test="chair" />;
}
