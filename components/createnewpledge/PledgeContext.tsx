"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";
import { getPlainText } from "./helpers";

export interface LanguageEntry {
  id: number;
  language: string;
  pledgeStatement: string;
}

interface PledgeContextType {
  pledgeTitle: string;
  setPledgeTitle: (value: string) => void;

  aboutPledge: string;
  setAboutPledge: (value: string) => void;

  instructions: string;
  setInstructions: (value: string) => void;

  category: string;
  setCategory: (value: string) => void;

  bannerImage: string | null;
  setBannerImage: (value: string | null) => void;
  pledgeImage: string | null;
  editingPledgeId: number | null;
  setEditingPledgeId: (id: number | null) => void;

  imageErrors: {
    banner: string;
    pledge: string;
  };

  bannerInputRef: React.RefObject<HTMLInputElement | null>;
  pledgeInputRef: React.RefObject<HTMLInputElement | null>;

  handleImageUpload: (
    e: ChangeEvent<HTMLInputElement>,
    type: "banner" | "pledge"
  ) => void;

  handleRemoveBanner: () => void;
  handleRemovePledge: () => void;

  languageEntries: LanguageEntry[];

  handleLanguageChange: (
    id: number,
    value: string
  ) => void;

  handleStatementChange: (
    id: number,
    value: string
  ) => void;

  handleAddLanguage: () => void;
  handleDeleteLanguage: (id: number) => void;

  errors: {
    pledgeTitle: string;
    category: string;
    aboutPledge: string;
    language: string;
    pledgeStatement: string;
  };

  clearError: (
    field: keyof PledgeContextType["errors"]
  ) => void;

  handleNext: () => void;
  isCreating: boolean;
  setIsCreating: (value: boolean) => void;
  loadPledgeData: (payload: {
    editingPledgeId?: number | null;
    pledgeTitle?: string;
    category?: string;
    aboutPledge?: string;
    instructions?: string;
    bannerImage?: string | null;
    pledgeImage?: string | null;
    languageEntries?: LanguageEntry[];
  }) => void;
  resetPledge: () => void;
}

const PledgeContext = createContext<PledgeContextType | undefined>(
  undefined
);

