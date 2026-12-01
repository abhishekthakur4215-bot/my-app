"use client";

import { languages } from "./pledgeData";
import { getPlainText } from "./helpers";
import { usePledge } from "./PledgeContext";
import RichTextEditor from "./RichTextEditor";

export default function PledgeContentSection() {
  const {
    aboutPledge,
    setAboutPledge,
    instructions,
    setInstructions,
    languageEntries,
    handleLanguageChange,
    handleStatementChange,
    handleAddLanguage,
    handleDeleteLanguage,
    errors,
    clearError,
  } = usePledge();

  return (
    <section className="ux4g-card ux4g-o-hidden ux4g-card-solid ux4g-card-vertical new-pledge-form-card">
      <div className="new-pledge-section-header">
        <h2>Pledge Content Details</h2>
      </div>

      {/* ABOUT THE PLEDGE */}
      <div className="new-pledge-form-field new-pledge-editor-field">
        <label>
          About the Pledge{" "}
          <span className="new-pledge-required">*</span>
        </label>

        <RichTextEditor
          value={aboutPledge}
          onChange={(value) => {
            setAboutPledge(value);
            clearError("aboutPledge");
          }}
          placeholder="Provide context, goals, and description..."
        />

        {errors.aboutPledge && (
          <p className="new-pledge-error">
            {errors.aboutPledge}
          </p>
        )}

        <div className="new-pledge-character-count">
          {getPlainText(aboutPledge).length}/200
        </div>

        <div className="new-pledge-help-text">
          Detailed background information, objectives, and impact
          goals of this pledge (Max 200 characters).
        </div>
      </div>

      {/* PLEDGE INSTRUCTIONS */}
      <div className="new-pledge-form-field new-pledge-editor-field">
        <label>
          Pledge Instructions{" "}
          <span className="new-pledge-optional">(Optional)</span>
        </label>

        <RichTextEditor
          value={instructions}
          onChange={setInstructions}
          placeholder="Instructions for participating..."
        />

        <div className="new-pledge-character-count">
          {getPlainText(instructions).length}/200
        </div>

        <div className="new-pledge-help-text">
          Specific guidelines or terms for citizens before taking
          the pledge.
        </div>
      </div>

      {/* LANGUAGE SECTIONS */}
      {languageEntries.map((entry, index) => (
        <div
          className="new-pledge-language-wrapper"
          key={entry.id}
        >
          {index !== 0 && (
            <button
              type="button"
              className="new-pledge-delete-language"
              onClick={() => handleDeleteLanguage(entry.id)}
              title="Delete Language"
              aria-label={`Delete ${
                entry.language || "language"
              } section`}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12ZM8 9h8v10H8V9Zm7.5-5-1-1h-5l-1 1H5v2h14V4h-3.5Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          )}

          <div className="new-pledge-language-block">
            <div className="new-pledge-form-field">
              <label>
                Available Language(s){" "}
                <span className="new-pledge-required">*</span>
              </label>

              <div className="new-pledge-category-dropdown">
                <select
                  className="new-pledge-native-select"
                  value={entry.language}
                  onChange={(e) =>
                    handleLanguageChange(
                      entry.id,
                      e.target.value
                    )
                  }
                >
                  <option value="">
                    Select Language (e.g. English, Hindi, Telugu)
                  </option>

                  {languages.map((language) => (
                    <option
                      key={language}
                      value={language}
                      disabled={languageEntries.some(
                        (item) =>
                          item.id !== entry.id &&
                          item.language === language
                      )}
                    >
                      {language}
                    </option>
                  ))}
                </select>
              </div>

              {errors.language && (
                <p className="new-pledge-error">
                  {errors.language}
                </p>
              )}
            </div>

            <div className="new-pledge-form-field new-pledge-editor-field">
              <label>
                Pledge Statement / Declaration{" "}
                <span className="new-pledge-required">*</span>
              </label>

              <RichTextEditor
                value={entry.pledgeStatement}
                onChange={(value) =>
                  handleStatementChange(entry.id, value)
                }
                placeholder={
                  entry.language
                    ? `Enter pledge statement in ${entry.language}...`
                    : "Select a language and enter pledge statement..."
                }
              />

              <div className="new-pledge-character-count">
                {getPlainText(entry.pledgeStatement).length}/2000
              </div>

              {errors.pledgeStatement && (
                <p className="new-pledge-error">
                  {errors.pledgeStatement}
                </p>
              )}

              <div className="new-pledge-help-text">
                The actual text citizens will read and commit to
                during the ceremony (Max 2000 characters).
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* ADD LANGUAGE BUTTON */}
      <div className="new-pledge-add-language">
        <button
          type="button"
          onClick={handleAddLanguage}
        >
          + Add Language
        </button>
      </div>
    </section>
  );
}