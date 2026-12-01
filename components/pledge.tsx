"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowLeft, CalendarDays } from "lucide-react";

import CreateNewPledge from "./createnewpledge";
import { usePledge } from "./createnewpledge/PledgeContext";
import { useStep2 } from "./step2/Step2Context";
import { useStep3 } from "./Step3Context";
import PledgePreview, {
  CUSTOM_PLEDGES_STORAGE_KEY,
  CUSTOM_PLEDGES_UPDATED_EVENT,
} from "./PledgePreview";
import type { FullPledgeRecord } from "./pledgeTypes";

const tabNames = [
  "Ongoing",
  "Upcoming",
  "All",
  "Past",
  "Draft",
  "Archived",
  "Cancelled",
];

const subscribeStorage = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener(CUSTOM_PLEDGES_UPDATED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CUSTOM_PLEDGES_UPDATED_EVENT, callback);
  };
};

const getCustomPledgesSnapshot = () => {
  try {
    return localStorage.getItem(CUSTOM_PLEDGES_STORAGE_KEY) || "[]";
  } catch {
    return "[]";
  }
};

const Pledge = () => {
  const router = useRouter();
  const { isCreating, setIsCreating, loadPledgeData, resetPledge } =
    usePledge();
  const { loadStep2Data, resetStep2 } = useStep2();
  const { loadStep3Data, resetStep3 } = useStep3();

  const [activeTab, setActiveTab] = useState("Ongoing");
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedPledge, setSelectedPledge] =
    useState<FullPledgeRecord | null>(null);

  const customPledgesRaw = useSyncExternalStore(
    subscribeStorage,
    getCustomPledgesSnapshot,
    () => "[]"
  );

  const customPledges = useMemo<FullPledgeRecord[]>(() => {
    try {
      const parsed = JSON.parse(customPledgesRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [customPledgesRaw]);

  const allPledges = customPledges;

  const tabs = useMemo(
    () =>
      tabNames.map((name) => ({
        name,
        count:
          name === "All"
            ? allPledges.length
            : allPledges.filter((item) => item.status === name).length,
      })),
    [allPledges]
  );

  const formatDate = (date: string) => {
    if (!date) return "-";

    const [year, month, day] = date.split("-");

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    return `${Number(day)} ${months[Number(month) - 1]}, ${year}`;
  };

  const filteredPledges = useMemo(() => {
    return allPledges.filter((pledge) => {
      const matchesSearch = pledge.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesTab =
        activeTab === "All" || pledge.status === activeTab;

      const matchesStart =
        !startDate || pledge.fromDate >= startDate;

      const matchesEnd =
        !endDate || pledge.toDate <= endDate;

      return matchesSearch && matchesTab && matchesStart && matchesEnd;
    });
  }, [allPledges, search, activeTab, startDate, endDate]);

  const handleEditPledge = (pledge: FullPledgeRecord) => {
    loadPledgeData({
      editingPledgeId: pledge.id,
      pledgeTitle: pledge.title,
      category: pledge.category,
      aboutPledge: pledge.aboutPledge,
      instructions: pledge.instructions,
      bannerImage: pledge.image || null,
      pledgeImage: pledge.thumbnailImage || null,
      languageEntries: pledge.languageEntries,
    });

    loadStep2Data({
      availability: pledge.availability || "fixed",
      startDate: pledge.startDate || pledge.fromDate || "",
      endDate: pledge.endDate || pledge.toDate || "",
      startTime: pledge.startTime || "",
      endTime: pledge.endTime || "",
      minAge: pledge.minAge || "",
      maxAge: pledge.maxAge || "",
      gender: pledge.gender || "All Genders",
      education: pledge.education || "All Educational Levels",
      editorLanguage: pledge.editorLanguage || "",
      coverage: pledge.coverage || "panIndia",
      selectedState: pledge.selectedState || "",
      selectedDistrict: pledge.selectedDistrict || "",
      participant:
        pledge.participant === "all" ? "all" : "registered",
      buttonLabel: pledge.buttonLabel || "I Pledge",
      postMessage: pledge.postMessage || "Thank you for taking a Pledge",
      sendEmail: pledge.sendEmail ?? false,
      sendSMS: pledge.sendSMS ?? false,
      emailSubject: pledge.emailSubject || "",
      emailBody: pledge.emailBody || "",
      mobileSubject: pledge.mobileSubject || "",
      mobileBody: pledge.mobileBody || "",
    });

    loadStep3Data({
      bannerImage: "",
      settings: pledge.displaySettings,
      targetPledgeCount: pledge.targetPledgeCount || "",
      certificateMode: pledge.certificateMode || "default",
      certificateTitle: pledge.certificateTitle || "",
      signatoryName: pledge.signatoryName || "",
      signatoryDesignation: pledge.signatoryDesignation || "",
      certificateContent: pledge.certificateContent,
    });

    setSelectedPledge(null);
    setIsCreating(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Show Pledge Detail View when a card is clicked
  if (selectedPledge) {
    return (
      <PledgePreview
        mode="detail"
        pledge={selectedPledge}
        onBack={() => {
          setSelectedPledge(null);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onEdit={handleEditPledge}
      />
    );
  }

  // Show Create New Pledge component
  if (isCreating) {
    return (
      <CreateNewPledge
        onBack={() => setIsCreating(false)}
      />
    );
  }

  return (
    <div className="pledge-page">

      {/* Header */}
      <div className="pledge-header">
        <h1>Pledge</h1>
      </div>

      {/* Search Section */}
      <div className="pledge-search-container">

        <div className="pledge-search-field">
          <label>Pledge Name</label>
          <input
            type="text"
            placeholder="Search.."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="pledge-date-field">
          <label>Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="pledge-date-field">
          <label>End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <button className="pledge-search-btn" type="button">
          <Search size={20} />
        </button>

      </div>

      {/* Main Content */}
      <div className="pledge-content">

        {/* Top Actions */}
        <div className="pledge-top-actions">

          <button
            className="pledge-back-btn"
            onClick={() => router.back()}
          >
            <ArrowLeft size={20} />
            Go Back
          </button>

          <button
            className="ux4g-btn-primary pledge-create-btn"
            onClick={() => {
              resetPledge();
              resetStep2();
              resetStep3();
              setIsCreating(true);
            }}
          >
            Create Pledge
          </button>

        </div>

        {/* Tabs */}
        <div className="pledge-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              className={`pledge-tab ${
                activeTab === tab.name ? "active" : ""
              }`}
              onClick={() => setActiveTab(tab.name)}
            >
              {tab.name}({tab.count})
            </button>
          ))}
        </div>

        {/* Pledge Cards */}
        <div className="pledge-card-grid">

          {filteredPledges.map((pledge) => {
            const cardImage = pledge.image || pledge.thumbnailImage || "";

            return (
            <div
              key={pledge.id}
              role="button"
              tabIndex={0}
              className="ux4g-card ux4g-o-hidden ux4g-card-solid ux4g-card-vertical pledge-card"
              onClick={() => {
                setSelectedPledge(pledge);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedPledge(pledge);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
            >

              {/* Card Image */}
              <div className="ux4g-card-header ux4g-pb-none">
                <div className="ux4g-card-header-img ux4g-radius-l">

                  {cardImage ? (
                    <img
                      alt={pledge.title}
                      className="ux4g-radius-l ux4g-card-header-image"
                      src={cardImage}
                    />
                  ) : (
                    <div className="pledge-image-placeholder"></div>
                  )}

                </div>
              </div>

              {/* Card Body */}
              <div className="ux4g-card-body ux4g-d-flex ux4g-gap-x-m">

                <div className="ux4g-card-body-inner ux4g-flex-1">

                  <div className="pledge-card-title">
                    {pledge.title}
                  </div>

                  <div className="pledge-card-divider"></div>

                  <div className="pledge-date-details">

                    <div className="pledge-date-icon">
                      <CalendarDays size={19} />
                    </div>

                    <div className="pledge-date-item">
                      <span>From Date</span>
                      <strong>{formatDate(pledge.fromDate)}</strong>
                    </div>

                    <div className="pledge-date-item">
                      <span>To Date</span>
                      <strong>{formatDate(pledge.toDate)}</strong>
                    </div>

                  </div>

                </div>
              </div>

              <div className="ux4g-card-footer"></div>

            </div>
            );
          })}

          {filteredPledges.length === 0 && (
            <div className="pledge-empty">
              No Pledges Found
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default Pledge;
