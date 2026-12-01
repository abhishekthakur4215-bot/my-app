
"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import Step2Sidebar from "./Step2Sidebar";
import Step2Banner from "./Step2Banner";

import AvailabilitySection from "./AvailabilitySection";
import EligibilitySection from "./EligibilitySection";
import GeographicCoverage from "./GeographicCoverage";
import ParticipationSettings from "./ParticipationSettings";
import NotificationsSection from "./NotificationsSection";
import { usePledge } from "../createnewpledge/PledgeContext";

import "./step2.css";

const Step2 = () => {
  const router = useRouter();
  const { setIsCreating } = usePledge();

  return (
    <div className="step2-page">

        {/* HEADER */}
        <header className="step2-header">
          <div>
            <h1>Create New Pledge</h1>
            <p>
              Configure step-by-step metadata, rules, target demographics
              and certification
            </p>
          </div>

          <div className="step2-badge">
            Step 2 of 3: Rules & Notifications
          </div>
        </header>

        {/* BANNER */}
        <Step2Banner />

        {/* MAIN CONTENT */}
        <div className="step2-content">

          {/* BACK BUTTON */}
          <button
            type="button"
            className="step2-back-btn"
            onClick={() => {
              setIsCreating(true);
              router.push("/");
            }}
          >
            <ArrowLeft size={19} />
            Go Back to Step 1
          </button>

          <div className="step2-layout">

            {/* SIDEBAR */}
            <Step2Sidebar />

            {/* FORM CONTENT */}
            <main className="step2-form-content">

              <AvailabilitySection />

              <EligibilitySection />

              <GeographicCoverage />

              <ParticipationSettings />

              <NotificationsSection />

              {/* BOTTOM BUTTONS */}
              <div className="step2-bottom-actions">

                <button
                  type="button"
                  className="step2-go-back-btn"
                  onClick={() => router.push("/?create=1")}
                >
                  Go Back
                </button>

                <button
                  type="button"
                  className="step2-next-btn"
                  onClick={() => router.push("/step3")}
                >
                  Next
                </button>

              </div>

            </main>
          </div>
        </div>
      </div>
  );
};

export default Step2;
