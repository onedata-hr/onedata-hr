"use client";

import React, { useEffect, useState } from "react";
import { Fingerprint, ShieldCheck, AlertCircle, CheckCircle2 } from "lucide-react";
import { hrApiFetch } from "@/lib/hrClientApi";
import {
  PRIVACY_CONSENT_FORM_V1,
  type HrPrivacyConsentFormSpec,
} from "@/lib/hrPrivacyConsentForm";
import {
  checkDeviceBiometricAvailable,
  getOrCreateHrDeviceUid,
  registerHrBiometricDevice,
  verifyHrBiometricForPunch,
} from "@/lib/hrWebAuthnClient";
import type { HrPrivacyConsentRecord } from "@/lib/hrStandaloneTypes";

interface Props {
  open: boolean;
  employeeName: string;
  departmentName: string;
  hasBiometricCredential: boolean;
  isTestMode?: boolean;
  onClose?: () => void;
  onCompleted: (record: HrPrivacyConsentRecord) => void;
  onLogout: () => void;
}

function formatTodayKorean(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(kst.getUTCDate()).padStart(2, "0");
  return `${y}년 ${m}월 ${d}일`;
}

const ENABLE_CONSENT_BIOMETRIC = false;

export function HrPrivacyConsentModal({
  open,
  employeeName,
  departmentName,
  hasBiometricCredential,
  isTestMode = false,
  onClose,
  onCompleted,
  onLogout,
}: Props) {
  const [form, setForm] = useState<HrPrivacyConsentFormSpec>(PRIVACY_CONSENT_FORM_V1);
  const [gpsChoice, setGpsChoice] = useState<"AGREED" | "DISAGREED" | "">("");
  const [noticeChecked, setNoticeChecked] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    (async () => {
      try {
        const [bioCheck, formRes] = await Promise.all([
          ENABLE_CONSENT_BIOMETRIC
            ? checkDeviceBiometricAvailable()
            : Promise.resolve({ available: true, deviceOs: "OTHER" as const }),
          hrApiFetch<{
            success: true;
            form: HrPrivacyConsentFormSpec;
            myConsent: HrPrivacyConsentRecord | null;
          }>("/api/hr/consents").catch(() => null),
        ]);
        if (!active) return;
        setBiometricAvailable(bioCheck.available);
        if (formRes?.form) {
          setForm(formRes.form);
        }
      } catch {
        if (active) setBiometricAvailable(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const canSubmit = noticeChecked && (gpsChoice === "AGREED" || gpsChoice === "DISAGREED") && !submitting;

  const handleBiometricSubmit = async () => {
    if (!noticeChecked) {
      setErrorMsg("제1~4항과 제6항 안내 확인 체크가 필요합니다.");
      return;
    }
    if (gpsChoice !== "AGREED" && gpsChoice !== "DISAGREED") {
      setErrorMsg("개인위치정보 수집·이용에 대한 동의 또는 부동의를 선택하십시오.");
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const deviceUid = getOrCreateHrDeviceUid();
      let biometricToken = "";
      let biometricMethod: "WEBAUTHN_AUTH" | "WEBAUTHN_REG" | "SESSION_AUTH" =
        "SESSION_AUTH";

      if (ENABLE_CONSENT_BIOMETRIC) {
        if (hasBiometricCredential) {
          try {
            biometricToken = await verifyHrBiometricForPunch();
            biometricMethod = "WEBAUTHN_AUTH";
          } catch (authErr) {
            const msg = authErr instanceof Error ? authErr.message : "";
            if (
              msg.includes("등록된") ||
              msg.includes("No credentials") ||
              msg.includes("credential")
            ) {
              const reg = await registerHrBiometricDevice("REGISTER");
              biometricToken =
                reg.biometricToken || (await verifyHrBiometricForPunch());
              biometricMethod = "WEBAUTHN_REG";
            } else {
              throw authErr;
            }
          }
        } else {
          const reg = await registerHrBiometricDevice("REGISTER");
          biometricToken =
            reg.biometricToken || (await verifyHrBiometricForPunch());
          biometricMethod = "WEBAUTHN_REG";
        }
      }

      const res = await hrApiFetch<{
        success: true;
        consent: HrPrivacyConsentRecord;
      }>("/api/hr/consents", {
        method: "POST",
        body: JSON.stringify({
          noticeAcknowledged: true,
          gpsConsentStatus: gpsChoice,
          biometricToken,
          biometricMethod,
          deviceUid,
        }),
      });

      onCompleted(res.consent);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "지문·Face ID 생체인증 처리에 실패했습니다."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hr-privacy-consent-title"
    >
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-300 bg-white text-slate-900">
        {/* 상단 헤더 */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="h-5 w-5 shrink-0 text-blue-700" />
            <h2
              id="hr-privacy-consent-title"
              className="truncate text-base font-bold text-slate-900 sm:text-lg"
            >
              {form.title}
            </h2>
          </div>
          <span className="shrink-0 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
            {form.version}
          </span>
        </div>

        {/* 스크롤 본문 */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 text-xs leading-relaxed text-slate-800 sm:px-6 sm:text-sm">
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-blue-950 font-medium">
            {form.leadNotice}
          </div>

          {form.sections.map((sec) => {
            const isOptionalGps = sec.id === "sec5";
            return (
            <section
              key={sec.id}
              className={`space-y-2 ${
                isOptionalGps
                  ? "rounded-lg border border-blue-200 bg-blue-50/40 p-3"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                  {sec.heading}
                </h3>
                <span
                  className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${
                    isOptionalGps
                      ? "border border-blue-300 bg-blue-100 text-blue-900"
                      : "border border-slate-300 bg-slate-100 text-slate-700"
                  }`}
                >
                  {isOptionalGps ? "선택 동의·부동의" : "법정 안내"}
                </span>
              </div>

              {sec.paragraphs?.map((p, idx) => (
                <p key={idx} className="text-slate-700">
                  {p}
                </p>
              ))}

              {sec.table && (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-100 text-slate-800">
                        {sec.table.headers.map((h, hi) => (
                          <th
                            key={hi}
                            className="px-2.5 py-2 font-semibold whitespace-nowrap"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {sec.table.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci} className="px-2.5 py-2 align-top text-slate-700">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.afterParagraphs?.map((p, idx) => (
                <p
                  key={idx}
                  className={
                    sec.id === "sec5"
                      ? "rounded border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-semibold text-slate-900"
                      : "text-slate-700"
                  }
                >
                  {p}
                </p>
              ))}

              {/* 제5항 직후: 개인위치정보 선택 동의/부동의 선택 박스 */}
              {sec.id === "sec5" && (
                <div className="mt-2 rounded-lg border border-slate-300 bg-white p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 sm:text-sm">
                      {form.gpsChoiceLabel}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                      1개 선택 필수
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-bold sm:text-sm ${
                        gpsChoice === "AGREED"
                          ? "border-blue-600 bg-blue-50 text-blue-900"
                          : "border-slate-300 bg-white text-slate-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name="gps_consent_choice"
                        value="AGREED"
                        checked={gpsChoice === "AGREED"}
                        onChange={() => {
                          setGpsChoice("AGREED");
                          setErrorMsg(null);
                        }}
                        className="h-4 w-4 accent-blue-600"
                      />
                      <span className="whitespace-nowrap">동의함</span>
                    </label>

                    <label
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-bold sm:text-sm ${
                        gpsChoice === "DISAGREED"
                          ? "border-amber-600 bg-amber-50 text-amber-900"
                          : "border-slate-300 bg-white text-slate-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name="gps_consent_choice"
                        value="DISAGREED"
                        checked={gpsChoice === "DISAGREED"}
                        onChange={() => {
                          setGpsChoice("DISAGREED");
                          setErrorMsg(null);
                        }}
                        className="h-4 w-4 accent-amber-600"
                      />
                      <span className="whitespace-nowrap">동의하지 않음</span>
                    </label>
                  </div>
                  {gpsChoice === "DISAGREED" && (
                    <p className="mt-2 text-xs text-amber-800">
                      위치정보 부동의를 선택해도 불이익이 없으며, 출퇴근 시각은 담당자 수기 기록으로 처리됩니다.
                    </p>
                  )}
                </div>
              )}
            </section>
            );
          })}

          {/* 제1~4항 및 제6항 안내 확인 체크 */}
          <div className="rounded-lg border border-slate-300 bg-slate-50 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">[필수] 법정 개인정보 처리 안내 확인</span>
              <span className="text-[11px] font-semibold text-blue-700 whitespace-nowrap">
                {noticeChecked ? "확인함" : "미확인"}
              </span>
            </div>
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={noticeChecked}
                onChange={(e) => {
                  setNoticeChecked(e.target.checked);
                  setErrorMsg(null);
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-blue-600"
              />
              <span className="text-xs font-semibold text-slate-900 sm:text-sm">
                {form.noticeAckLabel}
              </span>
            </label>
          </div>

          {/* 항목별 선택 요약 */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
            <span className="whitespace-nowrap text-slate-700">
              안내 확인(필수):{" "}
              <strong className={noticeChecked ? "text-blue-700" : "text-slate-400"}>
                {noticeChecked ? "확인함" : "미확인"}
              </strong>
            </span>
            <span className="whitespace-nowrap text-slate-700">
              GPS 위치정보(선택):{" "}
              <strong
                className={
                  gpsChoice === "AGREED"
                    ? "text-blue-700"
                    : gpsChoice === "DISAGREED"
                    ? "text-amber-700"
                    : "text-slate-400"
                }
              >
                {gpsChoice === "AGREED"
                  ? "동의함"
                  : gpsChoice === "DISAGREED"
                  ? "동의하지 않음"
                  : "미선택"}
              </strong>
            </span>
          </div>

          {/* 작성자 메타 정보 */}
          <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs">
            <div>
              <div className="text-slate-500">작성일</div>
              <div className="mt-0.5 font-semibold text-slate-900 whitespace-nowrap">
                {formatTodayKorean()}
              </div>
            </div>
            <div>
              <div className="text-slate-500">소속</div>
              <div className="mt-0.5 font-semibold text-slate-900 truncate">
                {departmentName || "미배정"}
              </div>
            </div>
            <div>
              <div className="text-slate-500">성명</div>
              <div className="mt-0.5 font-semibold text-slate-900 whitespace-nowrap">
                {employeeName}
              </div>
            </div>
          </div>

          {biometricAvailable === false && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                현재 브라우저에서 지문·Face ID가 감지되지 않았습니다. 지문 또는 Face ID가 설정된 스마트폰(Chrome·Safari)에서 로그인하여 서명하십시오.
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* 하단 고정 액션 바 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
          {isTestMode && onClose ? (
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              닫기
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              disabled={submitting}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              로그아웃
            </button>
          )}

          <button
            type="button"
            onClick={handleBiometricSubmit}
            disabled={!canSubmit}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold text-white sm:text-sm whitespace-nowrap ${
              canSubmit
                ? "bg-blue-700 hover:bg-blue-800"
                : "cursor-not-allowed bg-slate-400"
            }`}
          >
            {submitting ? (
              <>
                <CheckCircle2 className="h-4 w-4 animate-pulse" />
                <span>{ENABLE_CONSENT_BIOMETRIC ? "생체인증 확인 중" : "저장 중"}</span>
              </>
            ) : (
              <>
                {ENABLE_CONSENT_BIOMETRIC ? <Fingerprint className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                <span>
                  {gpsChoice === "AGREED"
                    ? ENABLE_CONSENT_BIOMETRIC
                      ? "지문·Face ID 서명 (GPS 동의)"
                      : "동의서 서명 제출 (GPS 동의)"
                    : gpsChoice === "DISAGREED"
                    ? ENABLE_CONSENT_BIOMETRIC
                      ? "지문·Face ID 서명 (GPS 부동의)"
                      : "동의서 서명 제출 (GPS 부동의)"
                    : ENABLE_CONSENT_BIOMETRIC
                    ? "지문·Face ID 서명 제출"
                    : "동의서 서명 제출"}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