export function PledgeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const [isCreating, setIsCreating] = useState(false);
  const [editingPledgeId, setEditingPledgeId] = useState<number | null>(null);
  const [pledgeTitle, setPledgeTitle] = useState("");
  const [aboutPledge, setAboutPledge] = useState("");
  const [instructions, setInstructions] = useState("");
  const [category, setCategory] = useState("");

  const [bannerImage, setBannerImage] = useState<string | null>(null);
  const [pledgeImage, setPledgeImage] = useState<string | null>(null);

  const bannerInputRef = useRef<HTMLInputElement>(null);
  const pledgeInputRef = useRef<HTMLInputElement>(null);

  const [imageErrors, setImageErrors] = useState({
    banner: "",
    pledge: "",
  });

  const [languageEntries, setLanguageEntries] = useState<
    LanguageEntry[]
  >([
    {
      id: 1,
      language: "",
      pledgeStatement: "",
    },
  ]);

  const [errors, setErrors] = useState({
    pledgeTitle: "",
    category: "",
    aboutPledge: "",
    language: "",
    pledgeStatement: "",
  });

  const clearError = (
    field: keyof typeof errors
  ) => {
    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const handleImageUpload = (
    e: ChangeEvent<HTMLInputElement>,
    type: "banner" | "pledge"
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageErrors((prev) => ({
        ...prev,
        [type]: "Please select a valid image.",
      }));

      e.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      setImageErrors((prev) => ({
        ...prev,
        [type]: "Image size must be less than 1MB.",
      }));

      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        if (type === "banner") {
          setBannerImage(reader.result);
        } else {
          setPledgeImage(reader.result);
        }
      }
    };
    reader.readAsDataURL(file);

    setImageErrors((prev) => ({
      ...prev,
      [type]: "",
    }));

    e.target.value = "";
  };

  const handleRemoveBanner = () => {
    setBannerImage(null);

    setImageErrors((prev) => ({
      ...prev,
      banner: "",
    }));
  };

  const handleRemovePledge = () => {
    setPledgeImage(null);

    setImageErrors((prev) => ({
      ...prev,
      pledge: "",
    }));
  };

  const handleLanguageChange = (
    id: number,
    selectedValue: string
  ) => {
    setLanguageEntries((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? { ...entry, language: selectedValue }
          : entry
      )
    );

    clearError("language");
  };

  const handleStatementChange = (
    id: number,
    value: string
  ) => {
    setLanguageEntries((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? { ...entry, pledgeStatement: value }
          : entry
      )
    );

    clearError("pledgeStatement");
  };

  const handleAddLanguage = () => {
    const lastEntry =
      languageEntries[languageEntries.length - 1];

    if (!lastEntry || !lastEntry.language) {
      setErrors((prev) => ({
        ...prev,
        language:
          "Please select a language before adding another.",
      }));

      return;
    }

    const selectedLanguages = languageEntries
      .map((entry) => entry.language)
      .filter(Boolean);

    if (
      new Set(selectedLanguages).size !==
      selectedLanguages.length
    ) {
      setErrors((prev) => ({
        ...prev,
        language: "Please select a different language.",
      }));

      return;
    }

    setLanguageEntries((prev) => [
      ...prev,
      {
        id: Date.now(),
        language: "",
        pledgeStatement: "",
      },
    ]);

    clearError("language");
  };

  const handleDeleteLanguage = (id: number) => {
    setLanguageEntries((prev) =>
      prev.filter((entry) => entry.id !== id)
    );

    clearError("language");
    clearError("pledgeStatement");
  };

  const handleNext = () => {
    const newErrors = {
      pledgeTitle: "",
      category: "",
      aboutPledge: "",
      language: "",
      pledgeStatement: "",
    };

    if (!pledgeTitle.trim()) {
      newErrors.pledgeTitle =
        "Enter a pledge title of up to 200 characters.";
    }

    if (!category) {
      newErrors.category =
        "Please select a pledge category.";
    }

    if (!getPlainText(aboutPledge).trim()) {
      newErrors.aboutPledge =
        "About the pledge is required.";
    }

    const hasEmptyLanguage = languageEntries.some(
      (entry) => !entry.language.trim()
    );

    if (hasEmptyLanguage) {
      newErrors.language =
        "Please select a language for every section.";
    }

    const hasEmptyStatement = languageEntries.some(
      (entry) =>
        !getPlainText(entry.pledgeStatement).trim()
    );

    if (hasEmptyStatement) {
      newErrors.pledgeStatement =
        "Pledge statement is required for every language.";
    }

    const selectedLanguages = languageEntries
      .map((entry) => entry.language)
      .filter(Boolean);

    if (
      selectedLanguages.length !==
      new Set(selectedLanguages).size
    ) {
      newErrors.language =
        "Duplicate languages are not allowed.";
    }

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some(
      (error) => error !== ""
    );

    if (hasErrors) return;

    console.log("Pledge Form Data:", {
      pledgeTitle,
      category,
      aboutPledge,
      instructions,
      bannerImage,
      pledgeImage,
      languages: languageEntries,
    });

    router.push("/step2");
  };

  const loadPledgeData = (payload: {
    editingPledgeId?: number | null;
    pledgeTitle?: string;
    category?: string;
    aboutPledge?: string;
    instructions?: string;
    bannerImage?: string | null;
    pledgeImage?: string | null;
    languageEntries?: LanguageEntry[];
  }) => {
    setEditingPledgeId(payload.editingPledgeId ?? null);
    setPledgeTitle(payload.pledgeTitle || "");
    setCategory(payload.category || "");
    setAboutPledge(payload.aboutPledge || "");
    setInstructions(payload.instructions || "");
    setBannerImage(payload.bannerImage || null);
    setPledgeImage(payload.pledgeImage || null);
    setLanguageEntries(
      payload.languageEntries && payload.languageEntries.length > 0
        ? payload.languageEntries
        : [{ id: 1, language: "", pledgeStatement: "" }]
    );
    setErrors({
      pledgeTitle: "",
      category: "",
      aboutPledge: "",
      language: "",
      pledgeStatement: "",
    });
  };

  const resetPledge = () => {
    setIsCreating(false);
    setEditingPledgeId(null);
    setPledgeTitle("");
    setAboutPledge("");
    setInstructions("");
    setCategory("");
    handleRemoveBanner();
    handleRemovePledge();
    setLanguageEntries([
      {
        id: 1,
        language: "",
        pledgeStatement: "",
      },
    ]);
    setErrors({
      pledgeTitle: "",
      category: "",
      aboutPledge: "",
      language: "",
      pledgeStatement: "",
    });
  };

  return (
    <PledgeContext.Provider
      value={{
        pledgeTitle,
        setPledgeTitle,
        aboutPledge,
        setAboutPledge,
        instructions,
        setInstructions,
        category,
        setCategory,
        bannerImage,
        setBannerImage,
        pledgeImage,
        editingPledgeId,
        setEditingPledgeId,
        imageErrors,
        bannerInputRef,
        pledgeInputRef,
        handleImageUpload,
        handleRemoveBanner,
        handleRemovePledge,
        languageEntries,
        handleLanguageChange,
        handleStatementChange,
        handleAddLanguage,
        handleDeleteLanguage,
        errors,
        clearError,
        handleNext,
        isCreating,
        setIsCreating,
        loadPledgeData,
        resetPledge,
      }}
    >
      {children}
    </PledgeContext.Provider>
  );
}

export function usePledge() {
  const context = useContext(PledgeContext);

  if (!context) {
    throw new Error(
      "usePledge must be used inside PledgeProvider"
    );
  }

  return context;
}