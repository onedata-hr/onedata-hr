import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureHrStandaloneSchema } from "@/lib/hrStandaloneSchema";
import { getErpPool } from "@/lib/supabaseErp";
import {
  extractHrRequestClientIp,
  getHrSessionFromRequest,
} from "@/lib/hrStandaloneSession";
import {
  ACTIVE_PRIVACY_CONSENT_FORM_CODE,
  ACTIVE_PRIVACY_CONSENT_VERSION,
  PRIVACY_CONSENT_FORM_V1,
  type HrPrivacyConsentFormSpec,
} from "@/lib/hrPrivacyConsentForm";
import type { HrPrivacyConsentRecord } from "@/lib/hrStandaloneTypes";

export const dynamic = "force-dynamic";

function toKstDateCompact(date: Date): string {
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(kst.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function generateBiometricAuthCode(params: {
  prefix: "BIO" | "CON";
  employeeId: number;
  consentVersion: string;
  gpsConsentStatus: string;
  biometricToken: string;
  credentialId: string;
  now: Date;
}): string {
  const ymd = toKstDateCompact(params.now);
  const salt = crypto.randomBytes(8).toString("hex");
  const raw = [
    params.employeeId,
    params.consentVersion,
    params.gpsConsentStatus,
    params.biometricToken,
    params.credentialId,
    params.now.toISOString(),
    salt,
  ].join("|");
  const hash = crypto.createHash("sha256").update(raw, "utf8").digest("hex").toUpperCase();
  return `${params.prefix}-${ymd}-${hash.slice(0, 8)}-${hash.slice(8, 12)}`;
}

async function ensureActiveConsentForm(): Promise<HrPrivacyConsentFormSpec> {
  const pool = getErpPool();
  await pool.query(
    `INSERT INTO hr_sa_consent_forms (form_code, version, title, content_json, is_active)
     VALUES ($1, $2, $3, $4, TRUE)
     ON CONFLICT (form_code, version) DO NOTHING`,
    [
      ACTIVE_PRIVACY_CONSENT_FORM_CODE,
      ACTIVE_PRIVACY_CONSENT_VERSION,
      PRIVACY_CONSENT_FORM_V1.title,
      JSON.stringify(PRIVACY_CONSENT_FORM_V1),
    ]
  );

  const res = await pool.query<{
    form_code: string;
    version: string;
    title: string;
    content_json: string;
  }>(
    `SELECT form_code, version, title, content_json
     FROM hr_sa_consent_forms
     WHERE form_code = $1 AND is_active = TRUE
     ORDER BY id DESC
     LIMIT 1`,
    [ACTIVE_PRIVACY_CONSENT_FORM_CODE]
  );
  const row = res.rows[0];
  if (!row) return PRIVACY_CONSENT_FORM_V1;
  try {
    const parsed = JSON.parse(row.content_json) as HrPrivacyConsentFormSpec;
    return {
      ...PRIVACY_CONSENT_FORM_V1,
      ...parsed,
      formCode: row.form_code,
      version: row.version,
      title: row.title || parsed.title || PRIVACY_CONSENT_FORM_V1.title,
    };
  } catch {
    return PRIVACY_CONSENT_FORM_V1;
  }
}

export async function GET(req: Request) {
  try {
    await ensureHrStandaloneSchema();
    const session = await getHrSessionFromRequest(req);
    if (!session) {
      return NextResponse.json(
        { success: false, error: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    const form = await ensureActiveConsentForm();
    const pool = getErpPool();
    const reqUrl = new URL(req.url);
    const requestedEmpId = Number(reqUrl.searchParams.get("employeeId") || 0);
    const isAdminOrManager =
      session.roleCode === "ADMIN" || session.roleCode === "MANAGER";
    const targetEmpId =
      requestedEmpId > 0 && isAdminOrManager ? requestedEmpId : session.uid;

    const historyRes = await pool.query<{
      id: number;
      employee_id: number;
      form_code: string;
      consent_version: string;
      notice_acknowledged: boolean;
      gps_consent_status: string;
      biometric_auth_code: string;
      biometric_method: string;
      device_label: string;
      responded_at: Date;
      form_content_hash: string;
      form_content_snapshot: string;
    }>(
      `SELECT id, employee_id, form_code, consent_version, notice_acknowledged,
              gps_consent_status, biometric_auth_code, biometric_method, device_label,
              responded_at,
              COALESCE(form_content_hash, '') AS form_content_hash,
              COALESCE(form_content_snapshot, '') AS form_content_snapshot
       FROM hr_sa_privacy_consents
       WHERE employee_id = $1 AND form_code = $2
       ORDER BY responded_at DESC, id DESC`,
      [targetEmpId, form.formCode]
    );

    const history: HrPrivacyConsentRecord[] = historyRes.rows.map((r) => ({
      id: Number(r.id),
      employeeId: Number(r.employee_id),
      formCode: String(r.form_code),
      consentVersion: String(r.consent_version),
      noticeAcknowledged: Boolean(r.notice_acknowledged),
      gpsConsentStatus:
        String(r.gps_consent_status).toUpperCase() === "DISAGREED"
          ? "DISAGREED"
          : "AGREED",
      biometricAuthCode: String(r.biometric_auth_code),
      biometricMethod: String(r.biometric_method || "WEBAUTHN_AUTH"),
      deviceLabel: String(r.device_label || ""),
      respondedAt: new Date(r.responded_at).toISOString(),
      formContentHash: String(r.form_content_hash || ""),
      formContentSnapshot: String(r.form_content_snapshot || ""),
    }));

    const myConsent =
      history.find((h) => h.consentVersion === form.version) || null;

    return NextResponse.json({
      success: true,
      form,
      myConsent,
      history,
    });
  } catch (err) {
    console.error("[GET /api/hr/consents]", err);
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "개인정보 동의서 조회 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await ensureHrStandaloneSchema();
    const session = await getHrSessionFromRequest(req);
    if (!session) {
      return NextResponse.json(
        { success: false, error: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const noticeAcknowledged = Boolean(body.noticeAcknowledged);
    const gpsConsentStatus = String(body.gpsConsentStatus || "").toUpperCase();
    const biometricToken = String(body.biometricToken || "").trim();
    const rawMethod = String(body.biometricMethod || "").toUpperCase();
    const biometricMethod =
      biometricToken
        ? rawMethod === "WEBAUTHN_REG"
          ? "WEBAUTHN_REG"
          : "WEBAUTHN_AUTH"
        : "SESSION_AUTH";
    const deviceUid = String(body.deviceUid || "").trim().slice(0, 80);

    if (!noticeAcknowledged) {
      return NextResponse.json(
        {
          success: false,
          error: "제1~4항과 제6항 개인정보 처리 안내 확인 체크가 필요합니다.",
        },
        { status: 400 }
      );
    }

    if (gpsConsentStatus !== "AGREED" && gpsConsentStatus !== "DISAGREED") {
      return NextResponse.json(
        {
          success: false,
          error: "개인위치정보 수집·이용에 대한 동의 또는 부동의를 선택하십시오.",
        },
        { status: 400 }
      );
    }

    const pool = getErpPool();
    const form = await ensureActiveConsentForm();

    // 1. 생체인증 토큰이 전달된 경우 서버측 검증, 미전달(우회 모드) 시 로그인 세션 인증으로 처리
    let challengeIdToDelete: number | null = null;
    if (biometricToken) {
      const chRes = await pool.query<{ id: number }>(
        `SELECT id
         FROM hr_sa_webauthn_challenges
         WHERE employee_id = $1
           AND token = $2
           AND verified_at IS NOT NULL
           AND expires_at > NOW()
         ORDER BY id DESC
         LIMIT 1`,
        [session.uid, biometricToken]
      );
      const ch = chRes.rows[0];
      if (!ch) {
        return NextResponse.json(
          {
            success: false,
            error: "생체인증 확인이 만료되었거나 유효하지 않습니다. 다시 인증하십시오.",
          },
          { status: 401 }
        );
      }
      challengeIdToDelete = ch.id;
    }

    const credRes = await pool.query<{ credential_id: string; device_label: string }>(
      `SELECT credential_id, device_label
       FROM hr_sa_webauthn_credentials
       WHERE employee_id = $1
       ORDER BY id DESC
       LIMIT 1`,
      [session.uid]
    );
    const cred = credRes.rows[0];
    const credentialId = biometricToken ? String(cred?.credential_id || "") : "";
    const deviceLabel = biometricToken
      ? String(cred?.device_label || "")
      : "세션 본인확인";
    const clientIp = extractHrRequestClientIp(req);
    const now = new Date();

    const biometricAuthCode = generateBiometricAuthCode({
      prefix: biometricToken ? "BIO" : "CON",
      employeeId: session.uid,
      consentVersion: form.version,
      gpsConsentStatus,
      biometricToken: biometricToken || `session:${session.uid}`,
      credentialId,
      now,
    });

    const formContentSnapshot = JSON.stringify(form);
    const formContentHash = crypto
      .createHash("sha256")
      .update(formContentSnapshot, "utf8")
      .digest("hex");

    const client = await pool.connect();
    let insertedId = 0;
    let respondedAtIso = now.toISOString();
    try {
      await client.query("BEGIN");
      if (challengeIdToDelete !== null) {
        await client.query(
          `DELETE FROM hr_sa_webauthn_challenges WHERE id = $1`,
          [challengeIdToDelete]
        );
      }
      const insRes = await client.query<{ id: number; responded_at: Date }>(
        `INSERT INTO hr_sa_privacy_consents (
           employee_id, form_code, consent_version, notice_acknowledged,
           gps_consent_status, biometric_auth_code, biometric_method,
           webauthn_credential_id, device_uid, device_label, client_ip,
           form_content_snapshot, form_content_hash, responded_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW())
         RETURNING id, responded_at`,
        [
          session.uid,
          form.formCode,
          form.version,
          noticeAcknowledged,
          gpsConsentStatus,
          biometricAuthCode,
          biometricMethod,
          credentialId,
          deviceUid,
          deviceLabel,
          clientIp,
          formContentSnapshot,
          formContentHash,
        ]
      );
      insertedId = Number(insRes.rows[0].id);
      respondedAtIso = new Date(insRes.rows[0].responded_at).toISOString();
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }

    const consent: HrPrivacyConsentRecord = {
      id: insertedId,
      employeeId: session.uid,
      formCode: form.formCode,
      consentVersion: form.version,
      noticeAcknowledged,
      gpsConsentStatus: gpsConsentStatus as "AGREED" | "DISAGREED",
      biometricAuthCode,
      biometricMethod,
      deviceLabel,
      respondedAt: respondedAtIso,
      formContentHash,
      formContentSnapshot,
    };

    return NextResponse.json({
      success: true,
      consent,
    });
  } catch (err) {
    console.error("[POST /api/hr/consents]", err);
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "개인정보 동의서 저장 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
