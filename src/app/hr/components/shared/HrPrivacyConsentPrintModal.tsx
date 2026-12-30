"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Download, Printer, X, ShieldCheck } from "lucide-react";
import { hrApiFetch } from "@/lib/hrClientApi";
import {
  PRIVACY_CONSENT_FORM_V1,
  type HrPrivacyConsentFormSpec,
} from "@/lib/hrPrivacyConsentForm";
import type { HrPrivacyConsentRecord } from "@/lib/hrStandaloneTypes";

interface Props {
  open: boolean;
  employeeId: number;
  employeeName: string;
  departmentName: string;
  onClose: () => void;
}

function formatKstDateParts(iso?: string | null): {
  dateKo: string;
  dateTime: string;
  ymdCompact: string;
} {
  if (!iso) {
    return { dateKo: "20    년    월    일", dateTime: "-", ymdCompact: "미서명" };
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return { dateKo: "20    년    월    일", dateTime: "-", ymdCompact: "미서명" };
  }
  const kst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const day = String(kst.getUTCDate()).padStart(2, "0");
  const hh = String(kst.getUTCHours()).padStart(2, "0");
  const mm = String(kst.getUTCMinutes()).padStart(2, "0");
  const ss = String(kst.getUTCSeconds()).padStart(2, "0");
  return {
    dateKo: `${y}년 ${m}월 ${day}일`,
    dateTime: `${y}-${m}-${day} ${hh}:${mm}:${ss}`,
    ymdCompact: `${y}${m}${day}`,
  };
}

