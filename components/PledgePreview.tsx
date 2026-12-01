"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";

import { usePledge } from "./createnewpledge/PledgeContext";
import { getPlainText } from "./createnewpledge/helpers";
import { useStep2 } from "./step2/Step2Context";
import { displayToggleItems, useStep3 } from "./Step3Context";
import type { FullPledgeRecord } from "./pledgeTypes";
import "./pledgePreview.css";

export const CUSTOM_PLEDGES_STORAGE_KEY = "my_bharat_custom_pledges_v1";
export const CUSTOM_PLEDGES_UPDATED_EVENT = "my_bharat_custom_pledges_updated";

interface PledgePreviewProps {
  mode?: "preview" | "detail";
  pledge?: FullPledgeRecord;
  onBack: () => void;
  onEdit?: (pledge: FullPledgeRecord) => void;
}

const ALLOWED_TAGS = new Set([
  "B",
  "STRONG",
  "I",
  "EM",
  "U",
  "BR",
  "P",
  "DIV",
  "SPAN",
  "A",
  "UL",
  "OL",
  "LI",
]);

function sanitizeRichHtml(html: string): string {
  if (!html || typeof window === "undefined") return "";

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  const sanitizeNode = (node: Node): void => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        if (!ALLOWED_TAGS.has(el.tagName)) {
          const textNode = doc.createTextNode(el.textContent || "");
          node.replaceChild(textNode, el);
          continue;
        }

        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase();
          if (el.tagName === "A" && name === "href") {
            const val = attr.value.trim();
            if (!/^https?:\/\//i.test(val)) {
              el.removeAttribute(attr.name);
            } else {
              el.setAttribute("target", "_blank");
              el.setAttribute("rel", "noopener noreferrer");
            }
          } else {
            el.removeAttribute(attr.name);
          }
        }
        sanitizeNode(el);
      } else if (child.nodeType !== Node.TEXT_NODE) {
        node.removeChild(child);
      }
    }
  };

  sanitizeNode(doc.body);
  return doc.body.innerHTML;
}

function RichContent({
  html,
  className = "pledge-preview-rich-text",
}: {
  html: string;
  className?: string;
}) {
  const plain = getPlainText(html).trim();
  const safeHtml = useMemo(() => sanitizeRichHtml(html), [html]);

  if (!plain) {
    return <p className="preview-value-text">-</p>;
  }

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: safeHtml || plain }}
    />
  );
}

function formatPreviewDate(dateStr?: string): string {
  if (!dateStr) return "-";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;

  const [year, month, day] = dateStr.split("-");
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
  const monthLabel = months[Number(month) - 1] || month;
  return `${Number(day)} ${monthLabel}, ${year.slice(-2)}`;
}

function formatPreviewTime(timeStr?: string): string {
  if (!timeStr) return "-";
  if (/am|pm/i.test(timeStr)) return timeStr;
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) return timeStr;

  let hour = Number(match[1]);
  const minute = match[2];
  const suffix = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${String(hour).padStart(2, "0")}:${minute} ${suffix}`;
}

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function formatCertificateDate(date = new Date()): string {
  const day = String(date.getDate()).padStart(2, "0");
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
  return `${day} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function parseCertificateHeading(certTitle: string): {
  headingTitle: string;
  subtitleBadge: string;
} {
  const trimmed = certTitle.trim();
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
}

