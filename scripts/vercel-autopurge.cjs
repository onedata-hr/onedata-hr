/**
 * Vercel Auto-Purge Script (Keep Latest N Deployments + CDN Cache Purge)
 * - 기본 정책: 최신 3개 배포본만 유지하고 그 이전 배포본을 안전 삭제 (진행 중인 빌드는 제외)
 * - 사용법:
 *   node scripts/vercel-autopurge.cjs                (즉시 실행, 최신 3개 유지)
 *   node scripts/vercel-autopurge.cjs --keep 3       (유지 개수 지정)
 *   node scripts/vercel-autopurge.cjs --dry-run      (삭제 대상만 출력)
 *   node scripts/vercel-autopurge.cjs --delayed 65   (65초 대기 후 실행)
 */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const keepIdx = args.indexOf("--keep");
const KEEP_COUNT = Math.max(1, parseInt(keepIdx !== -1 ? args[keepIdx + 1] : "3", 10) || 3);

function resolveVercelToken() {
  if (process.env.VERCEL_TOKEN && process.env.VERCEL_TOKEN.trim()) {
    return process.env.VERCEL_TOKEN.trim();
  }
  const envLocalPath = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envLocalPath)) {
    const m = fs.readFileSync(envLocalPath, "utf8").match(/^VERCEL_TOKEN=(.*)$/m);
    if (m && m[1].trim()) return m[1].trim().replace(/^"|"$/g, "");
  }
  return "";
}

async function runPurge() {
  const delayIdx = args.indexOf("--delayed");
  if (delayIdx !== -1) {
    const sec = parseInt(args[delayIdx + 1] || "65", 10);
    if (sec > 0) {
      await new Promise((r) => setTimeout(r, sec * 1000));
    }
  }

  const token = resolveVercelToken();
  const projectJsonPath = path.join(process.cwd(), ".vercel", "project.json");
  if (!fs.existsSync(projectJsonPath)) {
    console.error("[Vercel Auto-Purge] .vercel/project.json 파일이 없습니다.");
    process.exit(1);
  }
  const { projectId, orgId } = JSON.parse(fs.readFileSync(projectJsonPath, "utf8"));

  if (!token) {
    console.error("[Vercel Auto-Purge] VERCEL_TOKEN 환경변수가 필요합니다.");
    process.exit(1);
  }

  // 1. 배포 목록 조회 (최신순)
  const listUrl = `https://api.vercel.com/v6/deployments?projectId=${encodeURIComponent(projectId)}&teamId=${encodeURIComponent(orgId)}&limit=100`;
  const listRes = await fetch(listUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!listRes.ok) {
    const errText = await listRes.text();
    throw new Error(`배포 목록 조회 실패 (${listRes.status}): ${errText}`);
  }
  const listData = await listRes.json();
  const deployments = Array.isArray(listData.deployments) ? listData.deployments : [];

  const inProgressStates = new Set(["BUILDING", "INITIALIZING", "QUEUED"]);
  const keepList = deployments.slice(0, KEEP_COUNT);
  const removeCandidates = deployments
    .slice(KEEP_COUNT)
    .filter((d) => !inProgressStates.has(String(d.state || "").toUpperCase()));

  console.log(
    `[Vercel Auto-Purge] 전체 배포 ${deployments.length}건 | 최신 유지 ${keepList.length}건 (기준: ${KEEP_COUNT}건) | 삭제 대상 ${removeCandidates.length}건`
  );

  let deleted = 0;
  for (const dep of removeCandidates) {
    if (dryRun) {
      console.log(`  [DRY-RUN] 삭제 예정: ${dep.uid} (${dep.url}, ${dep.state})`);
      continue;
    }
    const delUrl = `https://api.vercel.com/v13/deployments/${encodeURIComponent(dep.uid)}?teamId=${encodeURIComponent(orgId)}`;
    const delRes = await fetch(delUrl, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (delRes.ok) {
      deleted++;
      console.log(`  [삭제 완료] ${dep.uid} (${dep.url})`);
    } else {
      const msg = await delRes.text();
      console.warn(`  [삭제 실패] ${dep.uid} (${delRes.status}): ${msg}`);
    }
  }

  // 2. CDN / Data Cache 퍼지
  if (!dryRun) {
    try {
      console.log("[Vercel Auto-Purge] CDN 및 Data Cache 퍼지 실행 중...");
      execSync(`vercel.cmd cache purge --yes --scope ${orgId} --token ${token}`, {
        cwd: process.cwd(),
        stdio: "inherit",
        shell: true,
      });
    } catch (e) {
      console.warn("[Vercel Auto-Purge] 캐시 퍼지 경고:", e.message);
    }
  }

  console.log(`[Vercel Auto-Purge] 완료: 삭제 ${deleted}건, 유지 ${keepList.length}건`);
}

runPurge().catch((err) => {
  console.error("[Vercel Auto-Purge] 오류:", err.message || err);
  process.exit(1);
});
