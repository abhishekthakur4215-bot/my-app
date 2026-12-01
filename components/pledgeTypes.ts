import type { LanguageEntry } from "./createnewpledge/PledgeContext";
import type {
  CertificateContent,
  DisplaySettings,
} from "./Step3Context";

export interface FullPledgeRecord {
  id: number;
  title: string;
  url: string;
  image: string;
  thumbnailImage?: string;
  fromDate: string;
  toDate: string;
  status: string;

  // Step 1
  category?: string;
  aboutPledge?: string;
  instructions?: string;
  languageEntries?: LanguageEntry[];

  // Step 2
  availability?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  minAge?: string;
  maxAge?: string;
  gender?: string;
  education?: string;
  editorLanguage?: string;
  coverage?: string;
  selectedState?: string | string[];
  selectedDistrict?: string | string[];
  participant?: string;
  buttonLabel?: string;
  postMessage?: string;
  sendEmail?: boolean;
  sendSMS?: boolean;
  emailSubject?: string;
  emailBody?: string;
  mobileSubject?: string;
  mobileBody?: string;

  // Step 3
  displaySettings?: DisplaySettings;
  targetPledgeCount?: string;
  certificateMode?: "default" | "template";
  certificateTemplateName?: string;
  certificateTitle?: string;
  signatoryName?: string;
  signatoryDesignation?: string;
  certificateContent?: CertificateContent;
}