function buildPdfFromJpeg(
  jpegBytes: Uint8Array,
  pixelWidth: number,
  pixelHeight: number,
  pageWidthPt: number,
  pageHeightPt: number
): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let byteOffset = 0;

  const pushText = (str: string) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  const offsets: number[] = [0];
  const contentStream = `q\n${pageWidthPt} 0 0 ${pageHeightPt} 0 0 cm\n/Im0 Do\nQ\n`;

  pushText("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");

  offsets.push(byteOffset);
  pushText("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n");

  offsets.push(byteOffset);
  pushText("2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n");

  offsets.push(byteOffset);
  pushText(
    `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt} ${pageHeightPt}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >> endobj\n`
  );

  offsets.push(byteOffset);
  pushText(
    `4 0 obj << /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushText("\nendstream\nendobj\n");

  offsets.push(byteOffset);
  pushText(
    `5 0 obj << /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  const xrefStart = byteOffset;
  pushText(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (let i = 1; i < offsets.length; i++) {
    pushText(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  pushText(
    `trailer << /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  const pdfBytes = new Uint8Array(byteOffset);
  let cursor = 0;
  for (const chunk of chunks) {
    pdfBytes.set(chunk, cursor);
    cursor += chunk.length;
  }

  return new Blob([pdfBytes], { type: "application/pdf" });
}

function downloadFallbackTextPdf(
  fileName: string,
  certTitle: string,
  pledgeTitle: string,
  signatoryName: string,
  signatoryDesignation: string
) {
  const lines = [
    { text: certTitle || "CERTIFICATE OF RECOGNITION", size: 22, y: 700 },
    { text: "CONGRATULATIONS", size: 15, y: 660 },
    { text: "Aishwarya singh", size: 16, y: 620 },
    {
      text: `For successfully registering on ${pledgeTitle || "pledge title"} and taking a stride towards Viksit Bharat`,
      size: 12,
      y: 585,
    },
    { text: `Pledge Date: ${formatCertificateDate()}`, size: 11, y: 520 },
    { text: "Certificate ID: PLEDGE-2026-001234", size: 11, y: 500 },
    { text: signatoryName || "signatory name", size: 11, y: 460 },
    { text: signatoryDesignation || "signatory designation", size: 10, y: 444 },
  ];

  const streamCommands = lines
    .map(
      (line) =>
        `BT /F1 ${line.size} Tf 72 ${line.y} Td (${escapePdfText(line.text)}) Tj ET`
    )
    .join("\n");

  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
    `4 0 obj << /Length ${streamCommands.length} >> stream\n${streamCommands}\nendstream endobj\n`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function loadCertificateLogo(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function downloadCertificatePdf(
  fileName: string,
  certTitle: string,
  pledgeTitle: string,
  signatoryName: string,
  signatoryDesignation: string
) {
  const [myBharatLogo, ministryLogo] = await Promise.all([
    loadCertificateLogo("/images/mybharat-logo.png"),
    loadCertificateLogo("/images/ministry-emblem-logo.png"),
  ]);

  const W = 1600;
  const H = 980;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    downloadFallbackTextPdf(
      fileName,
      certTitle,
      pledgeTitle,
      signatoryName,
      signatoryDesignation
    );
    return;
  }

  // White background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Subtle chevron watermark pattern
  ctx.strokeStyle = "#f1f3f6";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  const stepX = 48;
  const stepY = 22;
  for (let y = -stepY; y <= H + stepY; y += stepY) {
    for (let x = 0; x < W; x += stepX) {
      ctx.moveTo(x, y + 9);
      ctx.lineTo(x + stepX / 2, y);
      ctx.lineTo(x + stepX, y + 9);
    }
  }
  ctx.stroke();

  // Subtle border
  ctx.strokeStyle = "#d1d5db";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, W - 2, H - 2);

  // --- TOP LOGOS ---
  const myBharatW = 310;
  const myBharatH = 146;
  const ministryW = 260;
  const ministryH = 139;
  const dividerGapLeft = 18;
  const dividerGapRight = 26;
  const totalLogosW =
    myBharatW + dividerGapLeft + 2 + dividerGapRight + ministryW;
  const logosStartX = (W - totalLogosW) / 2;

  if (myBharatLogo) {
    ctx.drawImage(myBharatLogo, logosStartX, 44, myBharatW, myBharatH);
  }

  const dividerX = logosStartX + myBharatW + dividerGapLeft;
  ctx.strokeStyle = "#4b5563";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(dividerX, 58);
  ctx.lineTo(dividerX, 168);
  ctx.stroke();

  if (ministryLogo) {
    ctx.drawImage(
      ministryLogo,
      dividerX + 2 + dividerGapRight,
      48,
      ministryW,
      ministryH
    );
  }

  // --- TITLE & YELLOW RIBBON ---
  const { headingTitle, subtitleBadge } = parseCertificateHeading(certTitle);
  ctx.textAlign = "center";
  ctx.fillStyle = "#18181b";
  ctx.font = "800 72px 'Segoe UI', Arial, sans-serif";
  ctx.fillText(headingTitle, W / 2, 304);

  ctx.font = "700 24px 'Segoe UI', Arial, sans-serif";
  const badgeWidth = Math.max(300, ctx.measureText(subtitleBadge).width + 56);
  const badgeX = (W - badgeWidth) / 2;
  const badgeY = 324;
  ctx.fillStyle = "#f5c52b";
  ctx.fillRect(badgeX, badgeY, badgeWidth, 42);

  ctx.fillStyle = "#18181b";
  ctx.fillText(subtitleBadge, W / 2, badgeY + 30);

  // --- CONGRATULATIONS ---
  ctx.fillStyle = "#b8326a";
  ctx.font = "700 30px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("CONGRATULATIONS", W / 2, 444);

  // --- PARTICIPANT NAME & DOTTED LINE ---
  ctx.fillStyle = "#b84a1c";
  ctx.font = "600 36px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Aishwarya singh", W / 2, 608);

  ctx.save();
  ctx.strokeStyle = "#4b5563";
  ctx.lineWidth = 2;
  ctx.setLineDash([2.5, 5]);
  ctx.beginPath();
  ctx.moveTo(340, 636);
  ctx.lineTo(1260, 636);
  ctx.stroke();
  ctx.restore();

  // --- BODY DESCRIPTION ---
  const prefixText = "For successfully registering on ";
  const pledgeText = pledgeTitle.trim() || "pledge title";
  const suffixText = " and taking a stride towards Viksit Bharat";

  ctx.font = "400 24px 'Segoe UI', Arial, sans-serif";
  const prefixW = ctx.measureText(prefixText).width;
  const suffixW = ctx.measureText(suffixText).width;
  ctx.font = "600 24px 'Segoe UI', Arial, sans-serif";
  const pledgeW = ctx.measureText(pledgeText).width;

  const totalBodyW = prefixW + pledgeW + suffixW;
  if (totalBodyW <= 1340) {
    let cursorX = (W - totalBodyW) / 2;
    ctx.textAlign = "left";
    ctx.fillStyle = "#1f2937";
    ctx.font = "400 24px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(prefixText, cursorX, 682);
    cursorX += prefixW;

    ctx.fillStyle = "#b84a1c";
    ctx.font = "600 24px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(pledgeText, cursorX, 682);
    cursorX += pledgeW;

    ctx.fillStyle = "#1f2937";
    ctx.font = "400 24px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(suffixText, cursorX, 682);
  } else {
    const line1W = prefixW + pledgeW;
    let cursorX = (W - line1W) / 2;
    ctx.textAlign = "left";
    ctx.fillStyle = "#1f2937";
    ctx.font = "400 24px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(prefixText, cursorX, 678);
    cursorX += prefixW;

    ctx.fillStyle = "#b84a1c";
    ctx.font = "600 24px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(pledgeText, cursorX, 678);

    ctx.textAlign = "center";
    ctx.fillStyle = "#1f2937";
    ctx.font = "400 24px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(suffixText.trim(), W / 2, 714);
  }

  // --- FOOTER METADATA & SIGNATORY ---
  const dateText = formatCertificateDate();
  ctx.textAlign = "left";
  ctx.font = "400 20px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "#374151";
  const dateLabel = "Pledge Date: ";
  ctx.fillText(dateLabel, 104, 892);
  ctx.font = "700 20px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "#111827";
  ctx.fillText(dateText, 104 + ctx.measureText(dateLabel).width, 892);

  ctx.font = "400 20px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "#374151";
  const idLabel = "Certificate ID: ";
  ctx.fillText(idLabel, 104, 924);
  ctx.font = "700 20px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "#111827";
  ctx.fillText(
    "PLEDGE-2026-001234",
    104 + ctx.measureText(idLabel).width,
    924
  );

  ctx.textAlign = "right";
  ctx.font = "700 21px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "#111827";
  ctx.fillText(signatoryName.trim() || "signatory name", W - 104, 892);

  ctx.font = "400 20px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "#4b5563";
  ctx.fillText(
    signatoryDesignation.trim() || "signatory designation",
    W - 104,
    924
  );

  // Convert canvas to JPEG and embed into PDF
  const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
  const base64 = dataUrl.split(",")[1];
  const binaryStr = atob(base64);
  const jpegBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    jpegBytes[i] = binaryStr.charCodeAt(i);
  }

  const blob = buildPdfFromJpeg(jpegBytes, W, H, 800, 490);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function PledgePreview({
  mode = "preview",
  pledge,
  onBack,
  onEdit,
}: PledgePreviewProps) {
  const router = useRouter();
  const {
    pledgeTitle: ctxTitle,
    category: ctxCategory,
    aboutPledge: ctxAbout,
    instructions: ctxInstructions,
    bannerImage: ctxStep1Banner,
    pledgeImage: ctxPledgeImage,
    editingPledgeId,
    languageEntries: ctxLanguageEntries,
    setIsCreating,
    resetPledge,
  } = usePledge();

  const { data: ctxStep2Data, resetStep2 } = useStep2();

  const {
    bannerImage: ctxStep3Banner,
    settings: ctxSettings,
    targetPledgeCount: ctxTargetPledgeCount,
    certificateMode: ctxCertificateMode,
    certificateTitle: ctxCertificateTitle,
    signatoryName: ctxSignatoryName,
    signatoryDesignation: ctxSignatoryDesignation,
    certificateContent: ctxCertificateContent,
    resetStep3,
  } = useStep3();

  const isDetail = mode === "detail" && !!pledge;

  const pledgeTitle = isDetail ? pledge.title : ctxTitle;
  const category = isDetail ? pledge.category || "" : ctxCategory;
  const aboutPledge = isDetail ? pledge.aboutPledge || "" : ctxAbout;
  const instructions = isDetail ? pledge.instructions || "" : ctxInstructions;
  const languageEntries = isDetail
    ? pledge.languageEntries || []
    : ctxLanguageEntries;

  const activeBanner = isDetail
    ? pledge.image || ""
    : ctxStep1Banner || ctxStep3Banner || "";

  const activeThumbnail = isDetail
    ? pledge.thumbnailImage || ""
    : ctxPledgeImage || "";

  const availability = isDetail
    ? pledge.availability || "fixed"
    : ctxStep2Data.availability;
  const startDate = isDetail
    ? pledge.startDate || pledge.fromDate || ""
    : ctxStep2Data.startDate;
  const endDate = isDetail
    ? pledge.endDate || pledge.toDate || ""
    : ctxStep2Data.endDate;
  const startTime = isDetail
    ? pledge.startTime || ""
    : ctxStep2Data.startTime;
  const endTime = isDetail ? pledge.endTime || "" : ctxStep2Data.endTime;

  const minAge = isDetail ? pledge.minAge || "" : ctxStep2Data.minAge;
  const maxAge = isDetail ? pledge.maxAge || "" : ctxStep2Data.maxAge;
  const gender = isDetail
    ? pledge.gender || "All Genders"
    : ctxStep2Data.gender;
  const education = isDetail
    ? pledge.education || "All Educational Levels"
    : ctxStep2Data.education;
  const editorLanguage = isDetail
    ? pledge.editorLanguage || ""
    : ctxStep2Data.editorLanguage;

  const coverage = isDetail
    ? pledge.coverage || "panIndia"
    : ctxStep2Data.coverage;
  const rawSelectedState = isDetail
    ? pledge.selectedState
    : ctxStep2Data.selectedState;
  const selectedState = Array.isArray(rawSelectedState)
    ? rawSelectedState.join(", ")
    : rawSelectedState || "";

  const rawSelectedDistrict = isDetail
    ? pledge.selectedDistrict
    : ctxStep2Data.selectedDistrict;
  const selectedDistrict = Array.isArray(rawSelectedDistrict)
    ? rawSelectedDistrict.join(", ")
    : rawSelectedDistrict || "";

  const participant = isDetail
    ? pledge.participant || "registered"
    : ctxStep2Data.participant;
  const buttonLabel = isDetail
    ? pledge.buttonLabel || "I Pledge"
    : ctxStep2Data.buttonLabel;
  const postMessage = isDetail
    ? pledge.postMessage || "Thank you for taking a Pledge"
    : ctxStep2Data.postMessage;

  const sendEmail = isDetail
    ? Boolean(pledge.sendEmail)
    : ctxStep2Data.sendEmail;
  const sendSMS = isDetail ? Boolean(pledge.sendSMS) : ctxStep2Data.sendSMS;
  const emailSubject = isDetail
    ? pledge.emailSubject || ""
    : ctxStep2Data.emailSubject;
  const emailBody = isDetail
    ? pledge.emailBody || ""
    : ctxStep2Data.emailBody;
  const mobileSubject = isDetail
    ? pledge.mobileSubject || ""
    : ctxStep2Data.mobileSubject;
  const mobileBody = isDetail
    ? pledge.mobileBody || ""
    : ctxStep2Data.mobileBody;

  const settings = isDetail
    ? pledge.displaySettings || {
        totalPledge: true,
        participantList: false,
        stateMetrics: false,
        targetCount: false,
        featurePledge: false,
        socialSharing: false,
        certificate: false,
      }
    : ctxSettings;

  const targetPledgeCount = isDetail
    ? pledge.targetPledgeCount || ""
    : ctxTargetPledgeCount;
  const certificateMode = isDetail
    ? pledge.certificateMode || "default"
    : ctxCertificateMode;
  const certificateTemplateName = isDetail
    ? pledge.certificateTemplateName || ""
    : "";
  const certificateTitle = isDetail
    ? pledge.certificateTitle || ""
    : ctxCertificateTitle;
  const signatoryName = isDetail
    ? pledge.signatoryName || ""
    : ctxSignatoryName;
  const signatoryDesignation = isDetail
    ? pledge.signatoryDesignation || ""
    : ctxSignatoryDesignation;
  const certificateContent = isDetail
    ? pledge.certificateContent || {
        participantName: false,
        pledgeDate: false,
        verificationId: false,
      }
    : ctxCertificateContent;

  const selectedLanguages = languageEntries
    .map((entry) => entry.language.trim())
    .filter(Boolean);

  const statementEntries = languageEntries.filter(
    (entry) => getPlainText(entry.pledgeStatement).trim().length > 0
  );

  const enabledDisplayTitles = displayToggleItems
    .filter((item) => settings[item.key])
    .map((item) => item.title);

  const outboundChannels: string[] = [];
  if (sendEmail) outboundChannels.push("Send Confirmation Email");
  if (sendSMS) outboundChannels.push("Send SMS Notification");

  const certificateInclusions: string[] = [];
  if (certificateContent.participantName) {
    certificateInclusions.push("Participant Name");
  }
  if (certificateContent.pledgeDate) {
    certificateInclusions.push("Pledge Date");
  }
  if (certificateContent.verificationId) {
    certificateInclusions.push("Unique Pledge Verification ID");
  }

  const participantLabel =
    participant === "public"
      ? "Public Users (Anonymous / Guest)"
      : participant === "all"
      ? "All MY Bharat Users"
      : "Registered MY Bharat Users";

  const certificateFileName = `${(certificateTitle.trim() || "Pledge")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")}-Certificate.pdf`;

  const persistPledge = (status: "Draft" | "Ongoing") => {
    const today = new Date().toISOString().slice(0, 10);
    const isEditing = editingPledgeId !== null;
    const newEntry: FullPledgeRecord = {
      id: isEditing ? editingPledgeId : Date.now(),
      title: ctxTitle.trim() || "Untitled Pledge",
      url: "",
      image: activeBanner,
      thumbnailImage: ctxPledgeImage || "",
      fromDate:
        ctxStep2Data.availability === "fixed" && ctxStep2Data.startDate
          ? ctxStep2Data.startDate
          : today,
      toDate:
        ctxStep2Data.availability === "fixed" && ctxStep2Data.endDate
          ? ctxStep2Data.endDate
          : today,
      status,
      category: ctxCategory,
      aboutPledge: ctxAbout,
      instructions: ctxInstructions,
      languageEntries: ctxLanguageEntries,
      availability: ctxStep2Data.availability,
      startDate: ctxStep2Data.startDate,
      endDate: ctxStep2Data.endDate,
      startTime: ctxStep2Data.startTime,
      endTime: ctxStep2Data.endTime,
      minAge: ctxStep2Data.minAge,
      maxAge: ctxStep2Data.maxAge,
      gender: ctxStep2Data.gender,
      education: ctxStep2Data.education,
      editorLanguage: ctxStep2Data.editorLanguage,
      coverage: ctxStep2Data.coverage,
      selectedState: Array.isArray(ctxStep2Data.selectedState)
  ? ctxStep2Data.selectedState.join(", ")
  : ctxStep2Data.selectedState || "",

selectedDistrict: Array.isArray(ctxStep2Data.selectedDistrict)
  ? ctxStep2Data.selectedDistrict.join(", ")
  : ctxStep2Data.selectedDistrict || "",
      participant: ctxStep2Data.participant,
      buttonLabel: ctxStep2Data.buttonLabel,
      postMessage: ctxStep2Data.postMessage,
      sendEmail: ctxStep2Data.sendEmail,
      sendSMS: ctxStep2Data.sendSMS,
      emailSubject: ctxStep2Data.emailSubject,
      emailBody: ctxStep2Data.emailBody,
      mobileSubject: ctxStep2Data.mobileSubject,
      mobileBody: ctxStep2Data.mobileBody,
      displaySettings: ctxSettings,
      targetPledgeCount: ctxTargetPledgeCount,
      certificateMode: ctxCertificateMode,
      certificateTitle: ctxCertificateTitle,
      signatoryName: ctxSignatoryName,
      signatoryDesignation: ctxSignatoryDesignation,
      certificateContent: ctxCertificateContent,
    };

    const mergeSavedPledges = (
      existing: unknown,
      entry: FullPledgeRecord
    ): FullPledgeRecord[] => {
      if (!Array.isArray(existing)) return [entry];
      if (
        isEditing &&
        existing.some((item) => item && item.id === editingPledgeId)
      ) {
        return existing.map((item) =>
          item && item.id === editingPledgeId ? entry : item
        );
      }
      return [entry, ...existing];
    };

    try {
      const existingRaw = localStorage.getItem(CUSTOM_PLEDGES_STORAGE_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const updated = mergeSavedPledges(existing, newEntry);
      localStorage.setItem(CUSTOM_PLEDGES_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(CUSTOM_PLEDGES_UPDATED_EVENT));
    } catch {
      try {
        const existingRaw = localStorage.getItem(CUSTOM_PLEDGES_STORAGE_KEY);
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        const fallbackEntry: FullPledgeRecord = {
          ...newEntry,
          image: "",
          thumbnailImage: "",
        };
        const updated = mergeSavedPledges(existing, fallbackEntry);
        localStorage.setItem(
          CUSTOM_PLEDGES_STORAGE_KEY,
          JSON.stringify(updated)
        );
        window.dispatchEvent(new Event(CUSTOM_PLEDGES_UPDATED_EVENT));
      } catch {
        // Ignore storage errors in restricted environments
      }
    }

    resetPledge();
    resetStep2();
    resetStep3();

    alert(
      isEditing
        ? status === "Draft"
          ? "Pledge updated as draft!"
          : "Pledge updated successfully!"
        : status === "Draft"
        ? "Pledge saved as draft!"
        : "Pledge published successfully!"
    );
    router.push("/");
  };

  return (
    <div className="pledge-preview-page">
      {/* TOP BANNER */}
      <div
        className={`pledge-preview-banner${activeBanner ? " has-image" : ""}`}
      >
        {activeBanner && (
          <img
            src={activeBanner}
            alt={pledgeTitle || "Pledge banner"}
            className="pledge-preview-banner-img"
          />
        )}
      </div>

      {/* PREVIEW CONTENT */}
      <div className="pledge-preview-container">
        {(activeThumbnail || isDetail || activeBanner) && (
          <div className="pledge-preview-avatar-wrap">
            {activeThumbnail ? (
              <img
                src={activeThumbnail}
                alt={pledgeTitle || "Pledge Logo"}
                className="pledge-preview-avatar-img"
              />
            ) : (
              <div className="pledge-preview-avatar-badge">
                <img
                  src="/images/mybharat-logo.png"
                  alt="MY Bharat"
                  className="pledge-preview-avatar-default-img"
                />
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          className="pledge-preview-top-back"
          onClick={onBack}
        >
          <ArrowLeft size={16} />
          <span>Go Back</span>
        </button>

        <h1 className="pledge-preview-title">
          {pledgeTitle.trim() || "Untitled Pledge"}
        </h1>

        {/* BASIC INFORMATION */}
        <section className="pledge-preview-section">
          <h2 className="pledge-preview-section-title">Basic Information</h2>

          <div className="pledge-preview-field">
            <span className="pledge-preview-label">Pledge Category</span>
            <p className="pledge-preview-value">{category.trim() || "-"}</p>
          </div>
        </section>

        <hr className="pledge-preview-divider" />

        {/* PLEDGE CONTENT DETAILS */}
        <section className="pledge-preview-section">
          <h2 className="pledge-preview-section-title">
            Pledge Content Details
          </h2>

          <div className="pledge-preview-subblock">
            <h3 className="pledge-preview-subtitle">About the Pledge</h3>
            <RichContent html={aboutPledge} />
          </div>

          <hr className="pledge-preview-divider pledge-preview-subdivider" />

          <div className="pledge-preview-subblock">
            <h3 className="pledge-preview-subtitle">Pledge Instructions</h3>
            <RichContent html={instructions} />
          </div>

          <hr className="pledge-preview-divider pledge-preview-subdivider" />

          {statementEntries.length === 0 ? (
            <div className="pledge-preview-subblock">
              <h3 className="pledge-preview-subtitle">
                Pledge Statement / Declaration
              </h3>
              <p className="preview-value-text">-</p>
            </div>
          ) : (
            statementEntries.map((entry, idx) => (
              <React.Fragment key={entry.id}>
                {idx > 0 && (
                  <hr className="pledge-preview-divider pledge-preview-subdivider" />
                )}
                <div className="pledge-preview-subblock">
                  <h3 className="pledge-preview-subtitle">
                    Pledge Statement / Declaration
                    {entry.language && (statementEntries.length > 1 || isDetail)
                      ? ` (${entry.language})`
                      : ""}
                  </h3>
                  <RichContent html={entry.pledgeStatement} />
                </div>
              </React.Fragment>
            ))
          )}

          <hr className="pledge-preview-divider pledge-preview-subdivider" />

          <div className="pledge-preview-field pledge-preview-languages-field">
            <span className="pledge-preview-label">Available Language(s)</span>
            {selectedLanguages.length > 0 ? (
              <div className="pledge-preview-pills">
                {selectedLanguages.map((lang) => (
                  <span key={lang} className="pledge-preview-pill">
                    {lang}
                  </span>
                ))}
              </div>
            ) : (
              <p className="pledge-preview-value">-</p>
            )}
          </div>
        </section>

        <hr className="pledge-preview-divider" />

        {/* AVAILABILITY & DURATION */}
        <section className="pledge-preview-section">
          <h2 className="pledge-preview-section-title">
            Availability &amp; Duration
          </h2>

          <div className="pledge-preview-field">
            <span className="pledge-preview-label">Pledge Availability</span>
            <p className="pledge-preview-value">
              {availability === "evergreen"
                ? "Evergreen (Always Open)"
                : "Fixed Duration"}
            </p>
          </div>

          {availability === "fixed" &&
            (startDate || endDate || startTime || endTime) && (
              <div className="pledge-preview-grid-4 pledge-preview-mt">
                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">
                    Pledge Start Date
                  </span>
                  <p className="pledge-preview-value">
                    {formatPreviewDate(startDate)}
                  </p>
                </div>
                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">
                    Pledge Start Time
                  </span>
                  <p className="pledge-preview-value">
                    {formatPreviewTime(startTime)}
                  </p>
                </div>
                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">Pledge End Date</span>
                  <p className="pledge-preview-value">
                    {formatPreviewDate(endDate)}
                  </p>
                </div>
                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">Pledge End Time</span>
                  <p className="pledge-preview-value">
                    {formatPreviewTime(endTime)}
                  </p>
                </div>
              </div>
            )}
        </section>

        <hr className="pledge-preview-divider" />

        {/* PLEDGE ELIGIBILITY */}
        <section className="pledge-preview-section">
          <h2 className="pledge-preview-section-title">Pledge Eligibility</h2>

          <div className="pledge-preview-grid-4">
            <div className="pledge-preview-field">
              <span className="pledge-preview-label">Age Range From</span>
              {minAge ? (
                <div>
                  <span className="pledge-preview-pill">{minAge}</span>
                </div>
              ) : (
                <p className="pledge-preview-value">-</p>
              )}
            </div>

            <div className="pledge-preview-field">
              <span className="pledge-preview-label">Age Range To</span>
              {maxAge ? (
                <div>
                  <span className="pledge-preview-pill">{maxAge}</span>
                </div>
              ) : (
                <p className="pledge-preview-value">-</p>
              )}
            </div>

            <div className="pledge-preview-field">
              <span className="pledge-preview-label">Gender Preference</span>
              <div>
                <span className="pledge-preview-pill">
                  {gender || "All Genders"}
                </span>
              </div>
            </div>

            <div className="pledge-preview-field">
              <span className="pledge-preview-label">
                Minimum Education Level
              </span>
              <div>
                <span className="pledge-preview-pill">
                  {education || "All Educational Levels"}
                </span>
              </div>
            </div>

            <div className="pledge-preview-field">
              <span className="pledge-preview-label">Editor language</span>
              {editorLanguage ? (
                <div>
                  <span className="pledge-preview-pill">{editorLanguage}</span>
                </div>
              ) : (
                <p className="pledge-preview-value">-</p>
              )}
            </div>
          </div>
        </section>

        <hr className="pledge-preview-divider" />

        {/* GEOGRAPHIC COVERAGE */}
        <section className="pledge-preview-section">
          <h2 className="pledge-preview-section-title">Geographic Coverage</h2>

          <div className="pledge-preview-grid-3">
            <div className="pledge-preview-field">
              <span className="pledge-preview-label">Category</span>
              <p className="pledge-preview-value">
                {coverage === "panIndia" ? "Pan India" : "Selected Locations"}
              </p>
            </div>

            {coverage === "selected" && (
              <>
                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">State / UT</span>
                  <p className="pledge-preview-value">
                    {selectedState || "-"}
                  </p>
                </div>

                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">District</span>
                  <p className="pledge-preview-value">
                    {selectedDistrict || "-"}
                  </p>
                </div>
              </>
            )}
          </div>
        </section>

        <hr className="pledge-preview-divider" />

        {/* PARTICIPATION SETTINGS */}
        <section className="pledge-preview-section">
          <h2 className="pledge-preview-section-title">
            Participation Settings
          </h2>

          <div className="pledge-preview-grid-3">
            <div className="pledge-preview-field">
              <span className="pledge-preview-label">Category</span>
              <p className="pledge-preview-value">{participantLabel}</p>
            </div>

            <div className="pledge-preview-field">
              <span className="pledge-preview-label">
                Take Pledge Button Label
              </span>
              <p className="pledge-preview-value">
                {buttonLabel.trim() || "I Pledge"}
              </p>
            </div>

            <div className="pledge-preview-field">
              <span className="pledge-preview-label">
                Post-Pledge Message / Success Screen Content
              </span>
              <p className="pledge-preview-value">
                {postMessage.trim() || "-"}
              </p>
            </div>
          </div>
        </section>

        <hr className="pledge-preview-divider" />

        {/* NOTIFICATIONS */}
        <section className="pledge-preview-section">
          <h2 className="pledge-preview-section-title">Notifications</h2>

          <div className="pledge-preview-grid-4">
            <div className="pledge-preview-field">
              <span className="pledge-preview-label">
                Outbound Communications
              </span>
              <p className="pledge-preview-value">
                {outboundChannels.length > 0
                  ? outboundChannels.join(", ")
                  : "-"}
              </p>
            </div>

            {sendEmail && (emailSubject.trim() || emailBody.trim()) && (
              <>
                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">
                    Email Subject Line
                  </span>
                  <p className="pledge-preview-value">
                    {emailSubject.trim() || "-"}
                  </p>
                </div>

                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">
                    Email Body Template
                  </span>
                  <p className="pledge-preview-value">
                    {emailBody.trim() || "-"}
                  </p>
                </div>
              </>
            )}

            {sendSMS && (mobileSubject.trim() || mobileBody.trim()) && (
              <>
                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">
                    Mobile Subject Line
                  </span>
                  <p className="pledge-preview-value">
                    {mobileSubject.trim() || "-"}
                  </p>
                </div>

                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">
                    Mobile Body Template
                  </span>
                  <p className="pledge-preview-value">
                    {mobileBody.trim() || "-"}
                  </p>
                </div>
              </>
            )}
          </div>
        </section>

        <hr className="pledge-preview-divider" />

        {/* DISPLAY & VISIBILITY */}
        <section className="pledge-preview-section">
          <h2 className="pledge-preview-section-title">
            Display &amp; Visibility
          </h2>

          <div className="pledge-preview-field pledge-preview-display-value">
            <span className="pledge-preview-label">Category</span>
            <p className="pledge-preview-value">
              {enabledDisplayTitles.length > 0
                ? enabledDisplayTitles.join(", ")
                : "-"}
            </p>
          </div>

          {settings.targetCount && targetPledgeCount.trim() && (
            <div className="pledge-preview-field pledge-preview-mt">
              <span className="pledge-preview-label">Target Pledge Count</span>
              <p className="pledge-preview-value">{targetPledgeCount}</p>
            </div>
          )}
        </section>

        <hr className="pledge-preview-divider" />

        {/* CERTIFICATE SETTINGS */}
        <section className="pledge-preview-section">
          <h2 className="pledge-preview-section-title">Certificate Settings</h2>

          {!settings.certificate ? (
            <div className="pledge-preview-field">
              <span className="pledge-preview-label">Category</span>
              <p className="pledge-preview-value">Certificate not generated</p>
            </div>
          ) : (
            <div className="pledge-preview-grid-4">
              <div className="pledge-preview-field">
                <span className="pledge-preview-label">Category</span>
                <p className="pledge-preview-value">
                  Generate Pledge Certificate
                </p>
              </div>

              <div className="pledge-preview-field">
                <span className="pledge-preview-label">
                  Certificate Template / Style
                </span>
                <p className="pledge-preview-value">
                  {certificateTemplateName ||
                    (certificateMode === "template" ? "Template" : "Default")}
                </p>
              </div>

              <div className="pledge-preview-field">
                <span className="pledge-preview-label">Certificate Title</span>
                <p className="pledge-preview-value">
                  {certificateTitle.trim() || "-"}
                </p>
              </div>

              <div className="pledge-preview-field">
                <span className="pledge-preview-label">Signatory Name</span>
                <p className="pledge-preview-value">
                  {signatoryName.trim() || "-"}
                </p>
              </div>

              <div className="pledge-preview-field">
                <span className="pledge-preview-label">
                  Signatory Designation
                </span>
                <p className="pledge-preview-value">
                  {signatoryDesignation.trim() || "-"}
                </p>
              </div>

              {certificateInclusions.length > 0 && (
                <div className="pledge-preview-field">
                  <span className="pledge-preview-label">
                    Certificate Content Inclusions
                  </span>
                  <p className="pledge-preview-value">
                    {certificateInclusions.join(", ")}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* CERTIFICATE DOWNLOAD CARD */}
        {settings.certificate && (
          <>
            <hr className="pledge-preview-divider" />

            <section className="pledge-preview-section">
              <h2 className="pledge-preview-section-title">Certificate</h2>

              <div className="pledge-preview-cert-card">
                <div className="pledge-preview-pdf-icon" aria-hidden="true">
                  <svg
                    width="42"
                    height="48"
                    viewBox="0 0 42 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M8 2H28L38 12V40C38 42.2091 36.2091 44 34 44H8C5.79086 44 4 42.2091 4 40V6C4 3.79086 5.79086 2 8 2Z"
                      stroke="#B91C1C"
                      strokeWidth="2.5"
                      fill="#FFFFFF"
                    />
                    <path
                      d="M27 2V13H38"
                      stroke="#B91C1C"
                      strokeWidth="2.5"
                    />
                    <rect
                      x="8"
                      y="20"
                      width="26"
                      height="13"
                      rx="2"
                      fill="#B91C1C"
                    />
                    <text
                      x="21"
                      y="30"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="700"
                      fontFamily="Arial, sans-serif"
                    >
                      PDF
                    </text>
                  </svg>
                </div>

                <p className="pledge-preview-cert-filename">
                  {certificateFileName}
                </p>

                <button
                  type="button"
                  className="pledge-preview-cert-download"
                  onClick={() => {
                    void downloadCertificatePdf(
                      certificateFileName,
                      certificateTitle,
                      pledgeTitle,
                      signatoryName,
                      signatoryDesignation
                    );
                  }}
                >
                  <span>Download</span>
                  <Download size={14} />
                </button>
              </div>
            </section>
          </>
        )}

        <hr className="pledge-preview-divider" />

        {/* BOTTOM FOOTER ACTIONS */}
        <div className="pledge-preview-footer">
          <button
            type="button"
            className="pledge-preview-btn-goback"
            onClick={onBack}
          >
            Go Back
          </button>

          <div className="pledge-preview-footer-right">
            <button
              type="button"
              className="pledge-preview-btn-outline"
              onClick={() => {
                if (isDetail && onEdit && pledge) {
                  onEdit(pledge);
                } else {
                  setIsCreating(true);
                  router.push("/");
                }
              }}
            >
              Edit
            </button>

            {!isDetail && (
              <>
                <button
                  type="button"
                  className="pledge-preview-btn-outline"
                  onClick={() => persistPledge("Draft")}
                >
                  Save draft
                </button>

                <button
                  type="button"
                  className="pledge-preview-btn-primary"
                  onClick={() => persistPledge("Ongoing")}
                >
                  Publish
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
