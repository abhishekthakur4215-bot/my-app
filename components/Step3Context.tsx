"use client";

import React, {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

export interface DisplaySettings {
  totalPledge: boolean;
  participantList: boolean;
  stateMetrics: boolean;
  targetCount: boolean;
  featurePledge: boolean;
  socialSharing: boolean;
  certificate: boolean;
}

export interface CertificateContent {
  participantName: boolean;
  pledgeDate: boolean;
  verificationId: boolean;
}

export type DisplaySettingKey = keyof DisplaySettings;
export type CertificateContentKey = keyof CertificateContent;

export const displayToggleItems: {
  key: DisplaySettingKey;
  title: string;
  description: string;
}[] = [
  {
    key: "totalPledge",
    title: "Show Total Pledge Count",
    description: "Public counter of total commitments",
  },
  {
    key: "featurePledge",
    title: "Feature this Pledge",
    description: "Promote heavily on MY Bharat landing portal",
  },
  {
    key: "socialSharing",
    title: "Enable Social Sharing",
    description: "Enable Social Sharing",
  },
];

const initialSettings: DisplaySettings = {
  totalPledge: true,
  participantList: false,
  stateMetrics: false,
  targetCount: false,
  featurePledge: false,
  socialSharing: true,
  certificate: false,
};

const initialCertificateContent: CertificateContent = {
  participantName: false,
  pledgeDate: false,
  verificationId: false,
};

interface Step3ContextType {
  bannerImage: string;
  setBannerImage: (url: string) => void;
  settings: DisplaySettings;
  handleToggle: (name: DisplaySettingKey) => void;
  targetPledgeCount: string;
  setTargetPledgeCount: (value: string) => void;
  certificateMode: "default" | "template";
  setCertificateMode: (mode: "default" | "template") => void;
  certificateTitle: string;
  setCertificateTitle: (value: string) => void;
  signatoryName: string;
  setSignatoryName: (value: string) => void;
  signatoryDesignation: string;
  setSignatoryDesignation: (value: string) => void;
  certificateContent: CertificateContent;
  handleCertificateContent: (name: CertificateContentKey) => void;
  loadStep3Data: (payload: {
    bannerImage?: string;
    settings?: Partial<DisplaySettings>;
    targetPledgeCount?: string;
    certificateMode?: "default" | "template";
    certificateTitle?: string;
    signatoryName?: string;
    signatoryDesignation?: string;
    certificateContent?: Partial<CertificateContent>;
  }) => void;
  resetStep3: () => void;
}

const Step3Context = createContext<Step3ContextType | undefined>(undefined);

export function Step3Provider({ children }: { children: ReactNode }) {
  const [bannerImage, setBannerImage] = useState("");
  const [settings, setSettings] = useState<DisplaySettings>(initialSettings);
  const [targetPledgeCount, setTargetPledgeCount] = useState("");
  const [certificateMode, setCertificateMode] = useState<"default" | "template">(
    "default"
  );
  const [certificateTitle, setCertificateTitle] = useState("");
  const [signatoryName, setSignatoryName] = useState("");
  const [signatoryDesignation, setSignatoryDesignation] = useState("");
  const [certificateContent, setCertificateContent] =
    useState<CertificateContent>(initialCertificateContent);

  const handleToggle = (name: DisplaySettingKey) => {
    setSettings((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleCertificateContent = (name: CertificateContentKey) => {
    setCertificateContent((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const loadStep3Data = (payload: {
    bannerImage?: string;
    settings?: Partial<DisplaySettings>;
    targetPledgeCount?: string;
    certificateMode?: "default" | "template";
    certificateTitle?: string;
    signatoryName?: string;
    signatoryDesignation?: string;
    certificateContent?: Partial<CertificateContent>;
  }) => {
    setBannerImage(payload.bannerImage || "");
    setSettings({ ...initialSettings, ...(payload.settings || {}) });
    setTargetPledgeCount(payload.targetPledgeCount || "");
    setCertificateMode(payload.certificateMode || "default");
    setCertificateTitle(payload.certificateTitle || "");
    setSignatoryName(payload.signatoryName || "");
    setSignatoryDesignation(payload.signatoryDesignation || "");
    setCertificateContent({
      ...initialCertificateContent,
      ...(payload.certificateContent || {}),
    });
  };

  const resetStep3 = () => {
    setBannerImage("");
    setSettings(initialSettings);
    setTargetPledgeCount("");
    setCertificateMode("default");
    setCertificateTitle("");
    setSignatoryName("");
    setSignatoryDesignation("");
    setCertificateContent(initialCertificateContent);
  };

  return (
    <Step3Context.Provider
      value={{
        bannerImage,
        setBannerImage,
        settings,
        handleToggle,
        targetPledgeCount,
        setTargetPledgeCount,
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
        loadStep3Data,
        resetStep3,
      }}
    >
      {children}
    </Step3Context.Provider>
  );
}

export function useStep3() {
  const context = useContext(Step3Context);
  if (!context) {
    throw new Error("useStep3 must be used inside Step3Provider");
  }
  return context;
}
