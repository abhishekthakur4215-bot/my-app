
"use client";

import { steps } from "./step2Data";

const Step2Sidebar = () => {
  return (
    <aside className="step2-sidebar">
      <h5>FORM PROGRESS</h5>

      <div className="step2-progress-list">
        {steps.map((step, index) => (
          <div
            key={step}
            className={`step2-progress-item ${
              index >= 2 && index <= 5
                ? "step2-progress-highlight"
                : ""
            }`}
          >
            <span className="step2-step-number">
              {index + 1}
            </span>

            <span>{step}</span>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default Step2Sidebar;