export function HrPrivacyConsentPrintModal({
  open,
  employeeId,
  employeeName,
  departmentName,
  onClose,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [activeForm, setActiveForm] = useState<HrPrivacyConsentFormSpec>(PRIVACY_CONSENT_FORM_V1);
  const [history, setHistory] = useState<HrPrivacyConsentRecord[]>([]);
  const [selectedRecordId, setSelectedRecordId] = useState<number | "BLANK">("BLANK");
  const [exportingPdf, setExportingPdf] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const paperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || !employeeId) return;
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const res = await hrApiFetch<{
          success: true;
          form: HrPrivacyConsentFormSpec;
          history: HrPrivacyConsentRecord[];
        }>(`/api/hr/consents?employeeId=${employeeId}`);
        if (!active) return;
        if (res.form) setActiveForm(res.form);
        const list = Array.isArray(res.history) ? res.history : [];
        setHistory(list);
        setSelectedRecordId(list.length > 0 ? list[0].id : "BLANK");
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : "동의 이력 조회에 실패했습니다."
        );
        setHistory([]);
        setSelectedRecordId("BLANK");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [open, employeeId]);

  const selectedRecord = useMemo(() => {
    if (selectedRecordId === "BLANK") return null;
    return history.find((h) => h.id === selectedRecordId) || null;
  }, [history, selectedRecordId]);

  const displayForm = useMemo<HrPrivacyConsentFormSpec>(() => {
    if (selectedRecord?.formContentSnapshot) {
      try {
        const parsed = JSON.parse(
          selectedRecord.formContentSnapshot
        ) as HrPrivacyConsentFormSpec;
        if (parsed && Array.isArray(parsed.sections)) {
          return parsed;
        }
      } catch {
        // fallback to activeForm
      }
    }
    return activeForm;
  }, [selectedRecord, activeForm]);

  if (!open) return null;

  const dateInfo = formatKstDateParts(selectedRecord?.respondedAt);
  const gpsAgreed = selectedRecord?.gpsConsentStatus === "AGREED";
  const gpsDisagreed = selectedRecord?.gpsConsentStatus === "DISAGREED";
  const noticeAck = Boolean(selectedRecord?.noticeAcknowledged);

  const handlePrint = () => {
    if (!paperRef.current) return;
    const html = paperRef.current.innerHTML;
    const win = window.open("", "_blank", "width=900,height=1100");
    if (!win) {
      window.print();
      return;
    }
    win.document.write(`<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<title>${displayForm.title} - ${employeeName}</title>
<style>
  @page { size: A4; margin: 12mm; }
  body { font-family: "Malgun Gothic", "Apple SD Gothic Neo", sans-serif; color: #111827; margin: 0; padding: 0; font-size: 11px; line-height: 1.5; }
  h1 { font-size: 16px; text-align: center; margin: 0 0 8px; font-weight: 700; }
  h2 { font-size: 12px; margin: 12px 0 4px; font-weight: 700; }
  p { margin: 3px 0; }
  table { width: 100%; border-collapse: collapse; margin: 5px 0 8px; font-size: 10.5px; }
  th, td { border: 1px solid #374151; padding: 4px 6px; vertical-align: top; text-align: left; }
  th { background: #f3f4f6; font-weight: 700; text-align: center; }
  .lead-box { border: 1px solid #9ca3af; background: #f9fafb; padding: 6px 8px; margin-bottom: 10px; font-weight: 600; }
  .highlight-line { background: #fef08a; padding: 1px 3px; font-weight: 600; }
  .choice-box { border: 1px solid #374151; padding: 6px 10px; margin: 6px 0; font-weight: 700; }
  .sign-table td { text-align: center; vertical-align: middle; }
  .auth-meta { font-size: 9.5px; color: #374151; margin-top: 6px; font-family: monospace; }
</style>
</head>
<body>${html}</body>
</html>`);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
    }, 250);
  };

  const handleSavePdf = async () => {
    if (!paperRef.current || exportingPdf) return;
    setExportingPdf(true);
    setErrorMsg(null);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(paperRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const contentW = pageW - margin * 2;
      const contentH = pageH - margin * 2;
      const imgH = (canvas.height * contentW) / canvas.width;

      let remainingH = imgH;
      let yOffset = 0;
      pdf.addImage(imgData, "PNG", margin, margin, contentW, imgH);
      remainingH -= contentH;

      while (remainingH > 1) {
        yOffset += contentH;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", margin, margin - yOffset, contentW, imgH);
        remainingH -= contentH;
      }

      const ver = selectedRecord?.consentVersion || displayForm.version || "v1.0";
      const fileName = `개인정보수집동의서_${employeeName}_${ver}_${dateInfo.ymdCompact}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "PDF 생성 중 오류가 발생했습니다."
      );
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 p-3"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-300 bg-white text-slate-900">
        {/* 상단 컨트롤 바 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="h-5 w-5 shrink-0 text-blue-700" />
            <span className="font-bold text-sm text-slate-900 whitespace-nowrap">
              개인정보수집동의서 출력 ({employeeName})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={String(selectedRecordId)}
              onChange={(e) => {
                const v = e.target.value;
                setSelectedRecordId(v === "BLANK" ? "BLANK" : Number(v));
              }}
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
            >
              {history.map((h) => (
                <option key={h.id} value={String(h.id)}>
                  {h.consentVersion} · {formatKstDateParts(h.respondedAt).dateTime} ·{" "}
                  {h.gpsConsentStatus === "AGREED" ? "GPS동의" : "GPS부동의"}
                </option>
              ))}
              <option value="BLANK">빈 양식 ({activeForm.version})</option>
            </select>

            <button
              type="button"
              onClick={handlePrint}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>인쇄</span>
            </button>

            <button
              type="button"
              onClick={handleSavePdf}
              disabled={loading || exportingPdf}
              className="inline-flex items-center gap-1.5 rounded bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap disabled:bg-slate-400"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{exportingPdf ? "PDF 생성 중" : "PDF 저장"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
              aria-label="닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        {/* A4 서식 미리보기 */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-4">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">
              동의 이력 조회 중
            </div>
          ) : (
            <div
              ref={paperRef}
              className="mx-auto max-w-[780px] rounded border border-slate-300 bg-white p-7 text-[12px] leading-relaxed text-slate-900"
            >
              <h1 className="mb-2 text-center text-lg font-bold text-slate-900">
                {displayForm.title}
              </h1>
              <div className="mb-3 text-right text-[11px] text-slate-500">
                양식 버전: {selectedRecord?.consentVersion || displayForm.version}
              </div>

              <div className="lead-box mb-4 rounded border border-slate-300 bg-slate-50 px-3 py-2 font-semibold text-slate-800">
                {displayForm.leadNotice}
              </div>

              {displayForm.sections.map((sec) => (
                <div key={sec.id} className="mb-4">
                  <h2 className="mb-1.5 text-[13px] font-bold text-slate-900">
                    {sec.heading}
                  </h2>

                  {sec.paragraphs?.map((p, i) => (
                    <p key={i} className="mb-1 text-slate-800">
                      {p}
                    </p>
                  ))}

                  {sec.table && (
                    <table className="my-2 w-full border-collapse border border-slate-400 text-[11px]">
                      <thead>
                        <tr className="bg-slate-100">
                          {sec.table.headers.map((h, hi) => (
                            <th
                              key={hi}
                              className="border border-slate-400 px-2 py-1.5 text-center font-bold"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sec.table.rows.map((row, ri) => (
                          <tr key={ri}>
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className="border border-slate-400 px-2 py-1.5 align-top"
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {sec.afterParagraphs?.map((p, i) => (
                    <p key={i} className="mb-1 text-slate-800">
                      {sec.id === "sec5" ? (
                        <span className="highlight-line rounded bg-yellow-100 px-1 font-semibold">
                          {p}
                        </span>
                      ) : (
                        p
                      )}
                    </p>
                  ))}

                  {sec.id === "sec5" && (
                    <div className="choice-box mt-2 rounded border border-slate-500 bg-slate-50 px-3 py-2 font-bold">
                      <span>{displayForm.gpsChoiceLabel}</span>
                      <span className="ml-6 whitespace-nowrap">
                        {gpsAgreed ? "☑" : "☐"} 동의함
                      </span>
                      <span className="ml-5 whitespace-nowrap">
                        {gpsDisagreed ? "☑" : "☐"} 동의하지 않음
                      </span>
                    </div>
                  )}
                </div>
              ))}

              <div className="my-3 rounded border border-slate-400 bg-slate-50 px-3 py-2 font-semibold">
                {noticeAck ? "☑" : "☐"} {displayForm.noticeAckLabel}
              </div>

              <table className="sign-table mt-4 w-full border-collapse border border-slate-500 text-[11.5px]">
                <tbody>
                  <tr>
                    <td className="w-[10%] border border-slate-500 bg-slate-100 px-2 py-2 text-center font-bold whitespace-nowrap">
                      작성일
                    </td>
                    <td className="w-[22%] border border-slate-500 px-2 py-2 text-center whitespace-nowrap">
                      {dateInfo.dateKo}
                    </td>
                    <td className="w-[8%] border border-slate-500 bg-slate-100 px-2 py-2 text-center font-bold whitespace-nowrap">
                      소속
                    </td>
                    <td className="w-[18%] border border-slate-500 px-2 py-2 text-center">
                      {departmentName || "-"}
                    </td>
                    <td className="w-[8%] border border-slate-500 bg-slate-100 px-2 py-2 text-center font-bold whitespace-nowrap">
                      성명
                    </td>
                    <td className="w-[12%] border border-slate-500 px-2 py-2 text-center font-bold whitespace-nowrap">
                      {employeeName}
                    </td>
                    <td className="w-[22%] border border-slate-500 px-2 py-2 text-center">
                      {selectedRecord ? (
                        <div className="text-[10px] leading-tight">
                          <div className="font-bold text-blue-800">생체인증 서명 완료</div>
                          <div className="font-mono text-[9.5px] text-slate-700">
                            {selectedRecord.biometricAuthCode}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">(서명 또는 인)</span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>

              {selectedRecord && (
                <div className="auth-meta mt-3 rounded border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[10.5px] text-slate-600">
                  인증번호: {selectedRecord.biometricAuthCode} | 인증일시(KST):{" "}
                  {dateInfo.dateTime} | 버전: {selectedRecord.consentVersion} | 단말:{" "}
                  {selectedRecord.deviceLabel || "-"}
                  {selectedRecord.formContentHash
                    ? ` | 원문해시: ${selectedRecord.formContentHash.slice(0, 16)}`
                    : ""}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
