"use client";

import type { ReactNode } from "react";
import { PledgeProvider } from "./createnewpledge/PledgeContext";
import { Step2Provider } from "./step2/Step2Context";
import { Step3Provider } from "./Step3Context";

export function PledgeProviders({ children }: { children: ReactNode }) {
  return (
    <PledgeProvider>
      <Step2Provider>
        <Step3Provider>{children}</Step3Provider>
      </Step2Provider>
    </PledgeProvider>
  );
}
