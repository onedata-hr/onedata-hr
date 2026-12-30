"use strict";

/**
 * onedata-hr 코드 파일 계층 분류 및 기능 명세 사전 (SSOT)
 */

const { HR_STANDALONE_DESCRIPTIONS } = require("./descriptions/hrStandaloneDescriptions.cjs");

const LAYERS = [
  {
    key: "L1_SHELL_SECURITY",
    label: "진입 셸 및 보안 가드 계층",
    dirHint: "src/app/ · src/app/hr/ · src/middleware.ts",
  },
  {
    key: "L2_UI_SHARED",
    label: "공통 UI 컴포넌트 계층",
    dirHint: "src/app/hr/components/shared/*",
  },
  {
    key: "L3_UI_TABS",
    label: "메뉴 탭 화면 계층",
    dirHint: "src/app/hr/components/desktop/* · mobile/*",
  },
  {
    key: "L4_UI_SUBMODULES",
    label: "도메인 하위 패널·모달·타입 계층",
    dirHint: "src/app/hr/components/*",
  },
  {
    key: "L6_API_ROUTES",
    label: "백엔드 API 라우트 계층",
    dirHint: "src/app/api/hr/**",
  },
  {
    key: "L7_LINKED_ROUTES",
    label: "독립 HR 웹앱 라우트 계층",
    dirHint: "src/app/hr/** · public/hr-*",
  },
  {
    key: "L8_DOMAIN_LIBS",
    label: "공통 도메인·보안·연동 라이브러리 계층",
    dirHint: "src/lib/*",
  },
  {
    key: "L9_DB_RPA_SCRIPTS",
    label: "명세 스크립트 계층",
    dirHint: "scripts/*.cjs",
  },
];

const CORE_FILES = {
  "src/app/layout.tsx": {
    layer: "L1_SHELL_SECURITY",
    menuId: "HR_SHELL",
    description:
      "onedata-hr 루트 레이아웃. HTML 문서 골격, 뷰포트, PWA 매니페스트, 파비콘 및 전역 스타일시트를 적용한다.",
  },
  "src/app/globals.css": {
    layer: "L1_SHELL_SECURITY",
    menuId: "HR_SHELL",
    description:
      "전역 스타일시트. Tailwind CSS 기본 레이어, 색상 변수, 폰트 스택 및 스크롤바 스타일을 정의한다.",
  },
  "src/middleware.ts": {
    layer: "L1_SHELL_SECURITY",
    menuId: "HR_SECURITY",
    description:
      "Next.js 미들웨어. 클라이언트 위조 x-hr-* 헤더를 제거하고 /api/hr/* 쿠키 세션 검증, 소스맵 차단 및 캐시 비활성화 보안 헤더를 적용한다.",
  },
  "src/lib/piiCrypto.ts": {
    layer: "L8_DOMAIN_LIBS",
    menuId: "HR_SECURITY",
    description:
      "개인정보 암호화 및 비밀번호 해시 모듈. 주민등록번호·계좌번호·연락처 AES-256-GCM 암호화·복호화·마스킹과 scrypt 비밀번호 해시·검증을 제공한다.",
  },
  "src/lib/supabaseErp.ts": {
    layer: "L8_DOMAIN_LIBS",
    menuId: "HR_DB",
    description:
      "DB 연결 관리 모듈. 환경변수 기반 Supabase 서비스 롤 클라이언트와 PostgreSQL 커넥션 풀(pg Pool) 싱글턴을 제공한다.",
  },
  "scripts/generate_code_file_spec.cjs": {
    layer: "L9_DB_RPA_SCRIPTS",
    menuId: "SPEC_SYSTEM",
    description:
      "코드 파일 명세서 및 AST 매니페스트 자동 생성·검증 스크립트. docs/CODE_FILE_SPECIFICATION.md와 docs/code_file_manifest.json을 동기화하고 정합성을 검증한다.",
  },
  "scripts/code_file_descriptions.cjs": {
    layer: "L9_DB_RPA_SCRIPTS",
    menuId: "SPEC_SYSTEM",
    description:
      "코드 파일 계층 분류 및 기능 명세 사전 진입 모듈. HR 독립 프로젝트 계층 메타데이터와 파일 설명 사전을 병합하여 내보낸다.",
  },
  "scripts/descriptions/hrStandaloneDescriptions.cjs": {
    layer: "L9_DB_RPA_SCRIPTS",
    menuId: "SPEC_SYSTEM",
    description:
      "HR 도메인 코드 파일 기능 설명 사전. src/app/hr, src/app/api/hr, src/lib/hr* 파일별 계층·메뉴·설명을 정의한다.",
  },
};

const FILES = {
  ...CORE_FILES,
  ...HR_STANDALONE_DESCRIPTIONS,
};

module.exports = {
  LAYERS,
  FILES,
};
