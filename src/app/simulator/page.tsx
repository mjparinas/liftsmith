import type { Metadata } from "next";

import { simulatorMetadata, SimulatorPage } from "@/components/site/simulator/SimulatorView";

export const metadata: Metadata = simulatorMetadata("en");

export default function Page() {
  return <SimulatorPage lang="en" />;
}
