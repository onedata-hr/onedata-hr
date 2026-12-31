"use client";

import React, { useMemo, useState } from "react";

import type {
  HrAttendanceRecord,
  HrBootstrapPayload,
} from "@/lib/hrStandaloneTypes";
import { HR_REQUEST_TYPE_LABELS } from "@/lib/hrStandaloneTypes";
import {
  formatKstTimeHm,
  formatMinutesAsHoursText,
  getKstCurrentYm,
  getKstTodayYmd,
} from "@/lib/hrStandaloneDomain";
import { HrBadge, HrField } from "../shared/HrSharedUi";

export interface MobileRecordsTabProps {
  data: HrBootstrapPayload;
  onRefresh: (opts?: { ym?: string; date?: string }) => Promise<void>;
  onError: (message: string) => void;
  onNotify: (message: string) => void;
}

interface ApprovedRecordRow {
  key: string;
  sortDate: string;
  dateLabel: string;
  typeLabel: string;
  tone: "accent" | "neutral";
  detail: string;
  note: string;
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function buildMonthCalendarCells(ym: string): Array<{
  day: number | null;
  ymd: string;
}> {
  const [yStr, mStr] = ym.split("-");
  const year = Number(yStr);
  const month = Number(mStr);
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
    return [];
  }
  const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: Array<{ day: number | null; ymd: string }> = [];
  for (let i = 0; i < firstDow; i += 1) {
    cells.push({ day: null, ymd: "" });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const dd = String(d).padStart(2, "0");
    const mm = String(month).padStart(2, "0");
    cells.push({ day: d, ymd: `${year}-${mm}-${dd}` });
  }
  return cells;
}

