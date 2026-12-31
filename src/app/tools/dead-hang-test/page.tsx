import { fitnessTestMeta, FitnessTestView } from "@/components/site/FitnessTestView";

export const metadata = fitnessTestMeta("hang");

export default function Page() {
  return <FitnessTestView test="hang" />;
}
