
"use client";

import { useStep2 } from "./Step2Context";

const ParticipationSettings = () => {
  const {
    data,
    errors,
    setField,
    clearError,
    formatText,
  } = useStep2();

  return (
    <section className="step2-card">
      <h2>Participation Settings</h2>
      <div className="step2-divider" />

      <div className="step2-field">
        <label>
          Who Can Take the Pledge <span className="step2-required">*</span>
        </label>

        <div className="step2-radio-group">
          <label className="step2-radio-option">
            <input
              type="radio"
              name="participant"
              value="registered"
              checked={data.participant === "registered"}
              onChange={(e) => setField("participant", e.target.value)}
            />
            <span>Registered MY Bharat Users</span>
          </label>

          <label className="step2-radio-option">
            <input
              type="radio"
              name="participant"
              value="all"
              checked={data.participant === "all"}
              onChange={(e) => setField("participant", e.target.value)}
            />
            <span>Public Users (Anonymous / Guest)</span>
          </label>
        </div>
      </div>

      <div className="step2-field step2-participation-field">
        <label>
          Take Pledge Button Label
          <span className="step2-optional">(Optional)</span>
        </label>

        <input
          type="text"
          value={data.buttonLabel}
          maxLength={100}
          onChange={(e) => setField("buttonLabel", e.target.value)}
        />

        <p className="step2-help-text">
          Text on the button participants press to take the pledge
          (Default: &apos;I Pledge&apos;).
        </p>
      </div>

      <div className="step2-field step2-participation-field">
        <label>
          Post-Pledge Message / Success Screen Content{" "}
          <span className="step2-required">*</span>
        </label>

        <div className="step2-editor">
          <div className="step2-editor-toolbar">
            <button
              type="button"
              className="step2-format-action step2-format-bold"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => formatText("postMessage", "bold")}
            >
              Bold
            </button>

            <button
              type="button"
              className="step2-format-action step2-format-italic"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => formatText("postMessage", "italic")}
            >
              Italic
            </button>

            <button
              type="button"
              className="step2-format-action step2-format-link"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => formatText("postMessage", "link")}
            >
              Link
            </button>
          </div>

          <textarea
            id="postMessage"
            rows={5}
            value={data.postMessage}
            maxLength={200}
            onChange={(e) => {
              setField("postMessage", e.target.value);
              clearError("postMessage");
            }}
            placeholder="Thank you for taking a Pledge"
          />
        </div>

        {errors.postMessage && (
          <p className="step2-error">{errors.postMessage}</p>
        )}

        <div className="step2-character-count">
          {data.postMessage.length}/200
        </div>
      </div>
    </section>
  );
};

export default ParticipationSettings;