export function MobileRecordsTab({
  data,
  onRefresh,
  onError,
}: MobileRecordsTabProps) {
  const activeYm = data.yearMonth || getKstCurrentYm();
  const todayYmd = getKstTodayYmd();
  const [changingYm, setChangingYm] = useState(false);
  const [sortDesc, setSortDesc] = useState(true);

  const myMonthlyLogs = useMemo(
    () =>
      data.attendanceLogs.filter(
        (log) =>
          log.employeeId === data.user.id && log.workDate.startsWith(activeYm)
      ),
    [data.attendanceLogs, data.user.id, activeYm]
  );

  const logByDate = useMemo(() => {
    const map = new Map<string, HrAttendanceRecord>();
    for (const log of myMonthlyLogs) {
      map.set(log.workDate, log);
    }
    return map;
  }, [myMonthlyLogs]);

  const leaveLabelByDate = useMemo(() => {
    const map = new Map<string, string>();
    const approvedLeaves = data.requests.filter(
      (r) =>
        r.employeeId === data.user.id &&
        r.status === "APPROVED" &&
        r.requestType !== "OVERTIME" &&
        r.requestType !== "GENERAL_DOC"
    );
    for (const req of approvedLeaves) {
      const s = new Date(`${req.startDate}T00:00:00Z`);
      const e = new Date(`${req.endDate}T00:00:00Z`);
      if (!Number.isFinite(s.getTime()) || !Number.isFinite(e.getTime())) continue;
      const shortLabel =
        req.requestType === "HALF_AM"
          ? "오전반차"
          : req.requestType === "HALF_PM"
          ? "오후반차"
          : HR_REQUEST_TYPE_LABELS[req.requestType] || "휴가";
      const cur = new Date(s);
      while (cur <= e) {
        const ymd = cur.toISOString().slice(0, 10);
        if (ymd.startsWith(activeYm)) {
          map.set(ymd, shortLabel);
        }
        cur.setUTCDate(cur.getUTCDate() + 1);
      }
    }
    return map;
  }, [data.requests, data.user.id, activeYm]);

  // 하단 일자별 기록: 승인된 초과근무 + 승인된 근태 내역 통합
  const approvedItems = useMemo<ApprovedRecordRow[]>(() => {
    const rows: ApprovedRecordRow[] = [];

    // 1. 승인된 초과·야간근무 (근태 원장 기준)
    for (const log of myMonthlyLogs) {
      if (log.overtimeStatus !== "APPROVED") continue;
      const otMin = log.approvedOvertimeMinutes || log.overtimeMinutes || 0;
      const nightMin = log.approvedNightMinutes || log.nightMinutes || 0;
      const parts: string[] = [];
      if (otMin > 0) parts.push(`초과 ${formatMinutesAsHoursText(otMin)}`);
      if (nightMin > 0) parts.push(`야간 ${formatMinutesAsHoursText(nightMin)}`);
      if (log.isHolidayWork) parts.push("휴일근로");
      rows.push({
        key: `ot-${log.id}`,
        sortDate: log.workDate,
        dateLabel: log.workDate,
        typeLabel: "초과근무",
        tone: "accent",
        detail: parts.length > 0 ? parts.join(" · ") : "초과 승인",
        note: log.note || log.locationName || "-",
      });
    }

    // 2. 승인된 근태·휴가 신청 내역
    for (const req of data.requests) {
      if (req.employeeId !== data.user.id) continue;
      if (req.status !== "APPROVED") continue;
      const inMonth =
        (req.startDate || "").startsWith(activeYm) ||
        (req.endDate || "").startsWith(activeYm);
      if (!inMonth) continue;

      const dateLabel =
        req.startDate === req.endDate
          ? req.startDate
          : `${req.startDate} ~ ${req.endDate}`;
      const amountText =
        req.deductDays > 0
          ? `${req.deductDays}일`
          : req.hours > 0
          ? `${req.hours}시간`
          : req.startTime && req.endTime
          ? `${req.startTime}~${req.endTime}`
          : "-";

      rows.push({
        key: `req-${req.id}`,
        sortDate: req.startDate || "",
        dateLabel,
        typeLabel: HR_REQUEST_TYPE_LABELS[req.requestType] || req.requestType,
        tone: req.requestType === "OVERTIME" ? "accent" : "neutral",
        detail: amountText,
        note: req.reason || req.title || "-",
      });
    }

    rows.sort((a, b) =>
      sortDesc
        ? b.sortDate.localeCompare(a.sortDate)
        : a.sortDate.localeCompare(b.sortDate)
    );
    return rows;
  }, [myMonthlyLogs, data.requests, data.user.id, activeYm, sortDesc]);

  const summary = useMemo(() => {
    let workDays = 0;
    let totalMinutes = 0;
    let verifyRequiredCount = 0;

    for (const log of myMonthlyLogs) {
      if (log.clockInAt) workDays += 1;
      totalMinutes += Math.max(0, log.workMinutes || 0);
      if (log.verifyStatus === "VERIFY_REQUIRED") {
        verifyRequiredCount += 1;
      }
    }
    return {
      workDays,
      totalMinutes,
      verifyRequiredCount,
    };
  }, [myMonthlyLogs]);

  const weeklyMaxMinutes = 52 * 60;
  const weeklyRatio = Math.min(
    100,
    Math.round((Math.max(0, data.myWeeklyMinutes) / weeklyMaxMinutes) * 100)
  );
  const weeklyBarColor =
    data.myWeeklyMinutes >= 45 * 60 ? "var(--hr-alert)" : "var(--hr-accent)";

  const calendarCells = useMemo(
    () => buildMonthCalendarCells(activeYm),
    [activeYm]
  );

  const handleYmChange = async (nextYm: string) => {
    if (!nextYm || changingYm) return;
    setChangingYm(true);
    try {
      await onRefresh({ ym: nextYm });
    } catch (err) {
      onError(err instanceof Error ? err.message : "요청 처리 실패");
    } finally {
      setChangingYm(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <section className="py-3 border-b border-[var(--hr-line)] flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-2">
          <HrField label="조회연월">
            <input
              type="month"
              value={activeYm}
              disabled={changingYm}
              onChange={(e) => handleYmChange(e.target.value)}
              className="hr-input w-full"
            />
          </HrField>
        </div>

        <div className="pt-2.5 border-t border-[var(--hr-border)] flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-[var(--hr-ink)] whitespace-nowrap">
              <span>주간 누적 근로시간</span>
            </span>
            <span className="font-bold text-[var(--hr-ink)] whitespace-nowrap">
              {formatMinutesAsHoursText(data.myWeeklyMinutes)} / 52시간 · {weeklyRatio}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded bg-[var(--hr-bg-sub)] border border-[var(--hr-border)] overflow-hidden">
            <div
              style={{
                width: `${weeklyRatio}%`,
                backgroundColor: weeklyBarColor,
              }}
              className="h-full transition-all duration-150 ease-out"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 border-t border-l border-[var(--hr-border)] text-center">
          <div className="p-2 border-r border-b border-[var(--hr-border)] flex flex-col gap-0.5">
            <span className="text-[10px] font-bold text-[var(--hr-ink-muted)] whitespace-nowrap">
              출근일수
            </span>
            <span className="text-xs font-bold text-[var(--hr-ink)] whitespace-nowrap">
              {summary.workDays}일
            </span>
          </div>
          <div className="p-2 border-r border-b border-[var(--hr-border)] flex flex-col gap-0.5">
            <span className="text-[10px] font-bold text-[var(--hr-ink-muted)] whitespace-nowrap">
              총근무시간
            </span>
            <span className="text-xs font-bold text-[var(--hr-ink)] whitespace-nowrap">
              {formatMinutesAsHoursText(summary.totalMinutes)}
            </span>
          </div>
          <div className="p-2 border-r border-b border-[var(--hr-border)] flex flex-col gap-0.5">
            <span className="text-[10px] font-bold text-[var(--hr-ink-muted)] whitespace-nowrap">
              확인필요 건수
            </span>
            <span className="text-xs font-bold text-[var(--hr-alert)] whitespace-nowrap">
              {summary.verifyRequiredCount}건
            </span>
          </div>
        </div>
      </section>

      <section className="py-3 border-b border-[var(--hr-line)] flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--hr-ink)] whitespace-nowrap">
            <span>달력</span>
          </span>
          <div className="flex items-center gap-2 text-[10px] font-bold whitespace-nowrap">
            <span className="text-[var(--hr-accent)] whitespace-nowrap">출퇴근</span>
            <span className="text-[var(--hr-alert)] whitespace-nowrap">확인필요</span>
            <span className="text-amber-600 dark:text-amber-400 whitespace-nowrap">근태·휴가</span>
            <span className="text-[var(--hr-muted)] whitespace-nowrap">휴무</span>
          </div>
        </div>

        <div className="grid grid-cols-7 border-t border-l border-[var(--hr-border)] text-center">
          {WEEKDAYS.map((wd, idx) => (
            <div
              key={wd}
              className={`py-1 text-[10px] font-bold border-r border-b border-[var(--hr-border)] bg-[var(--hr-bg-sub)] whitespace-nowrap ${
                idx === 0
                  ? "text-[var(--hr-alert)]"
                  : idx === 6
                  ? "text-[var(--hr-muted)]"
                  : "text-[var(--hr-ink-sub)]"
              }`}
            >
              {wd}
            </div>
          ))}
          {calendarCells.map((cell, idx) => {
            if (!cell.day) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[54px] border-r border-b border-[var(--hr-border)] bg-[var(--hr-bg-sub)]/40"
                />
              );
            }
            const log = logByDate.get(cell.ymd);
            const isPastDay = cell.ymd < todayYmd;
            const leaveLabel = isPastDay ? leaveLabelByDate.get(cell.ymd) : undefined;
            const hasVerifyReq = log?.verifyStatus === "VERIFY_REQUIRED";
            const inHm = log?.clockInAt ? formatKstTimeHm(log.clockInAt) : "";
            const outHm = log?.clockOutAt ? formatKstTimeHm(log.clockOutAt) : "";
            const hasPunch = Boolean(inHm || outHm);
            const isOffDay = isPastDay && !hasPunch && !leaveLabel;

            return (
              <div
                key={cell.ymd}
                className="min-h-[60px] px-0.5 py-1 border-r border-b border-[var(--hr-border)] flex flex-col items-center justify-start gap-0.5 overflow-hidden"
              >
                <span className="text-[11px] font-bold text-[var(--hr-ink)] leading-none whitespace-nowrap">
                  {cell.day}
                </span>
                {hasPunch ? (
                  <div className="flex flex-col items-center leading-[1.1] font-mono text-[9px] tracking-tighter mt-0.5">
                    <span
                      className={`whitespace-nowrap font-semibold ${
                        hasVerifyReq
                          ? "text-[var(--hr-alert)]"
                          : "text-[var(--hr-accent)]"
                      }`}
                    >
                      {inHm || "-"}
                    </span>
                    <span className="text-[var(--hr-ink-sub)] whitespace-nowrap">
                      {outHm || "-"}
                    </span>
                  </div>
                ) : null}
                {leaveLabel ? (
                  <span className="text-[8.5px] font-bold text-amber-600 dark:text-amber-400 leading-tight truncate max-w-full">
                    {leaveLabel}
                  </span>
                ) : isOffDay ? (
                  <span className="mt-1 text-[9px] font-semibold text-[var(--hr-muted)] leading-tight whitespace-nowrap">
                    휴무
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-3 border-b border-[var(--hr-line)] flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--hr-ink)] whitespace-nowrap">
            승인 근태·초과근무 · {approvedItems.length}건
          </span>
          <button
            type="button"
            onClick={() => setSortDesc((v) => !v)}
            className="hr-btn hr-btn-sm whitespace-nowrap"
          >
            <span>{sortDesc ? "최신순" : "일자순"}</span>
          </button>
        </div>

        {approvedItems.length === 0 ? (
          <div className="py-6 text-center text-xs text-[var(--hr-ink-muted)] border-t border-[var(--hr-border)]">
            해당 연월에 승인된 초과근무 및 근태 내역이 없습니다.
          </div>
        ) : (
          <div className="hr-grid-wrap">
            <table className="hr-grid">
              <thead>
                <tr>
                  <th className="whitespace-nowrap">일자</th>
                  <th className="whitespace-nowrap">구분</th>
                  <th className="whitespace-nowrap">승인시간·일수</th>
                  <th className="whitespace-nowrap">상태</th>
                  <th className="whitespace-nowrap">사유·내용</th>
                </tr>
              </thead>
              <tbody>
                {approvedItems.map((item) => (
                  <tr key={item.key}>
                    <td className="font-bold font-mono whitespace-nowrap">
                      {item.dateLabel}
                    </td>
                    <td className="whitespace-nowrap">
                      <HrBadge label={item.typeLabel} tone={item.tone} />
                    </td>
                    <td className="font-mono whitespace-nowrap">{item.detail}</td>
                    <td className="whitespace-nowrap">
                      <HrBadge label="승인" tone="success" />
                    </td>
                    <td className="whitespace-nowrap">{item.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
