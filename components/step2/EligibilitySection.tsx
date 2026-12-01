
"use client";

import { editorLanguages } from "./step2Data";
import { useStep2 } from "./Step2Context";

const EligibilitySection = () => {
  const { data, setField } = useStep2();

  return (
    <section className="step2-card">
      <h2>Pledge Eligibility</h2>
      <div className="step2-divider" />

      <div className="step2-grid">
        <div className="step2-field">
          <label>
            Age Range From <span className="step2-optional">(Optional)</span>
          </label>

          <input
            type="text"
            inputMode="numeric"
            placeholder="Min Age (e.g. 15)"
            value={data.minAge}
            maxLength={2}
            onChange={(e) =>
              setField("minAge", e.target.value.replace(/\D/g, ""))
            }
          />
        </div>

        <div className="step2-field">
          <label>
            Age Range To <span className="step2-optional">(Optional)</span>
          </label>

          <input
            type="text"
            inputMode="numeric"
            placeholder="Max Age (e.g. 35)"
            value={data.maxAge}
            maxLength={2}
            onChange={(e) =>
              setField("maxAge", e.target.value.replace(/\D/g, ""))
            }
          />
        </div>

        <div className="step2-field">
          <label>
            Gender Preference <span className="step2-optional">(Optional)</span>
          </label>

          <select
            value={data.gender}
            onChange={(e) => setField("gender", e.target.value)}
          >
            <option>All Genders</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>

        <div className="step2-field">
          <label>
            Minimum Education Level <span className="step2-optional">(Optional)</span>
          </label>

          <select
            value={data.education}
            onChange={(e) => setField("education", e.target.value)}
          >
            <option>All Educational Levels</option>
            <option>No Formal Education</option>
            <option>Primary Education</option>
            <option>Secondary Education</option>
            <option>Higher Secondary</option>
            <option>Graduate</option>
            <option>Post Graduate</option>
            <option>Doctorate</option>
          </select>
        </div>

        <div className="step2-field step2-full-width">
          <label>
            Editor language <span className="step2-optional">(Optional)</span>
          </label>

          <select
            value={data.editorLanguage}
            onChange={(e) => setField("editorLanguage", e.target.value)}
          >
            <option value="">Select editor language</option>

            {editorLanguages.map((language) => (
              <option key={language} value={language}>
                {language}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
};

export default EligibilitySection;
