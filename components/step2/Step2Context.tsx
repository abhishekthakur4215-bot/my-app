
"use client";

import React, {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface Step2Data {
  availability: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;

  minAge: string;
  maxAge: string;
  gender: string;
  education: string;
  editorLanguage: string;

  coverage: string;
  selectedState: string[];
  selectedDistrict: string[];

  participant: string;
  buttonLabel: string;
  postMessage: string;

  sendEmail: boolean;
  sendSMS: boolean;

  emailSubject: string;
  emailBody: string;
  mobileSubject: string;
  mobileBody: string;
}

// Old single state/district data is also supported
type Step2Payload = Omit<
  Partial<Step2Data>,
  "selectedState" | "selectedDistrict"
> & {
  selectedState?: string | string[];
  selectedDistrict?: string | string[];
};

interface Step2ContextType {
  data: Step2Data;
  errors: Record<string, string>;

  setField: (
    field: keyof Step2Data,
    value: string | boolean | string[]
  ) => void;

  clearError: (field: string) => void;

  formatText: (
    field: "postMessage" | "emailBody" | "mobileBody",
    format: "bold" | "italic" | "link"
  ) => void;

  handleStateChange: (value: string) => void;
  handleAvailabilityChange: (value: string) => void;
  handleCoverageChange: (value: string) => void;
  handleEmailToggle: () => void;
  handleSMSToggle: () => void;
  handleSave: () => void;
  loadStep2Data: (payload: Step2Payload) => void;
  resetStep2: () => void;
}

const Step2Context = createContext<
  Step2ContextType | undefined
>(undefined);

// INITIAL DATA
const getInitialData = (): Step2Data => ({
  availability: "fixed",
  startDate: "",
  endDate: "",
  startTime: "",
  endTime: "",

  minAge: "",
  maxAge: "",
  gender: "All Genders",
  education: "All Educational Levels",
  editorLanguage: "",

  coverage: "selected",
  selectedState: [],
  selectedDistrict: [],

  participant: "registered",
  buttonLabel: "I Pledge",
  postMessage: "Thank you for taking a Pledge",

  sendEmail: true,
  sendSMS: true,

  emailSubject: "",
  emailBody: "",
  mobileSubject: "",
  mobileBody: "",
});

export const Step2Provider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [data, setData] = useState<Step2Data>(getInitialData);

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  // SET FIELD
  const setField = (
    field: keyof Step2Data,
    value: string | boolean | string[]
  ) => {
    setData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // CLEAR ERROR
  const clearError = (field: string) => {
    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  // MULTIPLE STATE SELECTION
  const handleStateChange = (value: string) => {
    setData((prev) => {
      const isSelected = prev.selectedState.includes(value);

      const updatedStates = isSelected
        ? prev.selectedState.filter(
            (state) => state !== value
          )
        : [...prev.selectedState, value];

      return {
        ...prev,
        selectedState: updatedStates,
        selectedDistrict: [],
      };
    });

    clearError("selectedState");
  };

  // AVAILABILITY CHANGE
  const handleAvailabilityChange = (value: string) => {
    setField("availability", value);

    setErrors((prev) => ({
      ...prev,
      startDate: "",
      endDate: "",
    }));
  };

  // COVERAGE CHANGE
  const handleCoverageChange = (value: string) => {
    setData((prev) => ({
      ...prev,
      coverage: value,

      ...(value === "panIndia"
        ? {
            selectedState: [],
            selectedDistrict: [],
          }
        : {}),
    }));

    if (value === "panIndia") {
      clearError("selectedState");
    }
  };

  // EMAIL TOGGLE
  const handleEmailToggle = () => {
    setData((prev) => ({
      ...prev,
      sendEmail: !prev.sendEmail,
    }));

    setErrors((prev) => ({
      ...prev,
      emailSubject: "",
      emailBody: "",
    }));
  };

  // SMS TOGGLE
  const handleSMSToggle = () => {
    setData((prev) => ({
      ...prev,
      sendSMS: !prev.sendSMS,
    }));

    setErrors((prev) => ({
      ...prev,
      mobileSubject: "",
      mobileBody: "",
    }));
  };

  // TEXT FORMATTING
  const formatText = (
    field: "postMessage" | "emailBody" | "mobileBody",
    format: "bold" | "italic" | "link"
  ) => {
    const textarea = document.getElementById(
      field
    ) as HTMLTextAreaElement | null;

    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    if (start === end) {
      alert("Please select some text first.");
      return;
    }

    const selectedText = textarea.value.slice(start, end);

    let formattedText = "";

    if (format === "bold") {
      formattedText = `**${selectedText}**`;
    } else if (format === "italic") {
      formattedText = `*${selectedText}*`;
    } else {
      const url = window.prompt("Enter URL:");

      if (!url) return;

      formattedText = `[${selectedText}](${url})`;
    }

    const updatedText =
      textarea.value.slice(0, start) +
      formattedText +
      textarea.value.slice(end);

    setField(field, updatedText);
    clearError(field);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start,
        start + formattedText.length
      );
    });
  };

  // FORM VALIDATION
  const handleSave = () => {
    const newErrors: Record<string, string> = {};

    if (data.availability === "fixed") {
      if (!data.startDate) {
        newErrors.startDate = "Start date is required";
      }

      if (!data.endDate) {
        newErrors.endDate = "End date is required";
      } else if (
        data.startDate &&
        data.endDate < data.startDate
      ) {
        newErrors.endDate =
          "End date cannot be earlier than start date";
      }
    }

    // STATE VALIDATION
    if (
      data.coverage === "selected" &&
      data.selectedState.length === 0
    ) {
      newErrors.selectedState =
        "Select at least one state/UT";
    }

    if (!data.postMessage.trim()) {
      newErrors.postMessage =
        "Post-Pledge message is required";
    }

    if (data.sendEmail) {
      if (!data.emailSubject.trim()) {
        newErrors.emailSubject =
          "Email subject line is required";
      }

      if (!data.emailBody.trim()) {
        newErrors.emailBody =
          "Email body template is required";
      }
    }

    if (data.sendSMS) {
      if (!data.mobileSubject.trim()) {
        newErrors.mobileSubject =
          "Mobile subject line is required";
      }

      if (!data.mobileBody.trim()) {
        newErrors.mobileBody =
          "Mobile body is required";
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    console.log("Step 2 Data:", data);

    alert("Step 2 details saved successfully!");
  };

  // LOAD EXISTING DATA (EDIT MODE)
  const loadStep2Data = (payload: Step2Payload) => {
    const selectedStates = Array.isArray(
      payload.selectedState
    )
      ? payload.selectedState
      : payload.selectedState
        ? [payload.selectedState]
        : [];

    const selectedDistricts = Array.isArray(
      payload.selectedDistrict
    )
      ? payload.selectedDistrict
      : payload.selectedDistrict
        ? [payload.selectedDistrict]
        : [];

    setData({
      availability: payload.availability || "fixed",
      startDate: payload.startDate || "",
      endDate: payload.endDate || "",
      startTime: payload.startTime || "",
      endTime: payload.endTime || "",

      minAge: payload.minAge || "",
      maxAge: payload.maxAge || "",
      gender: payload.gender || "All Genders",
      education:
        payload.education || "All Educational Levels",
      editorLanguage: payload.editorLanguage || "",

      coverage: payload.coverage || "selected",
      selectedState: selectedStates,
      selectedDistrict: selectedDistricts,

      participant: payload.participant || "registered",
      buttonLabel: payload.buttonLabel || "I Pledge",
      postMessage:
        payload.postMessage || "Thank you for taking a Pledge",

      sendEmail: payload.sendEmail ?? true,
      sendSMS: payload.sendSMS ?? true,

      emailSubject: payload.emailSubject || "",
      emailBody: payload.emailBody || "",
      mobileSubject: payload.mobileSubject || "",
      mobileBody: payload.mobileBody || "",
    });

    setErrors({});
  };

  // RESET STEP 2
  const resetStep2 = () => {
    setData(getInitialData());
    setErrors({});
  };

  return (
    <Step2Context.Provider
      value={{
        data,
        errors,
        setField,
        clearError,
        formatText,
        handleStateChange,
        handleAvailabilityChange,
        handleCoverageChange,
        handleEmailToggle,
        handleSMSToggle,
        handleSave,
        loadStep2Data,
        resetStep2,
      }}
    >
      {children}
    </Step2Context.Provider>
  );
};

export const useStep2 = () => {
  const context = useContext(Step2Context);

  if (!context) {
    throw new Error(
      "useStep2 must be used inside Step2Provider"
    );
  }

  return context;
};
