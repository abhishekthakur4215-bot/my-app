
"use client";

import { useStep2 } from "./Step2Context";

const NotificationsSection = () => {
  const {
    data,
    errors,
    setField,
    clearError,
    formatText,
    handleEmailToggle,
    handleSMSToggle,
  } = useStep2();

  return (
    <section className="step2-card step2-notifications-card">
      <h2>Notifications</h2>
      <div className="step2-divider" />

      <h3 className="step2-notification-heading">
        Outbound Communications
      </h3>

      {/* EMAIL TOGGLE */}
      <div className="step2-notification-toggle-row">
        <div className="step2-notification-toggle-info">
          <strong>Send Confirmation Email</strong>
          <p>
            Trigger an automatic receipt of commitment with
            digital pledge badge
          </p>
        </div>

        <button
  type="button"
  className={`step2-toggle ${data.sendEmail ? "active" : ""}`}
  onClick={handleEmailToggle}
  onKeyDown={(e) => e.preventDefault()}
  aria-label="Toggle confirmation email"
  aria-pressed={data.sendEmail}
>
  <span />
</button>
      </div>

      {/* SMS TOGGLE */}
      <div className="step2-notification-toggle-row">
        <div className="step2-notification-toggle-info">
          <strong>Send SMS Notification</strong>
          <p>
            Send instant confirmation SMS through national gateway
          </p>
        </div>

     <button
  type="button"
  className={`step2-toggle ${data.sendSMS ? "active" : ""}`}
  onClick={handleSMSToggle}
  onKeyDown={(e) => e.preventDefault()}
  aria-label="Toggle SMS notification"
  aria-pressed={data.sendSMS}
>
  <span />
</button>
      </div>

      <div className="step2-divider" />

      {/* EMAIL FIELDS */}
      {data.sendEmail && (
        <>
          <div className="step2-field">
            <label>
              Email Subject Line <span className="step2-required">*</span>
            </label>

            <input
              type="text"
              value={data.emailSubject}
              onChange={(e) => {
                setField("emailSubject", e.target.value);
                clearError("emailSubject");
              }}
              placeholder="Enter email subject"
            />

            {errors.emailSubject && (
              <p className="step2-error">{errors.emailSubject}</p>
            )}
          </div>

          <div className="step2-field">
            <label>
              Email Body Template <span className="step2-required">*</span>
            </label>

            <div className="step2-notification-editor">
              <div className="step2-notification-toolbar">
                <button
                  type="button"
                  className="step2-format-action step2-format-bold"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => formatText("emailBody", "bold")}
                >
                  Bold
                </button>

                <button
                  type="button"
                  className="step2-format-action step2-format-italic"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => formatText("emailBody", "italic")}
                >
                  Italic
                </button>

                <button
                  type="button"
                  className="step2-format-action step2-format-link"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => formatText("emailBody", "link")}
                >
                  Link
                </button>
              </div>

              <textarea
                id="emailBody"
                rows={5}
                value={data.emailBody}
                onChange={(e) => {
                  setField("emailBody", e.target.value);
                  clearError("emailBody");
                }}
                placeholder="Enter email body template"
              />
            </div>

            {errors.emailBody && (
              <p className="step2-error">{errors.emailBody}</p>
            )}
          </div>
        </>
      )}

      {/* SMS FIELDS */}
      {data.sendSMS && (
        <>
          <div className="step2-divider" />

          <div className="step2-field">
            <label>
              Mobile Subject Line <span className="step2-required">*</span>
            </label>

            <input
              type="text"
              value={data.mobileSubject}
              onChange={(e) => {
                setField("mobileSubject", e.target.value);
                clearError("mobileSubject");
              }}
              placeholder="Enter mobile subject line"
            />

            {errors.mobileSubject && (
              <p className="step2-error">{errors.mobileSubject}</p>
            )}
          </div>

          <div className="step2-field">
            <label>
              Mobile Body Template <span className="step2-required">*</span>
            </label>

            <div className="step2-notification-editor">
              <div className="step2-notification-toolbar">
                <button
                  type="button"
                  className="step2-format-action step2-format-bold"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => formatText("mobileBody", "bold")}
                >
                  Bold
                </button>

                <button
                  type="button"
                  className="step2-format-action step2-format-italic"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => formatText("mobileBody", "italic")}
                >
                  Italic
                </button>

                <button
                  type="button"
                  className="step2-format-action step2-format-link"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => formatText("mobileBody", "link")}
                >
                  Link
                </button>
              </div>

              <textarea
                id="mobileBody"
                rows={5}
                maxLength={200}
                value={data.mobileBody}
                onChange={(e) => {
                  setField("mobileBody", e.target.value);
                  clearError("mobileBody");
                }}
                placeholder="Enter mobile body template"
              />
            </div>

            {errors.mobileBody && (
              <p className="step2-error">{errors.mobileBody}</p>
            )}

            <div className="step2-character-count">
              {data.mobileBody.length}/200
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default NotificationsSection;
