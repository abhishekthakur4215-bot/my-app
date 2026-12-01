"use client";

import { steps } from "./pledgeData";

export default function CreateNewPledgeSidebar() {
  return (
    <aside className="new-pledge-sidebar">
      <h5>FORM PROGRESS</h5>

      <div className="new-pledge-progress-list">
        {steps.map((step, index) => (
          <div
            key={step}
            className={`new-pledge-progress-item ${
              index === 0 || index === 1 ? "active" : ""
            }`}
          >
            <span className="new-pledge-step-number">
              {index + 1}
            </span>

            <span className="new-pledge-step-text">
              {step}
            </span>
          </div>
        ))}
      </div>
    </aside>
  );
}