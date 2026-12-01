
"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

import { usePledge } from "./createnewpledge/PledgeContext";
import {
  displayToggleItems,
  useStep3,
} from "./Step3Context";
import PledgePreview from "./PledgePreview";

import "./createnewpledge/createnewpledge.css";
import "./step2/step2.css";
import "./step3.css";

const steps = [
  "Basic Information",
  "Pledge Content Details",
  "Availability & Duration",
  "Pledge Eligibility",
  "Participation Settings",
  "Verification & Notifications",
  "Pledge Experience",
  "Display & Visibility",
  "Certificate Settings",
];

const noopSubscribe = () => () => {};
const getFormattedPledgeDate = () => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, "0");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${day} ${months[now.getMonth()]} ${now.getFullYear()}`;
};
const getEmptyDateSnapshot = () => "";

const Display = () => {
  const router = useRouter();
  const {
    bannerImage: step1Banner,
    setBannerImage: setSharedBannerImage,
    pledgeTitle,
  } = usePledge();

  const {
    bannerImage,
    setBannerImage,
    settings,
    handleToggle,
    targetPledgeCount,
    certificateMode,
    setCertificateMode,
    certificateTitle,
    setCertificateTitle,
    signatoryName,
    setSignatoryName,
    signatoryDesignation,
    setSignatoryDesignation,
    certificateContent,
    handleCertificateContent,
  } = useStep3();

  const [isPreview, setIsPreview] = useState(false);
  const [showCertificatePreview, setShowCertificatePreview] = useState(false);
  const [isPreviewUpdated, setIsPreviewUpdated] = useState(false);
  const [prevSignatoryName, setPrevSignatoryName] = useState(signatoryName);
  const [prevSignatoryDesignation, setPrevSignatoryDesignation] = useState(
    signatoryDesignation
  );
  const [draftSignatoryName, setDraftSignatoryName] = useState(signatoryName);
  const [draftSignatoryDesignation, setDraftSignatoryDesignation] = useState(
    signatoryDesignation
  );

  if (signatoryName !== prevSignatoryName) {
    setPrevSignatoryName(signatoryName);
    setDraftSignatoryName(signatoryName);
  }

  if (signatoryDesignation !== prevSignatoryDesignation) {
    setPrevSignatoryDesignation(signatoryDesignation);
    setDraftSignatoryDesignation(signatoryDesignation);
  }

  // Banner upload state
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Certificate Template State
  const [certificateTemplate, setCertificateTemplate] =
    useState<File | null>(null);

  const templateImageUrl = useMemo(() => {
    if (
      certificateMode === "template" &&
      certificateTemplate &&
      certificateTemplate.type.startsWith("image/")
    ) {
      return URL.createObjectURL(certificateTemplate);
    }
    return "";
  }, [certificateMode, certificateTemplate]);

  useEffect(() => {
    return () => {
      if (templateImageUrl) {
        URL.revokeObjectURL(templateImageUrl);
      }
    };
  }, [templateImageUrl]);

  const formattedPledgeDate = useSyncExternalStore(
    noopSubscribe,
    getFormattedPledgeDate,
    getEmptyDateSnapshot
  );

  const { headingTitle, subtitleBadge } = useMemo(() => {
    const trimmed = certificateTitle.trim();
    if (!trimmed) {
      return { headingTitle: "CERTIFICATE", subtitleBadge: "OF RECOGNITION" };
    }
    if (/^certificate\s+/i.test(trimmed)) {
      const rest = trimmed.replace(/^certificate\s+/i, "").trim();
      return {
        headingTitle: "CERTIFICATE",
        subtitleBadge: (rest || "OF RECOGNITION").toUpperCase(),
      };
    }
    return {
      headingTitle: trimmed.toUpperCase(),
      subtitleBadge: "OF RECOGNITION",
    };
  }, [certificateTitle]);

  const activeBanner = step1Banner || bannerImage || "";

  // Banner Upload
  const handleBannerUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Image size should not exceed 1MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSharedBannerImage(reader.result);
        setBannerImage("");
      }
    };
    reader.readAsDataURL(file);

    // Same image can be selected again
    e.target.value = "";
  };

  // Remove Banner
  const handleRemoveBanner = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setSharedBannerImage(null);
    setBannerImage("");

    if (bannerInputRef.current) {
      bannerInputRef.current.value = "";
    }
  };

  // Certificate Template Upload
  const handleTemplateUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Only PDF and JPEG files are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Template size should not exceed 5MB.");
      e.target.value = "";
      return;
    }

    setCertificateTemplate(file);
  };

  // Update Certificate Settings
  const handleCertificateUpdate = () => {
    setSignatoryName(draftSignatoryName.trim());
    setSignatoryDesignation(draftSignatoryDesignation.trim());
    setIsPreviewUpdated(true);
  };

  if (isPreview) {
    return (
      <PledgePreview
        onBack={() => {
          setIsPreview(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <div className="new-pledge-page">

      {/* TOP HEADER */}

      <div className="new-pledge-header">
        <div>
          <h1>Create New Pledge</h1>

          <p>
            Configure step-by-step metadata, rules, target demographics
            and certification
          </p>
        </div>

        <div className="new-pledge-step-badge">
          Step 3 of 3: Display & Visibility
        </div>
      </div>

      {/* IMAGE BANNER */}

      <div
        className={`step2-banner${activeBanner ? " has-image" : ""}`}
        role="button"
        tabIndex={0}
        aria-label="Upload banner image"
        onClick={() => bannerInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            bannerInputRef.current?.click();
          }
        }}
        style={{
          cursor: "pointer",
          position: "relative",
        }}
      >
        {activeBanner && (
          <img
            src={activeBanner}
            alt="Pledge banner preview"
            className="step2-banner-img"
          />
        )}
        {activeBanner && (
          <button
            type="button"
            aria-label="Remove banner image"
            onClick={handleRemoveBanner}
            style={{
              position: "absolute",
              top: "12px",
              left: "12px",
              width: "32px",
              height: "32px",
              border: "none",
              borderRadius: "50%",
              background: "#ffffff",
              color: "#e53935",
              fontSize: "25px",
              fontWeight: 600,
              lineHeight: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              zIndex: 5,
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.2)",
            }}
          >
            ×
          </button>
        )}

        <div
          className="step2-banner-camera"
          style={{ pointerEvents: "none" }}
        >
          <img
            alt=""
            className="h-6 w-6"
            aria-hidden="true"
            src="data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none'%3e%3cpath d='M21 6h-3.17L16 4h-6v2h5.12l1.83 2H21v12H5v-9H3v9c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2ZM8 14a5 5 0 1 0 10 0 5 5 0 0 0-10 0Zm5-3a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM5 6h3V4H5V1H3v3H0v2h3v3h2V6Z' fill='white'/%3e%3c/svg%3e"
          />
        </div>

        <input
          ref={bannerInputRef}
          type="file"
          accept="image/*"
          onClick={(e) => e.stopPropagation()}
          onChange={handleBannerUpload}
          hidden
        />

        {!activeBanner && (
          <h2>Upload Image | Max 1MB</h2>
        )}
      </div>

      {/* MAIN CONTENT */}

      <div className="new-pledge-content">

        <div className="new-pledge-body-layout">

          {/* LEFT SIDEBAR */}

          <div className="new-pledge-sidebar-wrapper">

            <div className="new-pledge-back">
              <button
                type="button"
                className="new-pledge-back-btn"
                onClick={() => router.back()}
              >
                <span>←</span>
                Go Back to step 2
              </button>
            </div>

            <aside className="new-pledge-sidebar">

              <h5>FORM PROGRESS</h5>

              <div className="new-pledge-progress-list">

                {steps.map((step, index) => (
                  <div
                    key={step}
                    className={`new-pledge-progress-item ${
                      index === 6 || index === 7 || index === 8
                        ? "active"
                        : ""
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

          </div>

          {/* RIGHT SIDE CONTENT */}

          <main className="new-pledge-form-content">

            {/* DISPLAY & VISIBILITY */}

            <div className="ux4g-card ux4g-o-hidden ux4g-card-solid ux4g-card-vertical display-visibility-card">

              <div className="ux4g-card-header">
                <h2 className="display-section-title">
                  Display & Visibility
                </h2>
              </div>

              <div className="ux4g-card-body">

                <div className="display-toggle-grid">

                  {displayToggleItems.map((item) => (
                    <div
                      className="display-toggle-item"
                      key={item.key}
                    >

                      <div className="display-toggle-content">
                        <h5>{item.title}</h5>
                        <p>{item.description}</p>
                      </div>

                      <button
                        type="button"
                        className={`display-toggle ${
                          settings[item.key] ? "active" : ""
                        }`}
                        onClick={() => handleToggle(item.key)}
                        aria-label={item.title}
                        aria-pressed={settings[item.key]}
                      >
                        <span className="display-toggle-circle"></span>
                      </button>

                    </div>
                  ))}

                </div>

              </div>
            </div>

            {/* CERTIFICATE SETTINGS */}

            <div className="ux4g-card ux4g-o-hidden ux4g-card-solid ux4g-card-vertical certificate-settings-card">

              <div className="ux4g-card-header">
                <h2 className="display-section-title">
                  Certificate Settings
                </h2>
              </div>

              <div className="ux4g-card-body">

                {/* GENERATE CERTIFICATE TOGGLE */}

                <div className="certificate-toggle-item">

                  <div className="display-toggle-content">
                    <h5>Generate Pledge Certificate</h5>

                    <p>
                      Provide a secure downloadable PDF credential to
                      participants instantly
                    </p>
                  </div>

                  <button
                    type="button"
                    className={`display-toggle ${
                      settings.certificate ? "active" : ""
                    }`}
                    onClick={() => handleToggle("certificate")}
                    aria-label="Generate Pledge Certificate"
                    aria-pressed={settings.certificate}
                  >
                    <span className="display-toggle-circle"></span>
                  </button>

                </div>

                {/* CERTIFICATE GENERATION FORM */}

                {settings.certificate && (

                  <div className="certificate-generation-form">

                    {/* CERTIFICATE GENERATION */}

                    <div className="certificate-field-group">

                      <label className="certificate-label">
                        Certificate Generation
                      </label>

                      <div className="certificate-radio-group">

                        <label className="certificate-radio-option">
                          <input
                            type="radio"
                            name="certificateMode"
                            checked={certificateMode === "default"}
                            onChange={() =>
                              setCertificateMode("default")
                            }
                          />
                          <span>Default</span>
                        </label>

                        <label className="certificate-radio-option">
                          <input
                            type="radio"
                            name="certificateMode"
                            checked={certificateMode === "template"}
                            onChange={() =>
                              setCertificateMode("template")
                            }
                          />
                          <span>Template</span>
                        </label>

                      </div>

                    </div>

                    {/* CERTIFICATE TEMPLATE / STYLE */}

                    {certificateMode === "template" && (
                      <div className="certificate-template-section">

                        <label className="certificate-label">
                          Certificate Template / Style
                        </label>

                        <label className="certificate-template-upload">

                          <input
                            type="file"
                            accept=".pdf,.jpeg,.jpg,application/pdf,image/jpeg"
                            onChange={handleTemplateUpload}
                            hidden
                          />

                          <div className="certificate-template-upload-content">

                            <p className="certificate-template-format">
                              Supported Formats: pdf, jpeg
                            </p>

                            <div className="certificate-template-upload-action">

                              <span className="certificate-upload-icon">
                                <svg
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M12 16V4M12 4L7 9M12 4L17 9M5 16V20H19V16"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </span>

                              <span>
                                {certificateTemplate
                                  ? certificateTemplate.name
                                  : "Upload Template"}
                              </span>

                            </div>

                          </div>

                        </label>

                        <p className="certificate-template-note">
                          Max 5MB. Your file is the background.
                          Position the participant details in the editor
                          below; only the first PDF page is used.
                        </p>

                      </div>
                    )}

                    {/* CERTIFICATE TITLE */}

                    <div className="certificate-field-group">

                      <label
                        htmlFor="certificateTitle"
                        className="certificate-label"
                      >
                        Certificate Title <span className="required">*</span>
                      </label>

                      <input
                        id="certificateTitle"
                        type="text"
                        className="certificate-input"
                        placeholder="e.g. Certificate of Commitment"
                        value={certificateTitle}
                        onChange={(e) =>
                          setCertificateTitle(e.target.value)
                        }
                      />

                    </div>

                    {/* SIGNATORY DETAILS */}

                    <div className="certificate-two-column">

                      <div className="certificate-field-group">

                        <label
                          htmlFor="signatoryName"
                          className="certificate-label"
                        >
                          Signatory Name{" "}
                          <span className="optional">(Optional)</span>
                        </label>

                        <input
                          id="signatoryName"
                          type="text"
                          className="certificate-input"
                          placeholder="e.g. Shri Rajesh Kumar"
                          value={draftSignatoryName}
                          onChange={(e) => {
                            setDraftSignatoryName(e.target.value);
                            setIsPreviewUpdated(false);
                          }}
                        />

                      </div>

                      <div className="certificate-field-group">

                        <label
                          htmlFor="signatoryDesignation"
                          className="certificate-label"
                        >
                          Signatory Designation{" "}
                          <span className="optional">(Optional)</span>
                        </label>

                        <input
                          id="signatoryDesignation"
                          type="text"
                          className="certificate-input"
                          placeholder="e.g. Joint Secretary, Ministry of Youth Affairs"
                          value={draftSignatoryDesignation}
                          onChange={(e) => {
                            setDraftSignatoryDesignation(e.target.value);
                            setIsPreviewUpdated(false);
                          }}
                        />

                      </div>

                    </div>

                    {/* CERTIFICATE CONTENT INCLUSIONS */}

                    <div className="certificate-field-group">

                      <label className="certificate-label">
                        Certificate Content Inclusions
                      </label>

                      <div className="certificate-checkbox-group">

                        <label className="certificate-checkbox-option">
                          <input
                            type="checkbox"
                            checked={certificateContent.participantName}
                            onChange={() =>
                              handleCertificateContent("participantName")
                            }
                          />
                          <span>Include Participant Name</span>
                        </label>

                        <label className="certificate-checkbox-option">
                          <input
                            type="checkbox"
                            checked={certificateContent.pledgeDate}
                            onChange={() =>
                              handleCertificateContent("pledgeDate")
                            }
                          />
                          <span>Include Pledge Date</span>
                        </label>

                        <label className="certificate-checkbox-option">
                          <input
                            type="checkbox"
                            checked={certificateContent.verificationId}
                            onChange={() =>
                              handleCertificateContent("verificationId")
                            }
                          />
                          <span>
                            Include Unique Pledge Verification ID
                          </span>
                        </label>

                      </div>

                    </div>

                    {/* UPDATE BUTTON */}

                    <div className="certificate-update-action">

                      {isPreviewUpdated && (
                        <span
                          className="certificate-preview-updated"
                          role="status"
                        >
                          Preview updated.
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={handleCertificateUpdate}
                      >
                        Update
                      </button>

                    </div>

                    {/* CERTIFICATE PREVIEW */}

                    <div className="certificate-preview-section">

                      <h5>Certificate Preview</h5>

                      <button
                        type="button"
                        className={`certificate-preview-toggle ${
                          showCertificatePreview ? "active" : ""
                        }`}
                        onClick={() =>
                          setShowCertificatePreview((prev) => !prev)
                        }
                        aria-label="Certificate Preview"
                        aria-pressed={showCertificatePreview}
                      >
                        <span></span>
                      </button>

                    </div>

                    {showCertificatePreview && (
                      <div className="certificate-preview-wrapper">
                        <div
                          className={`certificate-preview-card${
                            templateImageUrl ? " has-template-bg" : ""
                          }`}
                          style={
                            templateImageUrl
                              ? {
                                  backgroundImage: `url(${templateImageUrl})`,
                                  backgroundSize: "cover",
                                  backgroundPosition: "center",
                                }
                              : undefined
                          }
                        >
                          {/* TOP LOGOS */}
                          <div className="certificate-logos-row">
                            {/* MY Bharat Logo */}
                            <div
                              className="certificate-logo-mybharat"
                              aria-label="MY Bharat"
                            >
                              <img
                                src="/images/mybharat-logo.png"
                                alt="MY Bharat Logo"
                                className="certificate-mybharat-img"
                              />
                            </div>

                            <span
                              className="certificate-logo-divider"
                              aria-hidden="true"
                            />

                            {/* Ministry of Youth Affairs and Sports */}
                            <div
                              className="certificate-logo-ministry"
                              aria-label="Ministry of Youth Affairs and Sports"
                            >
                              <img
                                src="/images/ministry-emblem-logo.png"
                                alt="Ministry of Youth Affairs and Sports Emblem"
                                className="certificate-ministry-img"
                              />
                            </div>
                          </div>

                          {/* TITLE & SUBTITLE */}
                          <h2 className="certificate-main-heading">
                            {headingTitle}
                          </h2>
                          <div className="certificate-subtitle-ribbon">
                            {subtitleBadge}
                          </div>

                          {/* CONGRATULATIONS */}
                          <p className="certificate-congrats-text">
                            CONGRATULATIONS
                          </p>

                          {/* PARTICIPANT NAME & BODY */}
                          <div className="certificate-recipient-block">
                            <p className="certificate-recipient-name">
                              Aishwarya singh
                            </p>
                            <div className="certificate-dotted-line" />
                            <p className="certificate-body-text">
                              For successfully registering on{" "}
                              <span className="certificate-pledge-name">
                                {pledgeTitle.trim() || "pledge title"}
                              </span>{" "}
                              and taking
                              <br />a stride towards Viksit Bharat
                            </p>
                          </div>

                          {/* FOOTER METADATA & SIGNATORY */}
                          <div className="certificate-footer-meta">
                            <div className="certificate-meta-left">
                              <p>
                                Pledge Date:{" "}
                                <strong>{formattedPledgeDate}</strong>
                              </p>
                              <p>
                                Certificate ID:{" "}
                                <strong>PLEDGE-2026-001234</strong>
                              </p>
                            </div>

                            <div className="certificate-meta-right">
                              <p className="certificate-signatory-name">
                                {signatoryName.trim() || "signatory name"}
                              </p>
                              <p className="certificate-signatory-role">
                                {signatoryDesignation.trim() ||
                                  "signatory designation"}
                              </p>
                            </div>
                          </div>

                          {/* BOTTOM GEOMETRIC BORDER */}
                          <div
                            className="certificate-bottom-border"
                            aria-hidden="true"
                          >
                            <svg
                              viewBox="0 0 800 56"
                              preserveAspectRatio="none"
                              className="certificate-bottom-svg"
                            >
                              {/* Arch 1: Teal */}
                              <path
                                d="M0 56 A46 46 0 0 1 92 56 L72 56 A26 26 0 0 0 20 56 Z"
                                fill="#10A39B"
                              />
                              {/* Arm + Pink Arch 2 + Yellow Diamond */}
                              <path
                                d="M98 22 L134 56 L112 56 L86 31 Z"
                                fill="#EB3E78"
                              />
                              <polygon
                                points="154,4 162,12 154,20 146,12"
                                fill="#F5C52B"
                              />
                              <path
                                d="M138 56 A46 46 0 0 1 230 56 L210 56 A26 26 0 0 0 158 56 Z"
                                fill="#3D1278"
                              />
                              {/* Teal Arch 3 + Pink Diamond */}
                              <polygon
                                points="246,4 254,12 246,20 238,12"
                                fill="#EB3E78"
                              />
                              <path
                                d="M236 56 L272 22 L284 31 L258 56 Z"
                                fill="#10A39B"
                              />
                              <path
                                d="M276 56 A46 46 0 0 1 368 56 L348 56 A26 26 0 0 0 296 56 Z"
                                fill="#EB3E78"
                              />
                              {/* Purple Arch 4 + Teal Diamond */}
                              <path
                                d="M374 22 L410 56 L388 56 L362 31 Z"
                                fill="#3D1278"
                              />
                              <polygon
                                points="428,4 436,12 428,20 420,12"
                                fill="#10A39B"
                              />
                              <path
                                d="M416 56 A46 46 0 0 1 508 56 L488 56 A26 26 0 0 0 436 56 Z"
                                fill="#3D1278"
                              />
                              {/* Yellow Arch 5 */}
                              <path
                                d="M512 56 A46 46 0 0 1 604 56 L584 56 A26 26 0 0 0 532 56 Z"
                                fill="#F5C52B"
                              />
                              {/* Pink Arm + Purple Diamond */}
                              <path
                                d="M610 56 L646 22 L658 31 L632 56 Z"
                                fill="#EB3E78"
                              />
                              <polygon
                                points="668,4 676,12 668,20 660,12"
                                fill="#3D1278"
                              />
                              {/* Teal Arch 6 */}
                              <path
                                d="M668 56 A46 46 0 0 1 760 56 L740 56 A26 26 0 0 0 688 56 Z"
                                fill="#10A39B"
                              />
                              {/* Right edge accent */}
                              <path
                                d="M766 22 L800 56 L778 56 L754 31 Z"
                                fill="#10A39B"
                              />
                            </svg>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                )}

              </div>
            </div>

            {/* FOOTER BUTTONS */}

            <div className="display-footer-actions">

              <button
                type="button"
                className="ux4g-btn ux4g-btn-secondary"
                onClick={() => router.back()}
              >
                Go Back
              </button>

              <button
                type="button"
                className="ux4g-btn ux4g-btn-primary"
                onClick={() => {
                  console.log("Display Settings:", {
                    ...settings,
                    targetPledgeCount,
                    bannerImage: activeBanner,
                    certificateMode,
                    certificateTemplate,
                    certificateTitle,
                    signatoryName,
                    signatoryDesignation,
                    certificateContent,
                  });

                  setIsPreview(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Preview
              </button>

            </div>

          </main>

        </div>
      </div>
    </div>
  );
};

export default Display;
