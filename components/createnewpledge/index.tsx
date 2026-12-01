
"use client";

import { ArrowLeft } from "lucide-react";

import "./createnewpledge.css";

import { usePledge } from "./PledgeContext";
import CreateNewPledgeSidebar from "./CreateNewPledgeSidebar";
import CreateNewPledgeBanner from "./CreateNewPledgeBanner";
import BasicInformationSection from "./BasicInformationSection";
import PledgeContentSection from "./PledgeContentSection";

interface CreateNewPledgeProps {
  onBack: () => void;
}

function CreateNewPledgeContent({
  onBack,
}: CreateNewPledgeProps) {
  const {
    pledgeTitle,
    setPledgeTitle,
    pledgeImage,
    pledgeInputRef,
    imageErrors,
    handleImageUpload,
    handleRemovePledge,
    errors,
    clearError,
    handleNext,
  } = usePledge();

  const openPledgeImagePicker = () => {
    pledgeInputRef.current?.click();
  };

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
          Step 1 of 3: Basic Info & Content
        </div>
      </div>

      {/* IMAGE BANNER */}
      <CreateNewPledgeBanner />

      {/* MAIN CONTENT */}
      <div className="new-pledge-content">

        {/* BACK BUTTON */}
        <div className="new-pledge-back">
          <button
            type="button"
            className="new-pledge-back-btn"
            onClick={onBack}
          >
            <ArrowLeft size={20} />
            Go Back
          </button>
        </div>

        {/* TITLE AND THUMBNAIL */}
        <div className="new-pledge-title-section">

          <div className="new-pledge-image-box">

            {/* HIDDEN FILE INPUT */}
            <input
              type="file"
              accept="image/*"
              ref={pledgeInputRef}
              hidden
              onChange={(e) =>
                handleImageUpload(e, "pledge")
              }
            />

            {/* IMAGE UPLOAD BOX */}
            <div
              className="new-pledge-image-placeholder"
              onClick={openPledgeImagePicker}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openPledgeImagePicker();
                }
              }}
              aria-label="Upload pledge image"
            >
              {pledgeImage ? (
                <img
                  src={pledgeImage}
                  alt="Pledge Preview"
                  className="new-pledge-image-preview"
                />
              ) : (
                <svg
                  className="image-placeholder-icon"
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <g id="photo_size_select_actual">
                    <path
                      d="M56 8H8C5.33333 8 2.66667 10.6667 2.66667 13.3333V50.6667C2.66667 53.6 5.06667 56 8 56H56C58.6667 56 61.3333 53.3333 61.3333 50.6667V13.3333C61.3333 10.6667 58.6667 8 56 8ZM56 50.4533C55.9467 50.5333 55.84 50.6133 55.7867 50.6667H8V13.5467L8.21333 13.3333H55.76C55.84 13.3867 55.92 13.4933 55.9733 13.5467V50.4533H56ZM29.3333 41.36L22.6667 33.3333L13.3333 45.3333H50.6667L38.6667 29.3333L29.3333 41.36Z"
                      fill="#DDDDDD"
                    />
                  </g>
                </svg>
              )}
            </div>

            {/* PLEDGE CAMERA BUTTON */}
            <button
              type="button"
              className="new-pledge-camera-btn"
              onClick={openPledgeImagePicker}
              aria-label="Upload pledge image"
            >
              <svg
                className="pledge-camera-icon"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M21 6H17.83L16 4H10V6H15.12L16.95 8H21V20H5V11H3V20C3 21.1 3.9 22 5 22H21C22.1 22 23 21.1 23 20V8C23 6.9 22.1 6 21 6ZM8 14C8 16.76 10.24 19 13 19C15.76 19 18 16.76 18 14C18 11.24 15.76 9 13 9C10.24 9 8 11.24 8 14ZM13 11C14.65 11 16 12.35 16 14C16 15.65 14.65 17 13 17C11.35 17 10 15.65 10 14C10 12.35 11.35 11 13 11ZM5 6H8V4H5V1H3V4H0V6H3V9H5V6Z"
                  fill="white"
                />
              </svg>
            </button>

            {/* REMOVE PLEDGE IMAGE */}
            {pledgeImage && (
              <button
                type="button"
                className="new-pledge-remove-pledge"
                onClick={handleRemovePledge}
                aria-label="Remove pledge image"
                title="Remove image"
              >
                &times;
              </button>
            )}

            {/* IMAGE ERROR */}
            {imageErrors.pledge && (
              <p className="new-pledge-error new-pledge-image-error">
                {imageErrors.pledge}
              </p>
            )}
          </div>

          {/* PLEDGE TITLE */}
          <div className="new-pledge-title-input-area">

            <div className="ux4g-input-container ux4g-input-l">
              <div className="ux4g-input">
                <input
                  className="ux4g-input-input"
                  id="pledgeTitle"
                  placeholder="Pledge Title"
                  type="text"
                  maxLength={200}
                  value={pledgeTitle}
                  onChange={(e) => {
                    setPledgeTitle(e.target.value);
                    clearError("pledgeTitle");
                  }}
                />
              </div>
            </div>

            <div className="new-pledge-title-count">
              {pledgeTitle.length}/200
            </div>

            {errors.pledgeTitle && (
              <p className="new-pledge-error">
                {errors.pledgeTitle}
              </p>
            )}
          </div>
        </div>

        {/* BODY LAYOUT */}
        <div className="new-pledge-body-layout">

          <CreateNewPledgeSidebar />

          <main className="new-pledge-form-content">
            <BasicInformationSection />
            <PledgeContentSection />
          </main>
        </div>

        {/* BOTTOM ACTION BUTTONS */}
        <div className="new-pledge-bottom-actions">

          <button
            type="button"
            className="new-pledge-cancel-btn"
            onClick={onBack}
          >
            Cancel Creation
          </button>

          <button
            type="button"
            className="new-pledge-next-btn"
            onClick={handleNext}
          >
            Next
          </button>

        </div>
      </div>
    </div>
  );
}

export default function CreateNewPledge({
  onBack,
}: CreateNewPledgeProps) {
  return <CreateNewPledgeContent onBack={onBack} />;
}
