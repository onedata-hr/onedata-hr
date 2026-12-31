"use client";

import React, { useMemo, useState } from "react";
import { Check, Clock, FileCheck2, MapPin, X } from "lucide-react";
import type {
  HrApprovalStatus,
  HrBootstrapPayload,
} from "@/lib/hrStandaloneTypes";
import {
  HR_APPROVAL_STATUS_LABELS,
  HR_REQUEST_TYPE_LABELS,
  HR_VERIFY_METHOD_LABELS,
} from "@/lib/hrStandaloneTypes";
import {
  formatKstTimeHm,
  formatMinutesAsHoursText,
} from "@/lib/hrStandaloneDomain";
import { hrApiFetch } from "@/lib/hrClientApi";
import { HrBadge } from "../shared/HrSharedUi";

export interface MobileApprovalTabProps {
  data: HrBootstrapPayload;
  onRefresh: (opts?: { ym?: string; date?: string }) => Promise<void>;
  onError: (message: string) => void;
  onNotify: (message: string) => void;
}

type ApproverSection = "REQUESTS" | "ATTENDANCE_VERIFY" | "OVERTIME";

export function MobileApprovalTab({
  data,
  onRefresh,
  onError,
  onNotify,
}: MobileApprovalTabProps) {
  const isManagerOrAdmin = data.user.roleCode !== "EMPLOYEE";
  const [section, setSection] = useState<ApproverSection>("REQUESTS");
  const [reqStatusFilter, setReqStatusFilter] = useState<"PENDING" | "ALL" | HrApprovalStatus>("PENDING");
  const [commentById, setCommentById] = useState<Record<number, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const actionableRequests = useMemo(() => {
    return data.requests.filter((req) => {
      if (req.employeeId === data.user.id) return false;
      const isDirectApprover =
        req.approverId === data.user.id ||
        (req.approvalSteps || []).some(
          (s) => s.approverId === data.user.id
        );
      return isDirectApprover || isManagerOrAdmin;
    });
  }, [data.requests, data.user.id, isManagerOrAdmin]);

  const pendingReqCount = useMemo(
    () => actionableRequests.filter((r) => r.status === "PENDING").length,
    [actionableRequests]
  );

  const filteredRequests = useMemo(() => {
    if (reqStatusFilter === "ALL") return actionableRequests;
    return actionableRequests.filter((r) => r.status === reqStatusFilter);
  }, [actionableRequests, reqStatusFilter]);

  const verifyRequiredLogs = useMemo(() => {
    return data.attendanceLogs.filter(
      (a) => a.verifyStatus === "VERIFY_REQUIRED" && a.employeeId !== data.user.id
    );
  }, [data.attendanceLogs, data.user.id]);

  const pendingOvertimeLogs = useMemo(() => {
    return data.attendanceLogs.filter(
      (a) => a.overtimeStatus === "PENDING" && a.employeeId !== data.user.id
    );
  }, [data.attendanceLogs, data.user.id]);

  const handleDecideRequest = async (
    id: number,
    decision: "APPROVED" | "REJECTED"
  ) => {
    const comment = (commentById[id] || "").trim();
    if (decision === "REJECTED" && !comment) {
      onError("반려 사유를 입력하십시오.");
      return;
    }
    setBusyKey(`req:${id}`);
    try {
      await hrApiFetch("/api/hr/requests", {
        method: "POST",
        body: JSON.stringify({
          action: "DECIDE",
          id,
          decision,
          comment,
        }),
      });
      setCommentById((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      await onRefresh();
      onNotify(decision === "APPROVED" ? "승인 완료" : "반려 완료");
    } catch (err) {
      onError(err instanceof Error ? err.message : "결재 처리 실패");
    } finally {
      setBusyKey(null);
    }
  };

  const handleVerifyAttendance = async (id: number) => {
    setBusyKey(`ver:${id}`);
    try {
      await hrApiFetch("/api/hr/attendance", {
        method: "POST",
        body: JSON.stringify({
          action: "ADMIN_VERIFY",
          id,
          note: "모바일 결재자 확정",
        }),
      });
      await onRefresh();
      onNotify("출퇴근 정상인증 확정 완료");
    } catch (err) {
      onError(err instanceof Error ? err.message : "출퇴근 확정 실패");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDecideOvertime = async (
    id: number,
    decision: "APPROVED" | "REJECTED"
  ) => {
    setBusyKey(`ot:${id}`);
    try {
      await hrApiFetch("/api/hr/attendance", {
        method: "POST",
        body: JSON.stringify({
          action: "ADMIN_OVERTIME_DECIDE",
          id,
          decision,
        }),
      });
      await onRefresh();
      onNotify(decision === "APPROVED" ? "초과근무 승인 완료" : "초과근무 반려 완료");
    } catch (err) {
      onError(err instanceof Error ? err.message : "초과근무 결재 실패");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* 상단 결재함 세그먼트 탭 */}
      <div className="grid grid-cols-3 gap-1.5 border-b border-[var(--hr-line)] pb-2.5">
        <button
          type="button"
          onClick={() => setSection("REQUESTS")}
          className={`hr-btn h-10 text-xs justify-center whitespace-nowrap ${
            section === "REQUESTS" ? "hr-btn-primary" : ""
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
          <span>신청결재</span>
          {pendingReqCount > 0 ? (
            <span className="ml-0.5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
              {pendingReqCount}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={() => setSection("ATTENDANCE_VERIFY")}
          className={`hr-btn h-10 text-xs justify-center whitespace-nowrap ${
            section === "ATTENDANCE_VERIFY" ? "hr-btn-primary" : ""
          }`}
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>출퇴근확인</span>
          {verifyRequiredLogs.length > 0 ? (
            <span className="ml-0.5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
              {verifyRequiredLogs.length}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={() => setSection("OVERTIME")}
          className={`hr-btn h-10 text-xs justify-center whitespace-nowrap ${
            section === "OVERTIME" ? "hr-btn-primary" : ""
          }`}
        >
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>초과승인</span>
          {pendingOvertimeLogs.length > 0 ? (
            <span className="ml-0.5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
              {pendingOvertimeLogs.length}
            </span>
          ) : null}
        </button>
      </div>

      {/* 1. 휴가·근태 신청 결재 */}
      {section === "REQUESTS" ? (
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--hr-ink)] whitespace-nowrap">
              근태·휴가 결재함 ({filteredRequests.length}건)
            </span>
            <div className="flex items-center gap-1">
              {(
                [
                  { key: "PENDING", label: "대기" },
                  { key: "APPROVED", label: "승인" },
                  { key: "REJECTED", label: "반려" },
                  { key: "ALL", label: "전체" },
                ] as const
              ).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setReqStatusFilter(f.key)}
                  className={`hr-btn hr-btn-sm ${
                    reqStatusFilter === f.key ? "hr-btn-primary" : ""
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--hr-ink-muted)] border border-[var(--hr-line)] rounded-lg">
              결재 대상 내역이 없습니다.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {filteredRequests.map((req) => {
                const statusTone =
                  req.status === "APPROVED"
                    ? "success"
                    : req.status === "REJECTED"
                    ? "danger"
                    : "warning";
                const canDecide =
                  req.status === "PENDING" &&
                  (req.approverId === data.user.id ||
                    data.user.roleCode === "ADMIN" ||
                    (req.approverId === null && isManagerOrAdmin));
                const busy = busyKey === `req:${req.id}`;

                return (
                  <div
                    key={req.id}
                    className="rounded-lg border border-[var(--hr-line)] bg-[var(--hr-paper)] p-3 flex flex-col gap-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <HrBadge
                          label={HR_REQUEST_TYPE_LABELS[req.requestType]}
                          tone="primary"
                        />
                        <span className="font-bold text-[var(--hr-ink)] truncate">
                          {req.title}
                        </span>
                      </div>
                      <HrBadge
                        label={HR_APPROVAL_STATUS_LABELS[req.status]}
                        tone={statusTone}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--hr-ink-sub)]">
                      <span className="font-semibold text-[var(--hr-ink)] whitespace-nowrap">
                        {req.employeeName} · {req.departmentName}
                      </span>
                      <span className="font-mono whitespace-nowrap">
                        {req.startDate === req.endDate
                          ? req.startDate
                          : `${req.startDate} ~ ${req.endDate}`}
                        {req.deductDays > 0 ? ` (${req.deductDays}일)` : req.hours > 0 ? ` (${req.hours}시간)` : ""}
                      </span>
                    </div>

                    {req.reason ? (
                      <div className="rounded bg-[var(--hr-tint)] px-2.5 py-2 text-[11px] text-[var(--hr-ink)] leading-relaxed">
                        {req.reason}
                      </div>
                    ) : null}

                    {canDecide ? (
                      <div className="flex flex-col gap-2 pt-1 border-t border-[var(--hr-line)]">
                        <input
                          type="text"
                          value={commentById[req.id] || ""}
                          onChange={(e) =>
                            setCommentById((prev) => ({
                              ...prev,
                              [req.id]: e.target.value,
                            }))
                          }
                          placeholder="결재 의견 (반려 시 필수)"
                          className="hr-input h-9 text-xs"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDecideRequest(req.id, "REJECTED")}
                            className="hr-btn hr-btn-danger h-9 justify-center text-xs"
                          >
                            <X className="w-3.5 h-3.5 shrink-0" />
                            <span>반려</span>
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDecideRequest(req.id, "APPROVED")}
                            className="hr-btn hr-btn-primary h-9 justify-center text-xs"
                          >
                            <Check className="w-3.5 h-3.5 shrink-0" />
                            <span>승인</span>
                          </button>
                        </div>
                      </div>
                    ) : req.approverComment ? (
                      <div className="text-[11px] text-[var(--hr-ink-muted)]">
                        결재의견: {req.approverComment}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : null}

      {/* 2. 허용범위 외 출퇴근 확인필요 확정 */}
      {section === "ATTENDANCE_VERIFY" ? (
        <section className="flex flex-col gap-2.5">
          <div className="text-xs font-bold text-[var(--hr-ink)]">
            출퇴근 확인필요 ({verifyRequiredLogs.length}건)
          </div>

          {verifyRequiredLogs.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--hr-ink-muted)] border border-[var(--hr-line)] rounded-lg">
              확인필요 출퇴근 기록이 없습니다.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {verifyRequiredLogs.map((log) => {
                const busy = busyKey === `ver:${log.id}`;
                return (
                  <div
                    key={log.id}
                    className="rounded-lg border border-[var(--hr-line)] bg-[var(--hr-paper)] p-3 flex flex-col gap-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--hr-ink)] whitespace-nowrap">
                        {log.employeeName} · {log.departmentName}
                      </span>
                      <HrBadge
                        label={HR_VERIFY_METHOD_LABELS[log.verifyMethod]}
                        tone="alert"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--hr-ink-sub)] font-mono">
                      <span>{log.workDate}</span>
                      <span>
                        출근 {formatKstTimeHm(log.clockInAt)} / 퇴근{" "}
                        {formatKstTimeHm(log.clockOutAt)}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--hr-ink-sub)]">
                      근무지: {log.locationName || "-"}
                      {log.distanceMeters !== null ? ` · ${log.distanceMeters}m` : ""}
                      {log.clientIp ? ` · IP ${log.clientIp}` : ""}
                    </div>
                    {log.outOfRangeReason ? (
                      <div className="rounded bg-[var(--hr-tint)] px-2.5 py-1.5 text-[11px] text-[var(--hr-ink)]">
                        위치사유: {log.outOfRangeReason}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleVerifyAttendance(log.id)}
                      className="hr-btn hr-btn-primary h-9 justify-center text-xs"
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>정상인증 확정</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : null}

      {/* 3. 초과근무 미승인 결재 */}
      {section === "OVERTIME" ? (
        <section className="flex flex-col gap-2.5">
          <div className="text-xs font-bold text-[var(--hr-ink)]">
            초과근무 승인대기 ({pendingOvertimeLogs.length}건)
          </div>

          {pendingOvertimeLogs.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--hr-ink-muted)] border border-[var(--hr-line)] rounded-lg">
              승인 대기 중인 초과근무가 없습니다.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {pendingOvertimeLogs.map((log) => {
                const busy = busyKey === `ot:${log.id}`;
                return (
                  <div
                    key={log.id}
                    className="rounded-lg border border-[var(--hr-line)] bg-[var(--hr-paper)] p-3 flex flex-col gap-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--hr-ink)] whitespace-nowrap">
                        {log.employeeName} · {log.departmentName}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--hr-ink-sub)]">
                        {log.workDate}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--hr-ink-sub)]">
                      <span>
                        실근로 {formatMinutesAsHoursText(log.workMinutes)}
                      </span>
                      <span className="font-bold text-[var(--hr-alert)]">
                        초과 {formatMinutesAsHoursText(log.overtimeMinutes)}
                        {log.nightMinutes > 0
                          ? ` · 야간 ${formatMinutesAsHoursText(log.nightMinutes)}`
                          : ""}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDecideOvertime(log.id, "REJECTED")}
                        className="hr-btn hr-btn-danger h-9 justify-center text-xs"
                      >
                        <X className="w-3.5 h-3.5 shrink-0" />
                        <span>반려</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDecideOvertime(log.id, "APPROVED")}
                        className="hr-btn hr-btn-primary h-9 justify-center text-xs"
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>초과 승인</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
