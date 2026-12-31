# `www.dragonrpa.co.kr/erp` 코드 파일 목록 및 기능 명세서 (SSOT)

> [!NOTE]
> 본 문서는 전사 시스템 개발 표준 헌장 **1.5조** 및 **카테고리 XV(15.1~15.5조)**에 따라 TypeScript AST 분석 엔진(`scripts/generate_code_file_spec.cjs`)과 기능 설명 사전(`scripts/code_file_descriptions.cjs`)으로 생성되는 단일 진실의 원천(SSOT)이다.

- **대상 서비스**: `https://www.dragonrpa.co.kr/erp` (드래곤알피에이 통합 ERP & 그룹웨어 웹앱)
- **스키마 버전 / 무결성 지문**: `v1.0.0` / `c364ecddc2547cce`
- **총 구성 코드 파일**: **91개** (55,953줄, 2,052.3 KB)
- **기계 판독 매니페스트**: [code_file_manifest.json](file:///D:/01.AntiGravity/onedata-hr/docs/code_file_manifest.json)
- **비대상 경계**: 동일 저장소 내 공식 홈페이지·스토어·스케치 릴레이·배포 정리 파일(2개)은 부록 B에 분리 명시한다.

---

## 제1장. 개요 및 계층별 요약

### 1.1 아키텍처 구성 및 계층별 통계

| 계층 코드 | 계층명 | 대상 경로 범위 | 파일 수 | 총 라인 수 | 총 용량(KB) | 명세 시작 라인 |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| `L1_SHELL_SECURITY` | 진입 셸 및 보안 가드 계층 | src/app/ · src/app/hr/ · src/middleware.ts | 8 | 1,441 | 44.5 | L161 |
| `L2_UI_SHARED` | 공통 UI 컴포넌트 계층 | src/app/hr/components/shared/* | 7 | 2,090 | 71.7 | L229 |
| `L3_UI_TABS` | 메뉴 탭 화면 계층 | src/app/hr/components/desktop/* · mobile/* | 22 | 23,166 | 871.4 | L289 |
| `L4_UI_SUBMODULES` | 도메인 하위 패널·모달·타입 계층 | src/app/hr/components/* | 9 | 6,202 | 232.1 | L469 |
| `L6_API_ROUTES` | 백엔드 API 라우트 계층 | src/app/api/hr/** | 24 | 13,632 | 470.4 | L545 |
| `L7_LINKED_ROUTES` | 독립 HR 웹앱 라우트 계층 | src/app/hr/** · public/hr-* | 0 | 0 | 0 | L741 |
| `L8_DOMAIN_LIBS` | 공통 도메인·보안·연동 라이브러리 계층 | src/lib/* | 18 | 7,217 | 272.4 | L745 |
| `L9_DB_RPA_SCRIPTS` | 명세 스크립트 계층 | scripts/*.cjs | 3 | 2,205 | 89.8 | L893 |
| **합계** | **전체 9개 계층** | **`/erp` 종단 의존성 범위 전수** | **91** | **55,953** | **2,052.3** | **L159** |

### 1.2 전체 목차 및 시작 라인 색인

- **제1장. 개요 및 계층별 요약**: L14
- **제2장. 코드 최적화 레이더 (헌장 15.3조 정량 지표)**: L57
- **제3장. 7개 그룹·34개 `ErpMenuKey` 메뉴 ↔ UI 탭 ↔ API ↔ 권한키 1:1 매핑 총괄표**: L150
- **제4장. 계층별 전체 코드 파일 상세 기능 명세 (91개 전수)**: L159
  - **4.1 `L1_SHELL_SECURITY` (진입 셸 및 보안 가드 계층, 8개)**: L161
  - **4.2 `L2_UI_SHARED` (공통 UI 컴포넌트 계층, 7개)**: L229
  - **4.3 `L3_UI_TABS` (메뉴 탭 화면 계층, 22개)**: L289
  - **4.4 `L4_UI_SUBMODULES` (도메인 하위 패널·모달·타입 계층, 9개)**: L469
  - **4.5 `L6_API_ROUTES` (백엔드 API 라우트 계층, 24개)**: L545
  - **4.6 `L7_LINKED_ROUTES` (독립 HR 웹앱 라우트 계층, 0개)**: L741
  - **4.7 `L8_DOMAIN_LIBS` (공통 도메인·보안·연동 라이브러리 계층, 18개)**: L745
  - **4.8 `L9_DB_RPA_SCRIPTS` (명세 스크립트 계층, 3개)**: L893
- **부록 A. ERP 참조 정적 문서 목록 (0종)**: L923
- **부록 B. 동일 저장소 내 비ERP 제외 파일 경계 (2개)**: L932

### 1.3 명세 동기화·검증·영향도 조회 명령

| 목적 | 실행 명령 (Windows PowerShell 기준) | 동작 |
| :--- | :--- | :--- |
| 명세서·매니페스트 재생성 | `npm.cmd run spec:sync` | AST 재분석 후 JSON 매니페스트 및 마크다운 명세서 동기화 |
| 정합성·규정 게이트 검증 | `npm.cmd run spec:verify` | 파일 누락·설명 미기재·금지 수식어·민감문자·동기화 상태 검사 (`exit 0`) |
| 수정 전 영향도 조회 | `npm.cmd run spec:query -- <검색어>` | 파일·심볼·테이블·`menuId` 검색 및 `importedBy` 역참조 목록 출력 |

---

## 제2장. 코드 최적화 레이더 (헌장 15.3조 정량 지표)

### 2.1 비대 코드 모듈 (`GOD_FILE`: 7개) 및 대용량 정적 데이터 (`LARGE_STATIC_DATA`: 0개)

코드 파일(`.ts`, `.tsx`, `.cjs`) 기준 `1,500줄 이상` 또는 `80KB 초과` 항목을 `GOD_FILE`로 분류하고, `.json` 및 `src/app/erp/data/*` 정적 데이터 파일은 `LARGE_STATIC_DATA`로 분리 표기한다.

#### 2.1.1 비대 코드 모듈 (`GOD_FILE`)

| 순위 | 파일 경로 | 계층 | 라인 수 | 용량(KB) | `Fan-In` | 권고 분할 경계 |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| 1 | `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx` | `L3_UI_TABS` | 2084 | 81.5 | 1 | 순수 계산 헬퍼(`*Helpers.ts`)·커스텀 훅(`use*.ts`)·하위 모달 분리 |
| 2 | `src/app/hr/components/desktop/DesktopContractCertView.tsx` | `L3_UI_TABS` | 1672 | 66.5 | 1 | 순수 계산 헬퍼(`*Helpers.ts`)·커스텀 훅(`use*.ts`)·하위 모달 분리 |
| 3 | `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx` | `L3_UI_TABS` | 1654 | 62.1 | 17 | 순수 계산 헬퍼(`*Helpers.ts`)·커스텀 훅(`use*.ts`)·하위 모달 분리 |
| 4 | `src/app/api/hr/bootstrap/route.ts` | `L6_API_ROUTES` | 1580 | 60.8 | 0 | 도메인 쿼리·계산 서비스(`src/lib/`) 및 액션별 핸들러 분리 |
| 5 | `src/app/hr/components/desktop/DesktopLeavePromotionPanel.tsx` | `L3_UI_TABS` | 1560 | 59.7 | 1 | 순수 계산 헬퍼(`*Helpers.ts`)·커스텀 훅(`use*.ts`)·하위 모달 분리 |
| 6 | `src/app/hr/components/desktop/DesktopLeaveCalendarDashboard.tsx` | `L3_UI_TABS` | 1541 | 56.4 | 1 | 순수 계산 헬퍼(`*Helpers.ts`)·커스텀 훅(`use*.ts`)·하위 모달 분리 |
| 7 | `src/app/api/hr/attendance/route.ts` | `L6_API_ROUTES` | 1507 | 52.2 | 0 | 도메인 쿼리·계산 서비스(`src/lib/`) 및 액션별 핸들러 분리 |

#### 2.1.2 대용량 정적 데이터 (`LARGE_STATIC_DATA`)

| 파일 경로 | 계층 | 라인 수 | 용량(KB) | 용도 |
| :--- | :--- | :---: | :---: | :--- |

### 2.2 고결합 허브 모듈 (`HIGH_COUPLING_HUB`, `Fan-In >= 8`: 8개)

| 순위 | 파일 경로 | 계층 | `Fan-In` | 규모(줄 / KB) | 주요 역할 |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `src/lib/hrStandaloneTypes.ts` | `L8_DOMAIN_LIBS` | 57 | 987L / 24.9KB | 독립 인사·근태 웹앱 전 계층 공용 타입·상수·한글 레이블 매핑 및 부트스트랩 응답 인터페이스(HrBootstrapPayload)를 정의하는 SSOT 모듈 |
| 2 | `src/lib/hrClientApi.ts` | `L8_DOMAIN_LIBS` | 35 | 146L / 4.4KB | 독립 인사·근태 클라이언트 fetch 오류 검증 래퍼(hrApiFetch), SheetJS 기반 엑셀(.xlsx) 내보내기(exportHrRowsToXlsx) 및 원화 통화 포맷 함수를 제공하는 유틸 모듈 |
| 3 | `src/app/hr/components/shared/HrSharedUi.tsx` | `L2_UI_SHARED` | 33 | 415L / 13.3KB | 독립 인사·근태 공용 UI 모듈. 상태 배지(HrBadge), 세로 스택 입력 필드(HrField), 오류 표시 모달(HrErrorModal), 캔버스 자필 전자서명 패드(HrSignatureCanvas) 및 모바일 전용 바텀시트 선택기(HrMobileSelect)를 제공한다. |
| 4 | `src/lib/hrStandaloneDomain.ts` | `L8_DOMAIN_LIBS` | 30 | 841L / 26.5KB | Haversine GPS 거리 계산, 공인IP 패턴 매칭, 출퇴근 인증 판정, 근로시간·연차 차감일수 산출, 4대보험·원천세 급여 계산 및 계약서 변수 치환을 수행하는 순수 도메인 모듈 |
| 5 | `src/lib/hrStandaloneSession.ts` | `L8_DOMAIN_LIBS` | 25 | 192L / 5.9KB | 독립 인사·근태 웹앱 전용 HMAC-SHA256 세션 토큰(dragonrpa_hr_session) 서명·검증, 쿠키 헤더 생성 및 클라이언트 공인IP 추출을 제공하는 보안 모듈 |
| 6 | `src/lib/supabaseErp.ts` | `L8_DOMAIN_LIBS` | 24 | 35L / 1.1KB | DB 연결 관리 모듈. 환경변수 기반 Supabase 서비스 롤 클라이언트와 PostgreSQL 커넥션 풀(pg Pool) 싱글턴을 제공한다. |
| 7 | `src/lib/hrStandaloneSchema.ts` | `L8_DOMAIN_LIBS` | 23 | 1174L / 68.8KB | 기존 erp_* 테이블과 분리된 hr_sa_* 14개 PostgreSQL 테이블·인덱스 멱등 생성 및 부서·스케줄·근무지·테스트 계정·근태·공지·계약·급여 초기 시드를 초기화하는 서버 모듈 |
| 8 | `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx` | `L3_UI_TABS` | 17 | 1654L / 62.1KB | PC 근태 대시보드·대장 메뉴 뷰. 월별 출근·조퇴·퇴근 고밀도 그리드 조회, 확인필요 건 인라인 정상 확정, 수기 기록 보정, 엑셀 내보내기 및 대차 검증식을 제공한다. |

### 2.3 라우트 셸 코드 스플리팅 점검 (`EAGER_ROUTE_IMPORT`: 0개, `next/dynamic` 지연 로딩: 0개)

`src/app/erp/page.tsx` 기준 활성 `*Tab.tsx` 모듈 0개(`PartnerManagementTab.tsx`는 `CUSTOMER`·`VENDOR` 공용)와 조건부 셸 모달 0개는 `next/dynamic({ ssr: false })`로 지연 로딩되며, 아래 0개 컴포넌트만 정적 `import`로 초기 번들에 포함된다.

| 구분 | 파일 경로 | 용량(KB) | 상태 및 검토 의견 |
| :--- | :--- | :---: | :--- |

### 2.4 미참조 데드코드 후보 (`ORPHAN_CANDIDATE`, `Fan-In = 0`: 0개)

진입점(`page.tsx`, `layout.tsx`, `route.ts`, `middleware.ts`, `.css`, `.json`, `.sql`, `scripts/*.cjs`, `.d.ts`)을 제외하고 AST 역참조(`importedBy`)가 0건인 파일 목록이다.

| 파일 경로 | 계층 | 라인 수 | 용량(KB) | 실사 판정 |
| :--- | :--- | :---: | :---: | :--- |

### 2.5 런타임 DB 테이블별 접근 코드 매트릭스 (34개 테이블)

> DDL 정의 전용 파일(`schema.sql`, `scripts/init_erp_supabase.cjs`, `scripts/migrate_*.cjs`)을 제외한 런타임 API·도메인 라이브러리·RPA 스크립트 기준 테이블 접근 현황이다.

| DB 테이블명 | 접근 파일 수 | 접근 파일 목록 |
| :--- | :---: | :--- |
| `hr_sa_approval_line_templates` | 4 | `src/app/api/hr/approval-lines/route.ts`, `src/app/api/hr/requests/route.ts`, `src/lib/hrApprovalLineResolver.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_attendance_logs` | 6 | `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrWeeklyApprovalService.ts` |
| `hr_sa_board_posts` | 4 | `src/app/api/hr/board/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/leave-promotions/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_board_reads` | 3 | `src/app/api/hr/board/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_certificates` | 3 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_companies` | 16 | `src/app/api/hr/approval-lines/route.ts`, `src/app/api/hr/auth/login/route.ts`, `src/app/api/hr/auth/switch/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/leave-promotions/route.ts`, `src/app/api/hr/leaves/route.ts`, `src/app/api/hr/movements/route.ts`, `src/app/api/hr/organization/route.ts`, `src/app/api/hr/regulations/route.ts`, `src/app/api/hr/schedules/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/lib/hrApprovalLineResolver.ts`, `src/lib/hrEmployeeImportService.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrWeeklyApprovalService.ts` |
| `hr_sa_consent_forms` | 2 | `src/app/api/hr/consents/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_contract_templates` | 3 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_contracts` | 3 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_departments` | 19 | `src/app/api/hr/approval-lines/route.ts`, `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/auth/login/route.ts`, `src/app/api/hr/auth/session/route.ts`, `src/app/api/hr/auth/switch/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/leave-promotions/route.ts`, `src/app/api/hr/leaves/route.ts`, `src/app/api/hr/movements/route.ts`, `src/app/api/hr/organization/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/requests/route.ts`, `src/app/api/hr/schedules/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/lib/hrApprovalLineResolver.ts`, `src/lib/hrEmployeeImportService.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrWeeklyApprovalService.ts` |
| `hr_sa_device_change_logs` | 3 | `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/webauthn/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_employee_documents` | 3 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_employees` | 26 | `src/app/api/hr/approval-lines/route.ts`, `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/auth/change-password/route.ts`, `src/app/api/hr/auth/login/route.ts`, `src/app/api/hr/auth/session/route.ts`, `src/app/api/hr/auth/switch/route.ts`, `src/app/api/hr/board/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/leave-promotions/route.ts`, `src/app/api/hr/leaves/route.ts`, `src/app/api/hr/movements/route.ts`, `src/app/api/hr/organization/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/permissions/route.ts`, `src/app/api/hr/regulations/route.ts`, `src/app/api/hr/requests/route.ts`, `src/app/api/hr/rooms/route.ts`, `src/app/api/hr/schedules/route.ts`, `src/app/api/hr/settings/route.ts`, `src/app/api/hr/webauthn/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/lib/hrApprovalLineResolver.ts`, `src/lib/hrEmployeeImportService.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrWeeklyApprovalService.ts` |
| `hr_sa_employment_policies` | 5 | `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/schedules/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_leave_promotions` | 3 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/leave-promotions/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_leave_reset_logs` | 2 | `src/app/api/hr/leaves/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_meeting_rooms` | 3 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/rooms/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_payrolls` | 3 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_permission_group_menus` | 4 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/permissions/route.ts`, `src/app/api/hr/regulations/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_permission_groups` | 6 | `src/app/api/hr/auth/switch/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/permissions/route.ts`, `src/app/api/hr/regulations/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_personnel_movements` | 2 | `src/app/api/hr/movements/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_privacy_consents` | 4 | `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/consents/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_punch_attempt_logs` | 3 | `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_regulation_clauses` | 2 | `src/app/api/hr/regulations/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_regulation_versions` | 2 | `src/app/api/hr/regulations/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_regulations` | 2 | `src/app/api/hr/regulations/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_requests` | 6 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/leave-promotions/route.ts`, `src/app/api/hr/leaves/route.ts`, `src/app/api/hr/requests/route.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrWeeklyApprovalService.ts` |
| `hr_sa_room_bookings` | 3 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/rooms/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_settings` | 3 | `src/app/api/hr/leave-promotions/route.ts`, `src/app/api/hr/settings/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_webauthn_challenges` | 4 | `src/app/api/hr/consents/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/webauthn/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_webauthn_credentials` | 5 | `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/consents/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/webauthn/route.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_weekly_approvals` | 3 | `src/app/api/hr/weekly-approvals/route.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrWeeklyApprovalService.ts` |
| `hr_sa_work_locations` | 9 | `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/organization/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/schedules/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/lib/hrEmployeeImportService.ts`, `src/lib/hrStandaloneSchema.ts` |
| `hr_sa_work_schedules` | 9 | `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/organization/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/schedules/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/lib/hrEmployeeImportService.ts`, `src/lib/hrStandaloneSchema.ts` |

---

## 제3장. 7개 그룹·34개 `ErpMenuKey` 메뉴 ↔ UI 탭 ↔ API ↔ 권한키 1:1 매핑 총괄표

`src/app/erp/erpMenuConfig.ts`의 `CATEGORIES` 및 `MENU_PERM_KEY_MAP`과 `src/app/erp/page.tsx`의 `renderMenuContent` 분기를 AST로 추출한 메뉴 연결 표이다.

| 그룹 | `ErpMenuKey` | 메뉴 레이블 | 권한키(`permKey`) | 연결 UI 탭 컴포넌트 | 하위 모듈·데이터 파일 | 호출 API 엔드포인트 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |

---

## 제4장. 계층별 전체 코드 파일 상세 기능 명세 (91개 전수)

### 4.1 `L1_SHELL_SECURITY` — 진입 셸 및 보안 가드 계층 (8개)

대상 범위: src/app/ · src/app/hr/ · src/middleware.ts

#### 4.1.1 `public/hr-manifest.json`
- **규모 / 계층 / 메뉴ID**: 32줄 (0.7 KB) / `L1_SHELL_SECURITY` / `HR_SHELL` / 대칭·연관 쌍: `src/app/hr/layout.tsx`
- **주요 Export 심볼**: 없음 (진입점/설정/정적파일)
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 독립 인사·근태 웹앱 PWA 매니페스트. 시작 경로(/hr), 스코프(/hr), standalone 표시 모드, 테마 색상 및 아이콘 규격을 정의한다.

#### 4.1.2 `public/hr-sw.js`
- **규모 / 계층 / 메뉴ID**: 47줄 (1.3 KB) / `L1_SHELL_SECURITY` / `HR_SHELL` / 대칭·연관 쌍: `public/hr-manifest.json`
- **주요 Export 심볼**: 없음 (진입점/설정/정적파일)
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 독립 인사·근태 모바일 웹앱 서비스 워커. /hr 앱 셸 정적 자산 캐싱 및 네트워크 장애 시 캐시 폴백 응답을 처리한다.

#### 4.1.3 `src/app/globals.css`
- **규모 / 계층 / 메뉴ID**: 31줄 (0.6 KB) / `L1_SHELL_SECURITY` / `HR_SHELL` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: 없음 (진입점/설정/정적파일)
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/layout.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 전역 스타일시트. Tailwind CSS 기본 레이어, 색상 변수, 폰트 스택 및 스크롤바 스타일을 정의한다.

#### 4.1.4 `src/app/hr/hr-theme.css`
- **규모 / 계층 / 메뉴ID**: 376줄 (8.2 KB) / `L1_SHELL_SECURITY` / `HR_SHELL` / 대칭·연관 쌍: `src/app/hr/layout.tsx`
- **주요 Export 심볼**: 없음 (진입점/설정/정적파일)
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/layout.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 독립 인사·근태 웹앱 스타일시트. 웜 코튼 페이퍼·화이트 테마 토큰, 그림자 제거, 세로 레이블 스택, 39px 고밀도 그리드 및 인쇄 규칙을 정의한다.

#### 4.1.5 `src/app/hr/layout.tsx`
- **규모 / 계층 / 메뉴ID**: 30줄 (0.7 KB) / `L1_SHELL_SECURITY` / `HR_SHELL` / 대칭·연관 쌍: `public/hr-manifest.json`
- **주요 Export 심볼**: `viewport`, `metadata`, `default (HrStandaloneLayout)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/hr-theme.css` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 독립 인사·근태 라우트 레이아웃. /hr-manifest.json 연결, 모바일 뷰포트 메타데이터 및 Apple 웹앱 속성을 설정한다.

#### 4.1.6 `src/app/hr/page.tsx`
- **규모 / 계층 / 메뉴ID**: 817줄 (30 KB) / `L1_SHELL_SECURITY` / `HR_SHELL` / 대칭·연관 쌍: `src/app/hr/components/mobile/HrMobileAppShell.tsx`
- **주요 Export 심볼**: `default (HrStandalonePage)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`, `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/desktop/DesktopContractCertView.tsx`, `src/app/hr/components/desktop/DesktopNoticeBoardRoomView.tsx`, `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`, `src/app/hr/components/desktop/DesktopPayrollSlipView.tsx`, `src/app/hr/components/desktop/DesktopPermissionAdminView.tsx`, `src/app/hr/components/desktop/DesktopRegulationView.tsx`, `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`, `src/app/hr/components/desktop/HrLoginScreen.tsx`, `src/app/hr/components/mobile/HrMobileAppShell.tsx`, `src/app/hr/components/shared/HrAccountSwitchModal.tsx`, `src/app/hr/components/shared/HrChangePasswordModal.tsx`, `src/app/hr/components/shared/HrPrivacyConsentModal.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/auth/logout`, `/api/hr/auth/session`, `/api/hr/auth/switch`, `/api/hr/bootstrap`
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 독립 인사·근태 메인 오케스트레이터 페이지. 세션 검증, /api/hr/bootstrap 로드, 모바일 PWA 표면과 PC 7메뉴 워크스페이스 간 동적 전환 및 지연 로딩을 제어한다.

#### 4.1.7 `src/app/layout.tsx`
- **규모 / 계층 / 메뉴ID**: 41줄 (1 KB) / `L1_SHELL_SECURITY` / `HR_SHELL` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: `viewport`, `metadata`, `default (RootLayout)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/globals.css` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: onedata-hr 루트 레이아웃. HTML 문서 골격, 뷰포트, PWA 매니페스트, 파비콘 및 전역 스타일시트를 적용한다.

#### 4.1.8 `src/middleware.ts`
- **규모 / 계층 / 메뉴ID**: 67줄 (2.1 KB) / `L1_SHELL_SECURITY` / `HR_SECURITY` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: `middleware`, `config`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSession.ts` · 호출 API `/api/hr`, `/api/hr/auth/login`, `/api/hr/auth/logout`, `/api/hr/auth/session`
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: Next.js 미들웨어. 클라이언트 위조 x-hr-* 헤더를 제거하고 /api/hr/* 쿠키 세션 검증, 소스맵 차단 및 캐시 비활성화 보안 헤더를 적용한다.

### 4.2 `L2_UI_SHARED` — 공통 UI 컴포넌트 계층 (7개)

대상 범위: src/app/hr/components/shared/*

#### 4.2.1 `src/app/hr/components/shared/HrAccountSwitchModal.tsx`
- **규모 / 계층 / 메뉴ID**: 300줄 (10 KB) / `L2_UI_SHARED` / `HR_AUTH` / 대칭·연관 쌍: `src/app/api/hr/auth/switch/route.ts`
- **주요 Export 심볼**: `HrAccountSwitchModalProps`, `HrAccountSwitchModal`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/auth/switch`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC·모바일 공용 테스트 계정 전환 모달. 총괄관리자·인사관리자가 회사·역할·검색으로 재직 구성원을 선택해 해당 계정으로 전환하거나 원래 계정으로 복귀할 수 있게 한다.

#### 4.2.2 `src/app/hr/components/shared/HrChangePasswordModal.tsx`
- **규모 / 계층 / 메뉴ID**: 135줄 (4.1 KB) / `L2_UI_SHARED` / `HR_AUTH` / 대칭·연관 쌍: `src/app/api/hr/auth/change-password/route.ts`
- **주요 Export 심볼**: `HrChangePasswordModalProps`, `HrChangePasswordModal`, `default (HrChangePasswordModal)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts` · 호출 API `/api/hr/auth/change-password`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC와 모바일 공통으로 사용하는 임직원 비밀번호 변경 모달 컴포넌트

#### 4.2.3 `src/app/hr/components/shared/HrLocationMap.tsx`
- **규모 / 계층 / 메뉴ID**: 181줄 (5.1 KB) / `L2_UI_SHARED` / `HR_SHARED` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`
- **주요 Export 심볼**: `HrLocationMapProps`, `HrLocationMap`, `default (HrLocationMap)`
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 5`)**: `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`, `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`, `src/app/hr/components/mobile/MobileLocationManageSection.tsx`, `src/app/hr/components/mobile/MobilePunchDevTab.tsx`, `src/app/hr/components/mobile/MobilePunchTab.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 독립 인사·근태 공용 Leaflet 지도 컴포넌트. 사업장 GPS 중심점 마커와 허용반경 원 표시, 지도 클릭·마커 드래그 좌표 지정 및 모바일 현재 위치 대조 마커 표기를 제공한다.

#### 4.2.4 `src/app/hr/components/shared/HrPrivacyConsentModal.tsx`
- **규모 / 계층 / 메뉴ID**: 484줄 (18.3 KB) / `L2_UI_SHARED` / `HR_CONSENT` / 대칭·연관 쌍: `src/app/api/hr/consents/route.ts`
- **주요 Export 심볼**: `HrPrivacyConsentModal`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrClientApi.ts`, `src/lib/hrPrivacyConsentForm.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/hrWebAuthnClient.ts` · 호출 API `/api/hr/consents`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 첫 로그인 개인정보 처리 안내 및 선택 동의서 모달. 1~6항 전문 표출, 위치정보 동의·부동의 선택 및 지문·Face ID 생체인증 서명 제출을 처리한다.

#### 4.2.5 `src/app/hr/components/shared/HrPrivacyConsentPrintModal.tsx`
- **규모 / 계층 / 메뉴ID**: 427줄 (16.4 KB) / `L2_UI_SHARED` / `HR_CONSENT` / 대칭·연관 쌍: `src/app/api/hr/consents/route.ts`
- **주요 Export 심볼**: `HrPrivacyConsentPrintModal`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrClientApi.ts`, `src/lib/hrPrivacyConsentForm.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/consents`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 개인정보수집동의서 버전별 이력 조회 및 공식 A4 프린터 인쇄·PDF 저장 모달. 서명 당시 양식 스냅샷과 생체인증 고유번호를 출력한다.

#### 4.2.6 `src/app/hr/components/shared/HrRegulationCompareTable.tsx`
- **규모 / 계층 / 메뉴ID**: 148줄 (4.4 KB) / `L2_UI_SHARED` / `HR_REGULATION` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`
- **주요 Export 심볼**: `HR_DIFF_ROW_TINT`, `HR_DIFF_BADGE_TINT`, `HrDiffParts`, `clauseHeadText`, `HrRegulationCompareTable`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrRegulationDomain.ts`, `src/lib/hrRegulationTypes.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 2`)**: `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`, `src/app/hr/components/desktop/DesktopRegulationView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 신설·개정·삭제 변경 구분을 배경색과 단어 단위 표시로 나타내는 신구 조문 대조 표 컴포넌트

#### 4.2.7 `src/app/hr/components/shared/HrSharedUi.tsx`
- **규모 / 계층 / 메뉴ID**: 415줄 (13.3 KB) / `L2_UI_SHARED` / `HR_SHARED` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: `HrBadgeTone`, `HrBadge`, `HrField`, `HrErrorModal`, `HrSignatureCanvas`, `HrMobileSelectOption`, `HrMobileSelectProps`, `HrMobileSelect`
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 33`)**: `src/app/hr/components/desktop/DesktopAnnualLeaveRenewModal.tsx`, `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`, `src/app/hr/components/desktop/DesktopApprovalLineDesignPanel.tsx`, `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/desktop/DesktopCompanyManagePanel.tsx`, `src/app/hr/components/desktop/DesktopContractCertView.tsx`, `src/app/hr/components/desktop/DesktopDepartmentApproverPanel.tsx`, `src/app/hr/components/desktop/DesktopLeaveCalendarDashboard.tsx`, `src/app/hr/components/desktop/DesktopLeaveHistoryPanel.tsx`, `src/app/hr/components/desktop/DesktopLeavePromotionPanel.tsx`, `src/app/hr/components/desktop/DesktopNoticeBoardRoomView.tsx`, `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`, `src/app/hr/components/desktop/DesktopPayrollSlipView.tsx`, `src/app/hr/components/desktop/DesktopPermissionAdminView.tsx`, `src/app/hr/components/desktop/DesktopPersonnelMovementPanel.tsx`, `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`, `src/app/hr/components/desktop/DesktopRegulationView.tsx`, `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`, `src/app/hr/components/desktop/DesktopWeeklyApprovalView.tsx`, `src/app/hr/components/desktop/DesktopWorkLocationAssignPanel.tsx`, `src/app/hr/components/desktop/HrLoginScreen.tsx`, `src/app/hr/components/mobile/MobileApprovalTab.tsx`, `src/app/hr/components/mobile/MobileBoardTab.tsx`, `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`, `src/app/hr/components/mobile/MobileLocationManageSection.tsx`, `src/app/hr/components/mobile/MobilePunchDevTab.tsx`, `src/app/hr/components/mobile/MobilePunchTab.tsx`, `src/app/hr/components/mobile/MobileRecordsTab.tsx`, `src/app/hr/components/mobile/MobileRegulationSection.tsx`, `src/app/hr/components/mobile/MobileRequestTab.tsx`, `src/app/hr/components/shared/HrAccountSwitchModal.tsx`, `src/app/hr/components/shared/HrChangePasswordModal.tsx`, `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `HIGH_COUPLING_HUB`
- **핵심 기능 명세**: 독립 인사·근태 공용 UI 모듈. 상태 배지(HrBadge), 세로 스택 입력 필드(HrField), 오류 표시 모달(HrErrorModal), 캔버스 자필 전자서명 패드(HrSignatureCanvas) 및 모바일 전용 바텀시트 선택기(HrMobileSelect)를 제공한다.

### 4.3 `L3_UI_TABS` — 메뉴 탭 화면 계층 (22개)

대상 범위: src/app/hr/components/desktop/* · mobile/*

#### 4.3.1 `src/app/hr/components/desktop/DesktopAnnualLeaveRenewModal.tsx`
- **규모 / 계층 / 메뉴ID**: 545줄 (19.2 KB) / `L3_UI_TABS` / `HR_ATTENDANCE_LEDGER` / 대칭·연관 쌍: `src/app/api/hr/leaves/route.ts`
- **주요 Export 심볼**: `AnnualRenewTargetEmployee`, `DesktopAnnualLeaveRenewModal`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/leaves`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopLeaveHistoryPanel.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 매년초 전 임직원 법정 연차 일괄갱신 검토·반영 모달. 근로기준법 회계연도 기준 입사일·근속연수별 기본연차·가산연차·비례연차 자동산출과 인사담당자 개별수정·특이사항 입력 및 일괄반영을 제공한다.

#### 4.3.2 `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`
- **규모 / 계층 / 메뉴ID**: 1320줄 (50.2 KB) / `L3_UI_TABS` / `HR_APPROVAL_INBOX` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobileRequestTab.tsx`
- **주요 Export 심볼**: `DesktopApprovalInboxView`, `default (DesktopApprovalInboxView)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopApprovalLineDesignPanel.tsx`, `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/desktop/DesktopDepartmentApproverPanel.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/approval-lines`, `/api/hr/requests`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 근태·전자결재함 메뉴 뷰. 연차·조퇴·외근·재택·초과근무 및 일반기안 목록 조회, 잔여연차 대조 상세 검토, 승인·반려 처리 및 기안서 작성을 제공한다.

#### 4.3.3 `src/app/hr/components/desktop/DesktopApprovalLineDesignPanel.tsx`
- **규모 / 계층 / 메뉴ID**: 697줄 (23.6 KB) / `L3_UI_TABS` / `HR_APPROVAL_INBOX` / 대칭·연관 쌍: `src/app/api/hr/approval-lines/route.ts`
- **주요 Export 심볼**: `DesktopApprovalLineDesignPanel`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/approval-lines`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 결재함 결재선 설계 서브패널. 제한조건(전사·회사·부서) 및 상신자(팀원·팀장) 조건별 1차·2차·3차 다단계 결재선 템플릿 생성·수정·삭제를 제공한다.

#### 4.3.4 `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`
- **규모 / 계층 / 메뉴ID**: 1654줄 (62.1 KB) / `L3_UI_TABS` / `HR_ATTENDANCE_LEDGER` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobileRecordsTab.tsx`
- **주요 Export 심볼**: `HrDesktopViewProps`, `DesktopAttendanceLedgerView`, `default (DesktopAttendanceLedgerView)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopLeaveCalendarDashboard.tsx`, `src/app/hr/components/desktop/DesktopLeaveHistoryPanel.tsx`, `src/app/hr/components/desktop/DesktopLeavePromotionPanel.tsx`, `src/app/hr/components/desktop/DesktopWeeklyApprovalView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/attendance`, `/api/hr/settings`
- **역방향 피참조 (`In`, `Fan-In: 17`)**: `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`, `src/app/hr/components/desktop/DesktopApprovalLineDesignPanel.tsx`, `src/app/hr/components/desktop/DesktopContractCertView.tsx`, `src/app/hr/components/desktop/DesktopDepartmentApproverPanel.tsx`, `src/app/hr/components/desktop/DesktopLeaveCalendarDashboard.tsx`, `src/app/hr/components/desktop/DesktopLeaveHistoryPanel.tsx`, `src/app/hr/components/desktop/DesktopLeavePromotionPanel.tsx`, `src/app/hr/components/desktop/DesktopNoticeBoardRoomView.tsx`, `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`, `src/app/hr/components/desktop/DesktopPayrollSlipView.tsx`, `src/app/hr/components/desktop/DesktopPermissionAdminView.tsx`, `src/app/hr/components/desktop/DesktopPersonnelMovementPanel.tsx`, `src/app/hr/components/desktop/DesktopRegulationView.tsx`, `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`, `src/app/hr/components/desktop/DesktopWeeklyApprovalView.tsx`, `src/app/hr/components/desktop/DesktopWorkLocationAssignPanel.tsx`, `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `GOD_FILE`, `HIGH_COUPLING_HUB`
- **핵심 기능 명세**: PC 근태 대시보드·대장 메뉴 뷰. 월별 출근·조퇴·퇴근 고밀도 그리드 조회, 확인필요 건 인라인 정상 확정, 수기 기록 보정, 엑셀 내보내기 및 대차 검증식을 제공한다.

#### 4.3.5 `src/app/hr/components/desktop/DesktopCompanyManagePanel.tsx`
- **규모 / 계층 / 메뉴ID**: 635줄 (23.1 KB) / `L3_UI_TABS` / `HR_ORG_DIRECTORY` / 대칭·연관 쌍: `src/app/api/hr/organization/route.ts`
- **주요 Export 심볼**: `DesktopCompanyManagePanelProps`, `DesktopCompanyManagePanel`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/organization`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 본사·자회사 법인 관리 패널. 본사·자회사 등록·편집·삭제, 회사별 CI 이미지 등록·미리보기·삭제, 소속 사업장·임직원 수 집계 및 선택 회사별 엑셀(.xlsx) 임직원 일괄 업로드를 제공한다.

#### 4.3.6 `src/app/hr/components/desktop/DesktopContractCertView.tsx`
- **규모 / 계층 / 메뉴ID**: 1672줄 (66.5 KB) / `L3_UI_TABS` / `HR_CONTRACT_CERT` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`
- **주요 Export 심볼**: `DesktopContractCertView`, `default (DesktopContractCertView)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/contracts`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `GOD_FILE`
- **핵심 기능 명세**: PC 전자계약·증명서 메뉴 뷰. 근로계약서 양식 관리, 대상 구성원 일괄 계약 발송, 캔버스 전자서명 체결 확인 및 재직·경력증명서 발급·A4 인쇄를 제공한다.

#### 4.3.7 `src/app/hr/components/desktop/DesktopDepartmentApproverPanel.tsx`
- **규모 / 계층 / 메뉴ID**: 481줄 (17.1 KB) / `L3_UI_TABS` / `HR_ORG_DIRECTORY` / 대칭·연관 쌍: `src/app/api/hr/organization/route.ts`
- **주요 Export 심볼**: `DesktopDepartmentApproverPanel`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/organization`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 조직·구성원 조직별 결재자 지정 서브패널. 조직당 1명의 결재권자 지정·해제, 개별 적용 및 일괄 저장과 일반 구성원 지정 시 결재승인자 권한 자동 부여 연동을 제공한다.

#### 4.3.8 `src/app/hr/components/desktop/DesktopLeaveCalendarDashboard.tsx`
- **규모 / 계층 / 메뉴ID**: 1541줄 (56.4 KB) / `L3_UI_TABS` / `HR_ATTENDANCE_LEDGER` / 대칭·연관 쌍: `src/app/api/hr/requests/route.ts`
- **주요 Export 심볼**: `DesktopLeaveCalendarDashboard`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/approval-lines`, `/api/hr/requests`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `GOD_FILE`
- **핵심 기능 명세**: PC 근태·연차관리 휴가·휴직 캘린더 대시보드. 전체·회사·부서·유형·결재상태 필터, 오늘 휴가·반차·휴직·주간 KPI, 월·주·일 캘린더와 장기 휴직 가로 바, 우측 표시안내·선택일·주간 현황 패널 및 휴가·휴직 신청 모달을 제공한다.

#### 4.3.9 `src/app/hr/components/desktop/DesktopLeaveHistoryPanel.tsx`
- **규모 / 계층 / 메뉴ID**: 1121줄 (42.9 KB) / `L3_UI_TABS` / `HR_ATTENDANCE_LEDGER` / 대칭·연관 쌍: `src/app/api/hr/leaves/route.ts`
- **주요 Export 심볼**: `DesktopLeaveHistoryPanel`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAnnualLeaveRenewModal.tsx`, `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/leaves`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 근태 현황 연차 관리·사용이력 서브패널. 연도·회사·부서별 구성원 부여·사용·대기·잔여 연차 현황 조회, 개인별 연차 초기화, 사용이력 수기등록·취소복원 및 초기화 감사이력 조회를 제공한다.

#### 4.3.10 `src/app/hr/components/desktop/DesktopLeavePromotionPanel.tsx`
- **규모 / 계층 / 메뉴ID**: 1560줄 (59.7 KB) / `L3_UI_TABS` / `HR_APPROVAL` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobileRequestTab.tsx`
- **주요 Export 심볼**: `DesktopLeavePromotionPanel`, `default (DesktopLeavePromotionPanel)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrAnnualLeaveExcel.ts`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/leave-promotions`, `/api/hr/organization`, `/api/hr/settings`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `GOD_FILE`
- **핵심 기능 명세**: PC 결재함 내 연차사용 촉진 서브탭 패널. 1~3분기말 촉진 안내 일괄 발송, 열람·제출 현황 조회, 3분기말 잔여연차 사용계획서 입력·검토 및 엑셀 내보내기를 제공한다.

#### 4.3.11 `src/app/hr/components/desktop/DesktopNoticeBoardRoomView.tsx`
- **규모 / 계층 / 메뉴ID**: 1186줄 (42.5 KB) / `L3_UI_TABS` / `HR_NOTICE_BOARD_ROOM` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobileBoardTab.tsx`
- **주요 Export 심볼**: `DesktopNoticeBoardRoomView`, `default (DesktopNoticeBoardRoomView)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/desktop/DesktopRegulationView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/board`, `/api/hr/rooms`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 사내공지·게시판·회의실 메뉴 뷰. 독립 사내공지 열람명단 검증, 자유·부서 게시판 게시글 관리 및 회의실 시간대별 중복 방지 예약 매트릭스를 제공한다.

#### 4.3.12 `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`
- **규모 / 계층 / 메뉴ID**: 2084줄 (81.5 KB) / `L3_UI_TABS` / `HR_ORG_DIRECTORY` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`
- **주요 Export 심볼**: `DesktopOrgDirectoryView`, `default (DesktopOrgDirectoryView)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/desktop/DesktopCompanyManagePanel.tsx`, `src/app/hr/components/desktop/DesktopPersonnelMovementPanel.tsx`, `src/app/hr/components/shared/HrLocationMap.tsx`, `src/app/hr/components/shared/HrPrivacyConsentPrintModal.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/organization`, `/api/hr/webauthn`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `GOD_FILE`
- **핵심 기능 명세**: PC 조직도·구성원 디렉토리 메뉴 뷰. 본사·자회사 관리 탭 연결, 회사별 부서 트리 편집, 구성원 인사카드 등록·수정 및 전사 공개 구성원 디렉토리 조회·엑셀 내보내기를 제공한다.

#### 4.3.13 `src/app/hr/components/desktop/DesktopPayrollSlipView.tsx`
- **규모 / 계층 / 메뉴ID**: 765줄 (29.5 KB) / `L3_UI_TABS` / `HR_PAYROLL_SLIP` / 대칭·연관 쌍: `src/app/api/hr/payroll/route.ts`
- **주요 Export 심볼**: `DesktopPayrollSlipView`, `default (DesktopPayrollSlipView)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/payroll`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 급여정산·명세서 메뉴 뷰. 근태 연동 월 급여·4대보험·원천세 산출, 수당·공제 보정, 지급·공제 대차 차액 검증, 정산 확정 및 급여명세서 배포·인쇄를 제공한다.

#### 4.3.14 `src/app/hr/components/desktop/DesktopPermissionAdminView.tsx`
- **규모 / 계층 / 메뉴ID**: 820줄 (31.1 KB) / `L3_UI_TABS` / `HR_PERMISSION_ADMIN` / 대칭·연관 쌍: `src/app/api/hr/permissions/route.ts`
- **주요 Export 심볼**: `DesktopPermissionAdminView`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/permissions`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 권한관리 독립 메뉴 뷰. 권한그룹 생성·수정·삭제, 그룹별 PC·모바일 메뉴 표시·편집 매트릭스 설정 및 임직원별 권한그룹 개별·일괄 지정을 제공한다.

#### 4.3.15 `src/app/hr/components/desktop/DesktopPersonnelMovementPanel.tsx`
- **규모 / 계층 / 메뉴ID**: 1177줄 (43 KB) / `L3_UI_TABS` / `HR_ORG_DIRECTORY` / 대칭·연관 쌍: `src/app/api/hr/movements/route.ts`
- **주요 Export 심볼**: `DesktopPersonnelMovementPanel`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/movements`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 조직·구성원 승진·부서전보 서브패널. 좌측 승진인사(대상자 행추가·승진 후 직급)와 우측 부서전보(본사·자회사 간 이동 포함, 회사·부서 선택) 분할 입력 및 하단 발령이력 조회·엑셀 내보내기를 제공한다.

#### 4.3.16 `src/app/hr/components/desktop/DesktopRegulationView.tsx`
- **규모 / 계층 / 메뉴ID**: 1289줄 (46.9 KB) / `L3_UI_TABS` / `HR_REGULATION` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobileRegulationSection.tsx`
- **주요 Export 심볼**: `DesktopRegulationViewProps`, `DesktopRegulationView`, `default (DesktopRegulationView)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`, `src/app/hr/components/shared/HrRegulationCompareTable.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrRegulationDomain.ts`, `src/lib/hrRegulationExcel.ts`, `src/lib/hrRegulationPdf.ts`, `src/lib/hrRegulationTypes.ts` · 호출 API `/api/hr/regulations`
- **역방향 피참조 (`In`, `Fan-In: 2`)**: `src/app/hr/components/desktop/DesktopNoticeBoardRoomView.tsx`, `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 규정관리 메뉴 뷰. 규정 조회·키워드 검색, 목차 이동, 규정 PDF 내려받기·출력, 개정 이력별 신구 조문 대조표 및 규정 등록·삭제를 제공한다.

#### 4.3.17 `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`
- **규모 / 계층 / 메뉴ID**: 1262줄 (49.5 KB) / `L3_UI_TABS` / `HR_SCHEDULE_LOCATION` / 대칭·연관 쌍: `src/app/api/hr/schedules/route.ts`
- **주요 Export 심볼**: `DesktopScheduleLocationView`, `default (DesktopScheduleLocationView)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/desktop/DesktopWorkLocationAssignPanel.tsx`, `src/app/hr/components/shared/HrLocationMap.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/schedules`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 근무기준·근무지 설정 메뉴 뷰. 구성원 고정·순환 근무지 배정, 사업장 GPS 좌표·허용반경·사내 공인IP 관리 및 채용유형별 근로정책 설정을 제공한다.

#### 4.3.18 `src/app/hr/components/desktop/DesktopWeeklyApprovalView.tsx`
- **규모 / 계층 / 메뉴ID**: 924줄 (34.2 KB) / `L3_UI_TABS` / `HR_ATTENDANCE_LEDGER` / 대칭·연관 쌍: `src/app/api/hr/weekly-approvals/route.ts`
- **주요 Export 심볼**: `DesktopWeeklyApprovalView`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/weekly-approvals`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 휴일근무 조직 팀장 전용 주간 근태 승인 화면. 주간(월~일) 일별 출퇴근 현황, 근로일수, 휴일근무, 5일 초과 대체휴무 발생 집계, 주간 출퇴근 수동입력·수정 모달 및 단건·일괄 승인 처리를 제공한다.

#### 4.3.19 `src/app/hr/components/desktop/DesktopWorkLocationAssignPanel.tsx`
- **규모 / 계층 / 메뉴ID**: 675줄 (25.7 KB) / `L3_UI_TABS` / `HR_SCHEDULE_LOCATION` / 대칭·연관 쌍: `src/app/api/hr/schedules/route.ts`
- **주요 Export 심볼**: `DesktopWorkLocationAssignPanel`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/schedules`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 구성원 근무지 배정 서브패널. 회사·부서·출근유형(고정/순환/미지정)·근무지별 필터 조회 및 임직원 개별·일괄 고정(1곳)·순환(복수)·미지정 근무지 매핑을 제공한다.

#### 4.3.20 `src/app/hr/components/desktop/HrLoginScreen.tsx`
- **규모 / 계층 / 메뉴ID**: 525줄 (18.9 KB) / `L3_UI_TABS` / `HR_AUTH` / 대칭·연관 쌍: `src/app/api/hr/auth/login/route.ts`
- **주요 Export 심볼**: `HrLoginScreenProps`, `HrLoginScreen`, `default (HrLoginScreen)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts` · 호출 API `/api/hr/auth/login`, `/api/hr/settings`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 독립 인사·근태 로그인 화면. PC·모바일 공통 개인 휴대전화번호 로그인(번호 입력 시 소속회사·부서·성명 사전 확인) 및 모바일 사용안내·부정방지 고지 표시를 제공한다.

#### 4.3.21 `src/app/hr/components/mobile/MobileApprovalTab.tsx`
- **규모 / 계층 / 메뉴ID**: 475줄 (18.3 KB) / `L3_UI_TABS` / `MOBILE_REQUEST` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`
- **주요 Export 심볼**: `MobileApprovalTabProps`, `MobileApprovalTab`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/attendance`, `/api/hr/requests`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/mobile/HrMobileAppShell.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 모바일 근태 결재자 전용 결재함 화면. 휴가·근태 신청 승인·반려, 허용범위 외 출퇴근 정상인증 확정 및 초과근무 승인·반려를 처리한다.

#### 4.3.22 `src/app/hr/components/mobile/MobilePunchDevTab.tsx`
- **규모 / 계층 / 메뉴ID**: 758줄 (29.6 KB) / `L3_UI_TABS` / `MOBILE_PUNCH` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobilePunchTab.tsx`
- **주요 Export 심볼**: `MobilePunchTabProps`, `MobilePunchDevTab`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrLocationMap.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/hrWebAuthnClient.ts` · 호출 API `/api/hr/attendance`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/mobile/HrMobileAppShell.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 개발자 전용 모바일 출퇴근 화면. 지문·Face ID 생체인증 점검 및 기존 출퇴근 기능을 그대로 유지하여 테스트 용도로 제공한다.

### 4.4 `L4_UI_SUBMODULES` — 도메인 하위 패널·모달·타입 계층 (9개)

대상 범위: src/app/hr/components/*

#### 4.4.1 `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`
- **규모 / 계층 / 메뉴ID**: 720줄 (25 KB) / `L4_UI_SUBMODULES` / `HR_REGULATION` / 대칭·연관 쌍: `src/app/hr/components/shared/HrRegulationCompareTable.tsx`
- **주요 Export 심볼**: `DesktopRegulationRevisionEditorProps`, `DesktopRegulationRevisionEditor`, `default (DesktopRegulationRevisionEditor)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrRegulationCompareTable.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrRegulationDomain.ts`, `src/lib/hrRegulationExcel.ts`, `src/lib/hrRegulationPdf.ts`, `src/lib/hrRegulationTypes.ts` · 호출 API `/api/hr/regulations`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopRegulationView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: PC 규정 개정 편집 화면. 좌측 현행 조문과 우측 개정안을 나란히 배치하고 조·항 추가, 번호 변경, 삭제, 수정, 변경 행 배경색 표시, 초안 저장 및 개정 시행을 제공한다.

#### 4.4.2 `src/app/hr/components/mobile/HrMobileAppShell.tsx`
- **규모 / 계층 / 메뉴ID**: 529줄 (18.3 KB) / `L4_UI_SUBMODULES` / `HR_MOBILE_PWA` / 대칭·연관 쌍: `src/app/hr/page.tsx`
- **주요 Export 심볼**: `HrMobileAppShellProps`, `HrMobileAppShell`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/mobile/MobileApprovalTab.tsx`, `src/app/hr/components/mobile/MobileBoardTab.tsx`, `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`, `src/app/hr/components/mobile/MobilePunchDevTab.tsx`, `src/app/hr/components/mobile/MobilePunchTab.tsx`, `src/app/hr/components/mobile/MobileRecordsTab.tsx`, `src/app/hr/components/mobile/MobileRequestTab.tsx`, `src/lib/hrStandaloneTypes.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/page.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 임직원 모바일 단말 PWA 앱 셸. 상단 사용자·PWA 설치·PC 전환 헤더와 하단 5탭(출퇴근·근태신청·근태기록·소통·내문서) 고정 내비게이션을 렌더링한다.

#### 4.4.3 `src/app/hr/components/mobile/MobileBoardTab.tsx`
- **규모 / 계층 / 메뉴ID**: 353줄 (13.2 KB) / `L4_UI_SUBMODULES` / `HR_MOBILE_PWA` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopNoticeBoardRoomView.tsx`
- **주요 Export 심볼**: `MobileBoardTabProps`, `MobileBoardTab`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/board`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/mobile/HrMobileAppShell.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 모바일 소통 탭. 독립 사내공지 열람 및 열람확인 기록 처리, 자유·부서 사내게시판 게시글 조회 및 신규 게시글 등록 기능을 제공한다.

#### 4.4.4 `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`
- **규모 / 계층 / 메뉴ID**: 1380줄 (57.4 KB) / `L4_UI_SUBMODULES` / `HR_MOBILE_PWA` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopContractCertView.tsx`
- **주요 Export 심볼**: `MobileDocsAndOrgTabProps`, `MobileDocsAndOrgTab`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/mobile/MobileLocationManageSection.tsx`, `src/app/hr/components/mobile/MobileRegulationSection.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/hrWebAuthnClient.ts` · 호출 API `/api/hr/contracts`, `/api/hr/rooms`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/mobile/HrMobileAppShell.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 모바일 내문서·조직 탭. 근로계약서 캔버스 전자서명 제출, 월별 급여명세서 조회, 재직·경력증명서 발급·인쇄, 회의실 예약, 구성원 디렉토리 검색 및 관리자 근무지 설정 전환을 제공한다.

#### 4.4.5 `src/app/hr/components/mobile/MobileLocationManageSection.tsx`
- **규모 / 계층 / 메뉴ID**: 490줄 (15.4 KB) / `L4_UI_SUBMODULES` / `HR_MOBILE_PWA` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`
- **주요 Export 심볼**: `MobileLocationManageSectionProps`, `MobileLocationManageSection`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrLocationMap.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/schedules`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 모바일 근무지 등록·편집 섹션. 모바일 단말 GPS 좌표 반영, 대화형 지도 중심점 지정, 주소 좌표검색, 허용반경·WiFi SSID 및 와일드카드(*) 공인IP 대역 저장을 제공한다.

#### 4.4.6 `src/app/hr/components/mobile/MobilePunchTab.tsx`
- **규모 / 계층 / 메뉴ID**: 644줄 (24.2 KB) / `L4_UI_SUBMODULES` / `HR_MOBILE_PWA` / 대칭·연관 쌍: `src/app/api/hr/attendance/route.ts`
- **주요 Export 심볼**: `MobilePunchTabProps`, `MobilePunchTab`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrLocationMap.tsx`, `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/hrWebAuthnClient.ts` · 호출 API `/api/hr/attendance`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/mobile/HrMobileAppShell.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 모바일 출퇴근 탭. GPS 반경 및 사내 공인IP 검증 상태 표시, 범위 외 사유 및 조퇴 사유 입력, 출근·조퇴·퇴근 등록 및 당일 기록 요약을 제공한다.

#### 4.4.7 `src/app/hr/components/mobile/MobileRecordsTab.tsx`
- **규모 / 계층 / 메뉴ID**: 430줄 (16.1 KB) / `L4_UI_SUBMODULES` / `HR_MOBILE_PWA` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`
- **주요 Export 심볼**: `MobileRecordsTabProps`, `MobileRecordsTab`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/mobile/HrMobileAppShell.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 모바일 근태기록 탭. 조회연월 선택, 주 52시간 누적 근로 게이지, 월간 근태 달력 및 일자별 출근·조퇴·퇴근 시각·근로시간·인증상태 원장 조회를 제공한다.

#### 4.4.8 `src/app/hr/components/mobile/MobileRegulationSection.tsx`
- **규모 / 계층 / 메뉴ID**: 272줄 (9.2 KB) / `L4_UI_SUBMODULES` / `HR_REGULATION` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopRegulationView.tsx`
- **주요 Export 심볼**: `MobileRegulationSection`, `default (MobileRegulationSection)`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrRegulationDomain.ts`, `src/lib/hrRegulationTypes.ts` · 호출 API `/api/hr/regulations`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 모바일 규정 조회 섹션. 규정 선택, 장·조 접기·펼치기 조회 및 전 규정 키워드 검색 결과 표시를 제공한다.

#### 4.4.9 `src/app/hr/components/mobile/MobileRequestTab.tsx`
- **규모 / 계층 / 메뉴ID**: 1384줄 (53.3 KB) / `L4_UI_SUBMODULES` / `HR_MOBILE_PWA` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`
- **주요 Export 심볼**: `MobileRequestTabProps`, `MobileRequestTab`
- **정방향 의존 (`Out`)**: 내부 import `src/app/hr/components/shared/HrSharedUi.tsx`, `src/lib/hrClientApi.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API `/api/hr/approval-lines`, `/api/hr/leave-promotions`, `/api/hr/requests`
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/mobile/HrMobileAppShell.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 모바일 근태신청 탭. 부여·사용·잔여연차 요약 표시, 연차·반차·조퇴·외근·재택·초과근무·일반기안 상신 및 승인·대기·반려 상태 조회와 취소·결재 처리를 제공한다.

### 4.5 `L6_API_ROUTES` — 백엔드 API 라우트 계층 (24개)

대상 범위: src/app/api/hr/**

#### 4.5.1 `src/app/api/hr/approval-lines/route.ts`
- **규모 / 계층 / 메뉴ID**: 328줄 (10.6 KB) / `L6_API_ROUTES` / `HR_APPROVAL_INBOX` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopApprovalLineDesignPanel.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrApprovalLineResolver.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_approval_line_templates`, `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees` · 시그널 없음
- **핵심 기능 명세**: GET으로 제한조건(회사·부서·팀원/팀장)에 부합하는 결재선 템플릿 및 단계별 결재자 미리보기를 조회하고, POST로 결재선 템플릿 저장·삭제를 처리하는 API 라우트

#### 4.5.2 `src/app/api/hr/attendance/route.ts`
- **규모 / 계층 / 메뉴ID**: 1507줄 (52.2 KB) / `L6_API_ROUTES` / `HR_ATTENDANCE_LEDGER` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobilePunchTab.tsx`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_attendance_logs`, `hr_sa_departments`, `hr_sa_device_change_logs`, `hr_sa_employees`, `hr_sa_employment_policies`, `hr_sa_privacy_consents`, `hr_sa_punch_attempt_logs`, `hr_sa_work_locations`, `hr_sa_work_schedules` · 시그널 `GOD_FILE`
- **핵심 기능 명세**: POST로 GPS 반경·공인IP 검증 기반 출근·조퇴·퇴근 기록, 범위 외 사유 저장, 확인필요 건 정상 확정 및 관리자 수기 기록 보정을 처리하는 API 라우트

#### 4.5.3 `src/app/api/hr/auth/change-password/route.ts`
- **규모 / 계층 / 메뉴ID**: 94줄 (2.9 KB) / `L6_API_ROUTES` / `HR_AUTH` / 대칭·연관 쌍: `src/app/hr/components/shared/HrChangePasswordModal.tsx`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/piiCrypto.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_employees` · 시그널 없음
- **핵심 기능 명세**: 로그인된 임직원의 현재 비밀번호를 검증하고 새 비밀번호로 변경하며 초기 비밀번호 변경 플래그를 해제하는 API 라우트

#### 4.5.4 `src/app/api/hr/auth/login/route.ts`
- **규모 / 계층 / 메뉴ID**: 266줄 (7.1 KB) / `L6_API_ROUTES` / `HR_AUTH` / 대칭·연관 쌍: `src/app/hr/components/desktop/HrLoginScreen.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/piiCrypto.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees` · 시그널 없음
- **핵심 기능 명세**: GET으로 PC·모바일 휴대전화번호 입력 시 소속회사·부서·성명을 사전 조회하고, POST로 휴대전화번호·비밀번호 자격증명을 검증해 독립 세션 쿠키(dragonrpa_hr_session)를 발급하는 로그인 API 라우트

#### 4.5.5 `src/app/api/hr/auth/logout/route.ts`
- **규모 / 계층 / 메뉴ID**: 31줄 (0.8 KB) / `L6_API_ROUTES` / `HR_AUTH` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: POST로 독립 세션 쿠키(dragonrpa_hr_session)를 만료 삭제하는 로그아웃 API 라우트

#### 4.5.6 `src/app/api/hr/auth/session/route.ts`
- **규모 / 계층 / 메뉴ID**: 114줄 (2.9 KB) / `L6_API_ROUTES` / `HR_AUTH` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: `dynamic`, `GET`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_departments`, `hr_sa_employees` · 시그널 없음
- **핵심 기능 명세**: GET으로 dragonrpa_hr_session 쿠키 서명 및 hr_sa_employees 재직 상태를 검증하고 접속 공인IP와 사용자 세션을 반환하는 API 라우트

#### 4.5.7 `src/app/api/hr/auth/switch/route.ts`
- **규모 / 계층 / 메뉴ID**: 285줄 (8.6 KB) / `L6_API_ROUTES` / `HR_AUTH` / 대칭·연관 쌍: `src/app/hr/components/shared/HrAccountSwitchModal.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_permission_groups` · 시그널 없음
- **핵심 기능 명세**: GET으로 전환 대상 재직 구성원 목록을 조회하고, POST로 총괄관리자·인사관리자의 테스트 계정 전환(SWITCH) 및 원래 계정 복귀(RESTORE)를 서명 쿠키(impersonatorUid)로 처리하는 API 라우트

#### 4.5.8 `src/app/api/hr/board/route.ts`
- **규모 / 계층 / 메뉴ID**: 201줄 (5.9 KB) / `L6_API_ROUTES` / `HR_NOTICE_BOARD_ROOM` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobileBoardTab.tsx`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_board_posts`, `hr_sa_board_reads`, `hr_sa_employees` · 시그널 없음
- **핵심 기능 명세**: POST로 독립 사내공지 및 자유·부서 게시판 게시글 작성, 공지 열람확인(hr_sa_board_reads) 기록 및 게시글 삭제를 처리하는 API 라우트

#### 4.5.9 `src/app/api/hr/bootstrap/route.ts`
- **규모 / 계층 / 메뉴ID**: 1580줄 (60.8 KB) / `L6_API_ROUTES` / `HR_SHELL` / 대칭·연관 쌍: `src/app/hr/page.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrPrivacyConsentForm.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/hrWeeklyApprovalService.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_attendance_logs`, `hr_sa_board_posts`, `hr_sa_board_reads`, `hr_sa_certificates`, `hr_sa_companies`, `hr_sa_contract_templates`, `hr_sa_contracts`, `hr_sa_departments`, `hr_sa_employee_documents`, `hr_sa_employees`, `hr_sa_employment_policies`, `hr_sa_leave_promotions`, `hr_sa_meeting_rooms`, `hr_sa_payrolls`, `hr_sa_permission_group_menus`, `hr_sa_permission_groups`, `hr_sa_privacy_consents`, `hr_sa_punch_attempt_logs`, `hr_sa_requests`, `hr_sa_room_bookings`, `hr_sa_webauthn_credentials`, `hr_sa_work_locations`, `hr_sa_work_schedules` · 시그널 `GOD_FILE`
- **핵심 기능 명세**: GET으로 권한 스코프별 조직·구성원·출퇴근·결재·스케줄·근무지·공지·전자계약·증명서·급여·회의실 초기 데이터를 병렬 조회하고 비공개 필드를 분리 반환하는 API 라우트

#### 4.5.10 `src/app/api/hr/consents/route.ts`
- **규모 / 계층 / 메뉴ID**: 365줄 (11.3 KB) / `L6_API_ROUTES` / `HR_CONSENT` / 대칭·연관 쌍: `src/app/hr/components/shared/HrPrivacyConsentModal.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrPrivacyConsentForm.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_consent_forms`, `hr_sa_privacy_consents`, `hr_sa_webauthn_challenges`, `hr_sa_webauthn_credentials` · 시그널 없음
- **핵심 기능 명세**: 개인정보 수집·이용 동의서 API 라우트. 활성 양식 조회, WebAuthn 생체인증 토큰 검증, 고유인증번호 발급 및 동의·부동의 이력 저장을 처리한다.

#### 4.5.11 `src/app/api/hr/contracts/route.ts`
- **규모 / 계층 / 메뉴ID**: 793줄 (27 KB) / `L6_API_ROUTES` / `HR_CONTRACT_CERT` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopContractCertView.tsx`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_certificates`, `hr_sa_companies`, `hr_sa_contract_templates`, `hr_sa_contracts`, `hr_sa_departments`, `hr_sa_employee_documents`, `hr_sa_employees`, `hr_sa_webauthn_challenges`, `hr_sa_webauthn_credentials`, `hr_sa_work_locations`, `hr_sa_work_schedules` · 시그널 없음
- **핵심 기능 명세**: POST로 근로계약서 양식 저장, 다수 구성원 일괄 계약서 생성·발송, 캔버스 전자서명 체결 기록 및 재직·경력증명서 발급번호 채번 저장을 처리하는 API 라우트

#### 4.5.12 `src/app/api/hr/leave-promotions/route.ts`
- **규모 / 계층 / 메뉴ID**: 672줄 (23.9 KB) / `L6_API_ROUTES` / `HR_APPROVAL` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopLeavePromotionPanel.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_board_posts`, `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_leave_promotions`, `hr_sa_requests`, `hr_sa_settings` · 시그널 없음
- **핵심 기능 명세**: 1~3분기말 연차사용 촉진 안내 일괄 발송, 임직원 열람 확인 및 3분기말 잔여연차 사용계획서 제출을 처리하는 API 라우트

#### 4.5.13 `src/app/api/hr/leaves/route.ts`
- **규모 / 계층 / 메뉴ID**: 893줄 (31 KB) / `L6_API_ROUTES` / `HR_ATTENDANCE_LEDGER` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopLeaveHistoryPanel.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/hrWeeklyApprovalService.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_leave_reset_logs`, `hr_sa_requests` · 시그널 없음
- **핵심 기능 명세**: GET으로 연도별 구성원 연차 현황·사용이력·초기화 감사이력을 조회하고, POST로 개인별 연차 초기화(RESET_INDIVIDUAL)·수기등록(ADD_MANUAL_USAGE)·사용이력 취소복원(CANCEL_USAGE)을 처리하는 API 라우트

#### 4.5.14 `src/app/api/hr/movements/route.ts`
- **규모 / 계층 / 메뉴ID**: 555줄 (18 KB) / `L6_API_ROUTES` / `HR_ORG_DIRECTORY` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopPersonnelMovementPanel.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_personnel_movements` · 시그널 없음
- **핵심 기능 명세**: GET으로 hr_sa_personnel_movements 승진·부서전보 발령이력을 조회하고, POST로 다수 대상자 승진인사(PROMOTE_BATCH) 및 본사·자회사 간 부서전보(TRANSFER_BATCH)를 트랜잭션 처리하는 API 라우트

#### 4.5.15 `src/app/api/hr/organization/route.ts`
- **규모 / 계층 / 메뉴ID**: 1375줄 (46.6 KB) / `L6_API_ROUTES` / `HR_ORG_DIRECTORY` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrEmployeeImportService.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/piiCrypto.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_work_locations`, `hr_sa_work_schedules` · 시그널 없음
- **핵심 기능 명세**: POST로 hr_sa_departments 부서 계층 저장·삭제 및 hr_sa_employees 구성원 인사카드·비밀번호 해시 등록·수정을 처리하는 API 라우트

#### 4.5.16 `src/app/api/hr/payroll/route.ts`
- **규모 / 계층 / 메뉴ID**: 636줄 (22.5 KB) / `L6_API_ROUTES` / `HR_PAYROLL_SLIP` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopPayrollSlipView.tsx`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_attendance_logs`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_employment_policies`, `hr_sa_payrolls`, `hr_sa_work_locations`, `hr_sa_work_schedules` · 시그널 없음
- **핵심 기능 명세**: POST로 월 근태·초과근무 연동 급여 및 4대보험·원천세 일괄 산출, 항목 보정 재계산, 정산 확정 및 급여명세서 배포 상태 전환을 처리하는 API 라우트

#### 4.5.17 `src/app/api/hr/permissions/route.ts`
- **규모 / 계층 / 메뉴ID**: 260줄 (8.6 KB) / `L6_API_ROUTES` / `HR_PERMISSION_ADMIN` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopPermissionAdminView.tsx`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_employees`, `hr_sa_permission_group_menus`, `hr_sa_permission_groups` · 시그널 없음
- **핵심 기능 명세**: POST로 권한그룹 등록·수정·삭제, 그룹별 PC·모바일 메뉴 표시·편집 권한 매트릭스 저장 및 임직원별 권한그룹 일괄 지정을 처리하는 API 라우트

#### 4.5.18 `src/app/api/hr/regulations/route.ts`
- **규모 / 계층 / 메뉴ID**: 745줄 (30.1 KB) / `L6_API_ROUTES` / `HR_REGULATION` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopRegulationView.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrRegulationTypes.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_companies`, `hr_sa_employees`, `hr_sa_permission_group_menus`, `hr_sa_permission_groups`, `hr_sa_regulation_clauses`, `hr_sa_regulation_versions`, `hr_sa_regulations` · 시그널 없음
- **핵심 기능 명세**: GET으로 규정 목록·차수별 조문·개정 이력·키워드 검색을 제공하고 POST로 규정 등록·수정·삭제, 개정 초안 생성·저장·시행·폐기를 처리하는 API 라우트

#### 4.5.19 `src/app/api/hr/requests/route.ts`
- **규모 / 계층 / 메뉴ID**: 795줄 (27.2 KB) / `L6_API_ROUTES` / `HR_APPROVAL_INBOX` / 대칭·연관 쌍: `src/app/hr/components/mobile/MobileRequestTab.tsx`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrApprovalLineResolver.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/hrWeeklyApprovalService.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_approval_line_templates`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_requests` · 시그널 없음
- **핵심 기능 명세**: POST로 연차·반차·조퇴·외근·재택·초과근무·일반기안 상신, 사전 설계 결재선 기반 1~3차 순차 승인·반려 처리 및 대기 건 취소를 수행하는 API 라우트

#### 4.5.20 `src/app/api/hr/rooms/route.ts`
- **규모 / 계층 / 메뉴ID**: 270줄 (8.3 KB) / `L6_API_ROUTES` / `HR_NOTICE_BOARD_ROOM` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopNoticeBoardRoomView.tsx`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_employees`, `hr_sa_meeting_rooms`, `hr_sa_room_bookings` · 시그널 없음
- **핵심 기능 명세**: POST로 회의실 마스터 저장, 동일 회의실 시간대 교차 중복 검증 기반 예약 등록 및 예약 취소를 처리하는 API 라우트

#### 4.5.21 `src/app/api/hr/schedules/route.ts`
- **규모 / 계층 / 메뉴ID**: 552줄 (18.4 KB) / `L6_API_ROUTES` / `HR_SCHEDULE_LOCATION` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_employment_policies`, `hr_sa_work_locations`, `hr_sa_work_schedules` · 시그널 없음
- **핵심 기능 명세**: POST로 근무스케줄 템플릿 저장, 구성원별 근무스케줄 일괄 배정 및 출퇴근 허용 근무지(GPS 좌표·반경·공인IP) 저장·삭제를 처리하는 API 라우트

#### 4.5.22 `src/app/api/hr/settings/route.ts`
- **규모 / 계층 / 메뉴ID**: 165줄 (5.8 KB) / `L6_API_ROUTES` / `HR_ATTENDANCE` / 대칭·연관 쌍: `src/app/hr/components/desktop/HrLoginScreen.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_employees`, `hr_sa_settings` · 시그널 없음
- **핵심 기능 명세**: 모바일 로그인 화면의 근태·단말기 이용 고지 문구 조회(GET) 및 인사담당자·관리자 편집 저장(POST)을 처리하는 API 라우트

#### 4.5.23 `src/app/api/hr/webauthn/route.ts`
- **규모 / 계층 / 메뉴ID**: 508줄 (17.6 KB) / `L6_API_ROUTES` / `HR_ATTENDANCE_LEDGER` / 대칭·연관 쌍: `src/lib/hrWebAuthnClient.ts`
- **주요 Export 심볼**: `dynamic`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneSchema.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_device_change_logs`, `hr_sa_employees`, `hr_sa_webauthn_challenges`, `hr_sa_webauthn_credentials` · 시그널 없음
- **핵심 기능 명세**: POST로 WebAuthn(지문·Face ID) 단말기 등록 챌린지·검증, 출퇴근 본인 생체인증 1회용 토큰 발급 및 관리자 기기 초기화를 처리하는 API 라우트

#### 4.5.24 `src/app/api/hr/weekly-approvals/route.ts`
- **규모 / 계층 / 메뉴ID**: 642줄 (22.5 KB) / `L6_API_ROUTES` / `HR_ATTENDANCE_LEDGER` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopWeeklyApprovalView.tsx`
- **주요 Export 심볼**: `dynamic`, `GET`, `POST`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrStandaloneTypes.ts`, `src/lib/hrWeeklyApprovalService.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_attendance_logs`, `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_permission_groups`, `hr_sa_weekly_approvals`, `hr_sa_work_locations`, `hr_sa_work_schedules` · 시그널 없음
- **핵심 기능 명세**: 주간 팀장 승인 조직 대상 1주 단위 근무내역 조회(GET) 및 팀장 단건·일괄 승인·주간 출퇴근 수동입력·초기화 처리(POST) API 라우트

### 4.6 `L7_LINKED_ROUTES` — 독립 HR 웹앱 라우트 계층 (0개)

대상 범위: src/app/hr/** · public/hr-*

### 4.7 `L8_DOMAIN_LIBS` — 공통 도메인·보안·연동 라이브러리 계층 (18개)

대상 범위: src/lib/*

#### 4.7.1 `src/lib/hrAnnualLeaveExcel.ts`
- **규모 / 계층 / 메뉴ID**: 205줄 (6.3 KB) / `L8_DOMAIN_LIBS` / `HR_APPROVAL` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopLeavePromotionPanel.tsx`
- **주요 Export 심볼**: `downloadAnnualLeaveTemplateXlsx`, `ParsedAnnualLeaveUpdateRow`, `ParsedAnnualLeaveUploadResult`, `parseAnnualLeaveUploadXlsx`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneTypes.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/hr/components/desktop/DesktopLeavePromotionPanel.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 회계연도 기준 전 임직원 연차 일괄 업데이트용 엑셀 양식(입사연도·근속·법정참고연차 포함) 생성 및 업로드 파일 파싱 유틸리티

#### 4.7.2 `src/lib/hrApprovalLineResolver.ts`
- **규모 / 계층 / 메뉴ID**: 593줄 (17.4 KB) / `L8_DOMAIN_LIBS` / `HR_APPROVAL_INBOX` / 대칭·연관 쌍: `src/app/api/hr/approval-lines/route.ts`
- **주요 Export 심볼**: `parseApprovalLineSteps`, `parseRequestApprovalSteps`, `seedSampleApprovalLineTemplates`, `ensureDefaultApprovalLineTemplates`, `SubmitterContext`, `loadSubmitterContext`, `isTemplateEligibleForSubmitter`, `resolveApprovalLineSteps`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneTypes.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 2`)**: `src/app/api/hr/approval-lines/route.ts`, `src/app/api/hr/requests/route.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_approval_line_templates`, `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees` · 시그널 없음
- **핵심 기능 명세**: 사전 설계 결재선 템플릿의 제한조건(전사·회사·부서·팀원/팀장) 판별 및 1차·2차·3차 실제 결재권자(팀장·인사담당자·대표이사·타부서장·특정인) 해석을 담당하는 서버 도메인 모듈

#### 4.7.3 `src/lib/hrClientApi.ts`
- **규모 / 계층 / 메뉴ID**: 146줄 (4.4 KB) / `L8_DOMAIN_LIBS` / `HR_SHARED` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: `hrApiFetch`, `exportHrRowsToXlsx`, `formatKrCurrency`, `readHrDocumentFileAsDataUrl`
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 35`)**: `src/app/hr/components/desktop/DesktopAnnualLeaveRenewModal.tsx`, `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`, `src/app/hr/components/desktop/DesktopApprovalLineDesignPanel.tsx`, `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/desktop/DesktopCompanyManagePanel.tsx`, `src/app/hr/components/desktop/DesktopContractCertView.tsx`, `src/app/hr/components/desktop/DesktopDepartmentApproverPanel.tsx`, `src/app/hr/components/desktop/DesktopLeaveCalendarDashboard.tsx`, `src/app/hr/components/desktop/DesktopLeaveHistoryPanel.tsx`, `src/app/hr/components/desktop/DesktopLeavePromotionPanel.tsx`, `src/app/hr/components/desktop/DesktopNoticeBoardRoomView.tsx`, `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`, `src/app/hr/components/desktop/DesktopPayrollSlipView.tsx`, `src/app/hr/components/desktop/DesktopPermissionAdminView.tsx`, `src/app/hr/components/desktop/DesktopPersonnelMovementPanel.tsx`, `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`, `src/app/hr/components/desktop/DesktopRegulationView.tsx`, `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`, `src/app/hr/components/desktop/DesktopWeeklyApprovalView.tsx`, `src/app/hr/components/desktop/DesktopWorkLocationAssignPanel.tsx`, `src/app/hr/components/desktop/HrLoginScreen.tsx`, `src/app/hr/components/mobile/MobileApprovalTab.tsx`, `src/app/hr/components/mobile/MobileBoardTab.tsx`, `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`, `src/app/hr/components/mobile/MobileLocationManageSection.tsx`, `src/app/hr/components/mobile/MobilePunchDevTab.tsx`, `src/app/hr/components/mobile/MobilePunchTab.tsx`, `src/app/hr/components/mobile/MobileRegulationSection.tsx`, `src/app/hr/components/mobile/MobileRequestTab.tsx`, `src/app/hr/components/shared/HrAccountSwitchModal.tsx`, `src/app/hr/components/shared/HrChangePasswordModal.tsx`, `src/app/hr/components/shared/HrPrivacyConsentModal.tsx`, `src/app/hr/components/shared/HrPrivacyConsentPrintModal.tsx`, `src/app/hr/page.tsx`, `src/lib/hrWebAuthnClient.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `HIGH_COUPLING_HUB`
- **핵심 기능 명세**: 독립 인사·근태 클라이언트 fetch 오류 검증 래퍼(hrApiFetch), SheetJS 기반 엑셀(.xlsx) 내보내기(exportHrRowsToXlsx) 및 원화 통화 포맷 함수를 제공하는 유틸 모듈

#### 4.7.4 `src/lib/hrContractTemplates.ts`
- **규모 / 계층 / 메뉴ID**: 447줄 (32 KB) / `L8_DOMAIN_LIBS` / `HR_CONTRACTS_CERTS` / 대칭·연관 쌍: `src/app/api/hr/contracts/route.ts`
- **주요 Export 심볼**: `OfficialHrContractTemplateDef`, `OFFICIAL_HR_CONTRACT_TEMPLATES`
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/lib/hrStandaloneSchema.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 본사 정규직, 매장 정규직(수습), 변경계약서, 파트타임, 일용근로계약서 5종 및 비밀유지서약서(NDA) 1종 표준 양식 본문과 치환 변수를 정의하는 SSOT 모듈

#### 4.7.5 `src/lib/hrEmployeeImportService.ts`
- **규모 / 계층 / 메뉴ID**: 329줄 (10.7 KB) / `L8_DOMAIN_LIBS` / `HR_ORG_DIRECTORY` / 대칭·연관 쌍: `src/app/api/hr/organization/route.ts`
- **주요 Export 심볼**: `HrEmployeeImportRow`, `HrEmployeeImportResult`, `importHrEmployeesForCompany`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneDomain.ts`, `src/lib/piiCrypto.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `src/app/api/hr/organization/route.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_work_locations`, `hr_sa_work_schedules` · 시그널 없음
- **핵심 기능 명세**: 본사·자회사별 임직원 엑셀 일괄 업로드 트랜잭션 서비스. 사원코드 기준 UPSERT, 회사별 부서 자동 생성, 근무지 매칭 및 주민번호·계좌번호 마스킹 저장을 수행한다.

#### 4.7.6 `src/lib/hrPrivacyConsentForm.ts`
- **규모 / 계층 / 메뉴ID**: 174줄 (7.5 KB) / `L8_DOMAIN_LIBS` / `HR_CONSENT` / 대칭·연관 쌍: `src/app/hr/components/shared/HrPrivacyConsentModal.tsx`
- **주요 Export 심볼**: `ACTIVE_PRIVACY_CONSENT_FORM_CODE`, `ACTIVE_PRIVACY_CONSENT_VERSION`, `HrConsentTable`, `HrConsentSection`, `HrPrivacyConsentFormSpec`, `PRIVACY_CONSENT_FORM_V1`
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 4`)**: `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/consents/route.ts`, `src/app/hr/components/shared/HrPrivacyConsentModal.tsx`, `src/app/hr/components/shared/HrPrivacyConsentPrintModal.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 개인정보 처리 안내 및 선택 동의서 양식 정의 모듈. 버전 코드, 1~6항 본문·표 구조 및 선택·확인 항목 상수를 관리한다.

#### 4.7.7 `src/lib/hrRegulationDomain.ts`
- **규모 / 계층 / 메뉴ID**: 593줄 (19.2 KB) / `L8_DOMAIN_LIBS` / `HR_REGULATION` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`
- **주요 Export 심볼**: `formatParagraphMark`, `formatArticleLabel`, `formatArticleHeading`, `regulationPartOf`, `newClauseRowKey`, `escapeHtml`, `HrArticleGroup`, `groupByArticle`, `diffClauses`, `HrDiffPart`, `wordDiff`, `splitKeywords` 외 16개
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrRegulationTypes.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 6`)**: `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`, `src/app/hr/components/desktop/DesktopRegulationView.tsx`, `src/app/hr/components/mobile/MobileRegulationSection.tsx`, `src/app/hr/components/shared/HrRegulationCompareTable.tsx`, `src/lib/hrRegulationExcel.ts`, `src/lib/hrRegulationPdf.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 조문 라벨, 조 단위 묶음, 신구 조문 대조(diff), 단어 단위 변경 표시, 조·항 추가·삭제·번호 이동 편집 함수 및 출력·PDF용 HTML 블록을 생성하는 순수 함수 모듈

#### 4.7.8 `src/lib/hrRegulationExcel.ts`
- **규모 / 계층 / 메뉴ID**: 317줄 (9.9 KB) / `L8_DOMAIN_LIBS` / `HR_REGULATION` / 대칭·연관 쌍: `src/app/hr/components/desktop/DesktopRegulationView.tsx`
- **주요 Export 심볼**: `exportRegulationClausesToXlsx`, `downloadRegulationTemplateXlsx`, `ParsedRegulationExcelResult`, `parseRegulationXlsxFile`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrRegulationDomain.ts`, `src/lib/hrRegulationTypes.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 2`)**: `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`, `src/app/hr/components/desktop/DesktopRegulationView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 규정 조문 엑셀 내보내기, 업로드 양식 내려받기 및 신규·개정 규정 엑셀 파싱(행키·조항 매칭)을 처리하는 클라이언트 유틸리티

#### 4.7.9 `src/lib/hrRegulationPdf.ts`
- **규모 / 계층 / 메뉴ID**: 139줄 (4.4 KB) / `L8_DOMAIN_LIBS` / `HR_REGULATION` / 대칭·연관 쌍: `src/lib/hrRegulationDomain.ts`
- **주요 Export 심볼**: `HrPdfOptions`, `downloadRegulationPdf`, `printRegulationHtml`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrRegulationDomain.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 2`)**: `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`, `src/app/hr/components/desktop/DesktopRegulationView.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 규정 전문과 신구 조문 대조표를 A4 쪽 단위로 나누어 PDF(jsPDF·html2canvas)로 내려받고 인쇄 창을 여는 클라이언트 모듈

#### 4.7.10 `src/lib/hrRegulationTypes.ts`
- **규모 / 계층 / 메뉴ID**: 116줄 (2.7 KB) / `L8_DOMAIN_LIBS` / `HR_REGULATION` / 대칭·연관 쌍: `src/app/api/hr/regulations/route.ts`
- **주요 Export 심볼**: `HrRegulationVersionStatus`, `HR_REGULATION_VERSION_STATUS_LABELS`, `HrRegulationSummary`, `HrRegulationClause`, `HrRegulationVersion`, `HrRegulationHead`, `HrRegulationDetail`, `HrRegulationSearchHit`, `HrClauseChangeStatus`, `HR_CLAUSE_CHANGE_LABELS`, `HrClauseDiffItem`, `HrClauseDiffResult`
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 7`)**: `src/app/api/hr/regulations/route.ts`, `src/app/hr/components/desktop/DesktopRegulationRevisionEditor.tsx`, `src/app/hr/components/desktop/DesktopRegulationView.tsx`, `src/app/hr/components/mobile/MobileRegulationSection.tsx`, `src/app/hr/components/shared/HrRegulationCompareTable.tsx`, `src/lib/hrRegulationDomain.ts`, `src/lib/hrRegulationExcel.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 규정·차수·조문 행(규정명, 조, 항, 명칭, 내용, 시행일, 삭제여부) 타입과 신구 조문 대조 결과 타입 및 차수 상태 라벨을 정의하는 모듈

#### 4.7.11 `src/lib/hrStandaloneDomain.ts`
- **규모 / 계층 / 메뉴ID**: 841줄 (26.5 KB) / `L8_DOMAIN_LIBS` / `HR_SHARED` / 대칭·연관 쌍: `src/lib/hrStandaloneTypes.ts`
- **주요 Export 심볼**: `calculateHaversineMeters`, `normalizeClientIp`, `toIpWildcardBand`, `matchesAllowedIp`, `AttendanceVerifyEvaluation`, `evaluateAttendanceVerification`, `parseHmToMinutes`, `computeSpanNetMinutes`, `EffectiveWorkRuleInput`, `EffectiveWorkRule`, `resolveEffectiveWorkRule`, `calculateNightMinutes` 외 14개
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneTypes.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 30`)**: `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/leaves/route.ts`, `src/app/api/hr/movements/route.ts`, `src/app/api/hr/organization/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/requests/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/app/hr/components/desktop/DesktopAnnualLeaveRenewModal.tsx`, `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`, `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/desktop/DesktopContractCertView.tsx`, `src/app/hr/components/desktop/DesktopLeaveCalendarDashboard.tsx`, `src/app/hr/components/desktop/DesktopLeaveHistoryPanel.tsx`, `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`, `src/app/hr/components/desktop/DesktopPersonnelMovementPanel.tsx`, `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`, `src/app/hr/components/desktop/DesktopWeeklyApprovalView.tsx`, `src/app/hr/components/mobile/MobileApprovalTab.tsx`, `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`, `src/app/hr/components/mobile/MobileLocationManageSection.tsx`, `src/app/hr/components/mobile/MobilePunchDevTab.tsx`, `src/app/hr/components/mobile/MobilePunchTab.tsx`, `src/app/hr/components/mobile/MobileRecordsTab.tsx`, `src/app/hr/components/mobile/MobileRequestTab.tsx`, `src/app/hr/page.tsx`, `src/lib/hrEmployeeImportService.ts`, `src/lib/hrStandaloneSchema.ts`, `src/lib/hrWeeklyApprovalService.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `HIGH_COUPLING_HUB`
- **핵심 기능 명세**: Haversine GPS 거리 계산, 공인IP 패턴 매칭, 출퇴근 인증 판정, 근로시간·연차 차감일수 산출, 4대보험·원천세 급여 계산 및 계약서 변수 치환을 수행하는 순수 도메인 모듈

#### 4.7.12 `src/lib/hrStandaloneSchema.ts`
- **규모 / 계층 / 메뉴ID**: 1174줄 (68.8 KB) / `L8_DOMAIN_LIBS` / `HR_SHARED` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: `HR_WORKPLACE_ROOT_CODE`, `syncWorkLocationDepartments`, `ensureHrStandaloneSchema`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrContractTemplates.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/piiCrypto.ts`, `src/lib/supabaseErp.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 23`)**: `src/app/api/hr/approval-lines/route.ts`, `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/auth/change-password/route.ts`, `src/app/api/hr/auth/login/route.ts`, `src/app/api/hr/auth/logout/route.ts`, `src/app/api/hr/auth/session/route.ts`, `src/app/api/hr/auth/switch/route.ts`, `src/app/api/hr/board/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/consents/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/leave-promotions/route.ts`, `src/app/api/hr/leaves/route.ts`, `src/app/api/hr/movements/route.ts`, `src/app/api/hr/organization/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/permissions/route.ts`, `src/app/api/hr/regulations/route.ts`, `src/app/api/hr/requests/route.ts`, `src/app/api/hr/rooms/route.ts`, `src/app/api/hr/schedules/route.ts`, `src/app/api/hr/settings/route.ts`, `src/app/api/hr/webauthn/route.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_approval_line_templates`, `hr_sa_attendance_logs`, `hr_sa_board_posts`, `hr_sa_board_reads`, `hr_sa_certificates`, `hr_sa_companies`, `hr_sa_consent_forms`, `hr_sa_contract_templates`, `hr_sa_contracts`, `hr_sa_departments`, `hr_sa_device_change_logs`, `hr_sa_employee_documents`, `hr_sa_employees`, `hr_sa_employment_policies`, `hr_sa_leave_promotions`, `hr_sa_leave_reset_logs`, `hr_sa_meeting_rooms`, `hr_sa_payrolls`, `hr_sa_permission_group_menus`, `hr_sa_permission_groups`, `hr_sa_personnel_movements`, `hr_sa_privacy_consents`, `hr_sa_punch_attempt_logs`, `hr_sa_regulation_clauses`, `hr_sa_regulation_versions`, `hr_sa_regulations`, `hr_sa_requests`, `hr_sa_room_bookings`, `hr_sa_settings`, `hr_sa_webauthn_challenges`, `hr_sa_webauthn_credentials`, `hr_sa_weekly_approvals`, `hr_sa_work_locations`, `hr_sa_work_schedules` · 시그널 `HIGH_COUPLING_HUB`
- **핵심 기능 명세**: 기존 erp_* 테이블과 분리된 hr_sa_* 14개 PostgreSQL 테이블·인덱스 멱등 생성 및 부서·스케줄·근무지·테스트 계정·근태·공지·계약·급여 초기 시드를 초기화하는 서버 모듈

#### 4.7.13 `src/lib/hrStandaloneSession.ts`
- **규모 / 계층 / 메뉴ID**: 192줄 (5.9 KB) / `L8_DOMAIN_LIBS` / `HR_AUTH` / 대칭·연관 쌍: `src/lib/erpSessionToken.ts`
- **주요 Export 심볼**: `HR_SESSION_COOKIE_NAME`, `HR_SESSION_TTL_SECONDS`, `HrSessionPayload`, `signHrSessionToken`, `verifyHrSessionToken`, `extractHrCookieValue`, `getHrSessionFromRequest`, `buildHrSessionSetCookieHeader`, `buildHrSessionClearCookieHeader`, `extractHrRequestClientIp`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneTypes.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 25`)**: `src/app/api/hr/approval-lines/route.ts`, `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/auth/change-password/route.ts`, `src/app/api/hr/auth/login/route.ts`, `src/app/api/hr/auth/logout/route.ts`, `src/app/api/hr/auth/session/route.ts`, `src/app/api/hr/auth/switch/route.ts`, `src/app/api/hr/board/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/consents/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/leave-promotions/route.ts`, `src/app/api/hr/leaves/route.ts`, `src/app/api/hr/movements/route.ts`, `src/app/api/hr/organization/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/permissions/route.ts`, `src/app/api/hr/regulations/route.ts`, `src/app/api/hr/requests/route.ts`, `src/app/api/hr/rooms/route.ts`, `src/app/api/hr/schedules/route.ts`, `src/app/api/hr/settings/route.ts`, `src/app/api/hr/webauthn/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/middleware.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `HIGH_COUPLING_HUB`
- **핵심 기능 명세**: 독립 인사·근태 웹앱 전용 HMAC-SHA256 세션 토큰(dragonrpa_hr_session) 서명·검증, 쿠키 헤더 생성 및 클라이언트 공인IP 추출을 제공하는 보안 모듈

#### 4.7.14 `src/lib/hrStandaloneTypes.ts`
- **규모 / 계층 / 메뉴ID**: 987줄 (24.9 KB) / `L8_DOMAIN_LIBS` / `HR_SHARED` / 대칭·연관 쌍: `src/lib/hrStandaloneDomain.ts`
- **주요 Export 심볼**: `HrRoleCode`, `HrEmploymentStatus`, `HrEmploymentType`, `HrWageType`, `HrOvertimeStatus`, `HrRuleSource`, `HrScheduleType`, `HrPunchType`, `HrVerifyStatus`, `HrVerifyMethod`, `HrDeptAttendanceMode`, `HR_DEPT_ATTENDANCE_MODE_LABELS` 외 81개
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 57`)**: `src/app/api/hr/approval-lines/route.ts`, `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/auth/login/route.ts`, `src/app/api/hr/auth/session/route.ts`, `src/app/api/hr/auth/switch/route.ts`, `src/app/api/hr/board/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/consents/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/leave-promotions/route.ts`, `src/app/api/hr/leaves/route.ts`, `src/app/api/hr/movements/route.ts`, `src/app/api/hr/organization/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/permissions/route.ts`, `src/app/api/hr/requests/route.ts`, `src/app/api/hr/rooms/route.ts`, `src/app/api/hr/schedules/route.ts`, `src/app/api/hr/settings/route.ts`, `src/app/api/hr/webauthn/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/app/hr/components/desktop/DesktopAnnualLeaveRenewModal.tsx`, `src/app/hr/components/desktop/DesktopApprovalInboxView.tsx`, `src/app/hr/components/desktop/DesktopApprovalLineDesignPanel.tsx`, `src/app/hr/components/desktop/DesktopAttendanceLedgerView.tsx`, `src/app/hr/components/desktop/DesktopCompanyManagePanel.tsx`, `src/app/hr/components/desktop/DesktopContractCertView.tsx`, `src/app/hr/components/desktop/DesktopDepartmentApproverPanel.tsx`, `src/app/hr/components/desktop/DesktopLeaveCalendarDashboard.tsx`, `src/app/hr/components/desktop/DesktopLeaveHistoryPanel.tsx`, `src/app/hr/components/desktop/DesktopLeavePromotionPanel.tsx`, `src/app/hr/components/desktop/DesktopNoticeBoardRoomView.tsx`, `src/app/hr/components/desktop/DesktopOrgDirectoryView.tsx`, `src/app/hr/components/desktop/DesktopPayrollSlipView.tsx`, `src/app/hr/components/desktop/DesktopPermissionAdminView.tsx`, `src/app/hr/components/desktop/DesktopPersonnelMovementPanel.tsx`, `src/app/hr/components/desktop/DesktopScheduleLocationView.tsx`, `src/app/hr/components/desktop/DesktopWeeklyApprovalView.tsx`, `src/app/hr/components/desktop/DesktopWorkLocationAssignPanel.tsx`, `src/app/hr/components/mobile/HrMobileAppShell.tsx`, `src/app/hr/components/mobile/MobileApprovalTab.tsx`, `src/app/hr/components/mobile/MobileBoardTab.tsx`, `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`, `src/app/hr/components/mobile/MobileLocationManageSection.tsx`, `src/app/hr/components/mobile/MobilePunchDevTab.tsx`, `src/app/hr/components/mobile/MobilePunchTab.tsx`, `src/app/hr/components/mobile/MobileRecordsTab.tsx`, `src/app/hr/components/mobile/MobileRequestTab.tsx`, `src/app/hr/components/shared/HrAccountSwitchModal.tsx`, `src/app/hr/components/shared/HrPrivacyConsentModal.tsx`, `src/app/hr/components/shared/HrPrivacyConsentPrintModal.tsx`, `src/app/hr/page.tsx`, `src/lib/hrAnnualLeaveExcel.ts`, `src/lib/hrApprovalLineResolver.ts`, `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneSession.ts`, `src/lib/hrWeeklyApprovalService.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `HIGH_COUPLING_HUB`
- **핵심 기능 명세**: 독립 인사·근태 웹앱 전 계층 공용 타입·상수·한글 레이블 매핑 및 부트스트랩 응답 인터페이스(HrBootstrapPayload)를 정의하는 SSOT 모듈

#### 4.7.15 `src/lib/hrWebAuthnClient.ts`
- **규모 / 계층 / 메뉴ID**: 283줄 (8.8 KB) / `L8_DOMAIN_LIBS` / `HR_MOBILE_PWA` / 대칭·연관 쌍: `src/app/api/hr/webauthn/route.ts`
- **주요 Export 심볼**: `getOrCreateHrDeviceUid`, `isWebAuthnSupported`, `HrBiometricDeviceOs`, `detectBiometricDeviceOs`, `checkDeviceBiometricAvailable`, `registerHrBiometricDevice`, `verifyHrBiometricForPunch`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrClientApi.ts` · 호출 API `/api/hr/webauthn`
- **역방향 피참조 (`In`, `Fan-In: 4`)**: `src/app/hr/components/mobile/MobileDocsAndOrgTab.tsx`, `src/app/hr/components/mobile/MobilePunchDevTab.tsx`, `src/app/hr/components/mobile/MobilePunchTab.tsx`, `src/app/hr/components/shared/HrPrivacyConsentModal.tsx`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 삼성 갤럭시 지문 및 애플 아이폰 Face ID·Touch ID 출퇴근·근로계약 본인확인을 위한 브라우저 WebAuthn(navigator.credentials) 등록·검증 클라이언트 모듈

#### 4.7.16 `src/lib/hrWeeklyApprovalService.ts`
- **규모 / 계층 / 메뉴ID**: 461줄 (14.9 KB) / `L8_DOMAIN_LIBS` / `HR_ATTENDANCE_LEDGER` / 대칭·연관 쌍: `src/app/api/hr/weekly-approvals/route.ts`
- **주요 Export 심볼**: `getKstWeekRange`, `getKstPreviousWeekRange`, `shiftWeekStart`, `countInclusiveCalendarDays`, `computeSubstituteLeaveStatus`, `buildWeeklyApprovalRows`
- **정방향 의존 (`Out`)**: 내부 import `src/lib/hrStandaloneDomain.ts`, `src/lib/hrStandaloneTypes.ts` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 4`)**: `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/leaves/route.ts`, `src/app/api/hr/requests/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB `hr_sa_attendance_logs`, `hr_sa_companies`, `hr_sa_departments`, `hr_sa_employees`, `hr_sa_requests`, `hr_sa_weekly_approvals` · 시그널 없음
- **핵심 기능 명세**: 주간 팀장 승인 조직의 1주 단위 근무일수·휴일근무 집계 및 지난 1주 근로일 5일 초과 여부에 따른 대체휴무 가용일수·신청 자격 산출 도메인 서비스

#### 4.7.17 `src/lib/piiCrypto.ts`
- **규모 / 계층 / 메뉴ID**: 185줄 (7 KB) / `L8_DOMAIN_LIBS` / `HR_SECURITY` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: `isEncryptedPii`, `encryptPii`, `decryptPii`, `hmacPiiBlindIndex`, `maskResidentRegNo`, `maskBankAccount`, `maskPhone`, `hashPassword`, `verifyPassword`
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 5`)**: `src/app/api/hr/auth/change-password/route.ts`, `src/app/api/hr/auth/login/route.ts`, `src/app/api/hr/organization/route.ts`, `src/lib/hrEmployeeImportService.ts`, `src/lib/hrStandaloneSchema.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 개인정보 암호화 및 비밀번호 해시 모듈. 주민등록번호·계좌번호·연락처 AES-256-GCM 암호화·복호화·마스킹과 scrypt 비밀번호 해시·검증을 제공한다.

#### 4.7.18 `src/lib/supabaseErp.ts`
- **규모 / 계층 / 메뉴ID**: 35줄 (1.1 KB) / `L8_DOMAIN_LIBS` / `HR_DB` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: `supabaseErp`, `getErpPool`
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 24`)**: `src/app/api/hr/approval-lines/route.ts`, `src/app/api/hr/attendance/route.ts`, `src/app/api/hr/auth/change-password/route.ts`, `src/app/api/hr/auth/login/route.ts`, `src/app/api/hr/auth/session/route.ts`, `src/app/api/hr/auth/switch/route.ts`, `src/app/api/hr/board/route.ts`, `src/app/api/hr/bootstrap/route.ts`, `src/app/api/hr/consents/route.ts`, `src/app/api/hr/contracts/route.ts`, `src/app/api/hr/leave-promotions/route.ts`, `src/app/api/hr/leaves/route.ts`, `src/app/api/hr/movements/route.ts`, `src/app/api/hr/organization/route.ts`, `src/app/api/hr/payroll/route.ts`, `src/app/api/hr/permissions/route.ts`, `src/app/api/hr/regulations/route.ts`, `src/app/api/hr/requests/route.ts`, `src/app/api/hr/rooms/route.ts`, `src/app/api/hr/schedules/route.ts`, `src/app/api/hr/settings/route.ts`, `src/app/api/hr/webauthn/route.ts`, `src/app/api/hr/weekly-approvals/route.ts`, `src/lib/hrStandaloneSchema.ts`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 `HIGH_COUPLING_HUB`
- **핵심 기능 명세**: DB 연결 관리 모듈. 환경변수 기반 Supabase 서비스 롤 클라이언트와 PostgreSQL 커넥션 풀(pg Pool) 싱글턴을 제공한다.

### 4.8 `L9_DB_RPA_SCRIPTS` — 명세 스크립트 계층 (3개)

대상 범위: scripts/*.cjs

#### 4.8.1 `scripts/code_file_descriptions.cjs`
- **규모 / 계층 / 메뉴ID**: 112줄 (3.6 KB) / `L9_DB_RPA_SCRIPTS` / `SPEC_SYSTEM` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: `LAYERS`, `FILES`
- **정방향 의존 (`Out`)**: 내부 import `scripts/descriptions/hrStandaloneDescriptions.cjs` · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 코드 파일 계층 분류 및 기능 명세 사전 진입 모듈. HR 독립 프로젝트 계층 메타데이터와 파일 설명 사전을 병합하여 내보낸다.

#### 4.8.2 `scripts/descriptions/hrStandaloneDescriptions.cjs`
- **규모 / 계층 / 메뉴ID**: 626줄 (35.1 KB) / `L9_DB_RPA_SCRIPTS` / `SPEC_SSOT` / 대칭·연관 쌍: `scripts/code_file_descriptions.cjs`
- **주요 Export 심볼**: `HR_STANDALONE_DESCRIPTIONS`
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API 없음
- **역방향 피참조 (`In`, `Fan-In: 1`)**: `scripts/code_file_descriptions.cjs`
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 독립 인사·근태 웹앱(/hr 및 /api/hr/*) 전 구성 파일의 계층·메뉴ID·대칭쌍·기능 명세를 정의하는 사전 모듈

#### 4.8.3 `scripts/generate_code_file_spec.cjs`
- **규모 / 계층 / 메뉴ID**: 1467줄 (51.1 KB) / `L9_DB_RPA_SCRIPTS` / `SPEC_SYSTEM` / 대칭·연관 쌍: 없음
- **주요 Export 심볼**: 없음 (진입점/설정/정적파일)
- **정방향 의존 (`Out`)**: 내부 import 없음 · 호출 API `/api/share/[code]`
- **역방향 피참조 (`In`, `Fan-In: 0`)**: 없음
- **접근 DB 테이블 / 최적화 시그널**: DB 없음 · 시그널 없음
- **핵심 기능 명세**: 코드 파일 명세서 및 AST 매니페스트 자동 생성·검증 스크립트. docs/CODE_FILE_SPECIFICATION.md와 docs/code_file_manifest.json을 동기화하고 정합성을 검증한다.

---

## 부록 A. ERP 참조 정적 문서 목록 (0종)

`public/docs/` 및 `public/documents/` 하위에 배치되어 ERP 화면에서 조회·임베드하는 정적 HTML·PDF 문서 목록이다.

| 경로 | URL 경로 | 용량(KB) | 참조 ERP 파일 |
| :--- | :--- | :---: | :--- |

---

## 부록 B. 동일 저장소 내 비ERP 제외 파일 경계 (2개)

동일 저장소(`www.dragonrpa.co.kr`) 내 존재하나 `/erp` 진입 셸 및 `/api/erp`·공유·주주명부 의존성 범위 외부에 속하는 공식 홈페이지·라이선스 스토어·스케치 릴레이·배포 정리 파일 목록이다.

| 파일 경로 | 분류 도메인 | 라인 수 | 용량(KB) |
| :--- | :--- | :---: | :---: |
| `scripts/vercel-autopurge.cjs` | Vercel 배포 슬롯 정리 스크립트 | 116 | 4.3 |
| `src/app/page.tsx` | 공식 홈페이지·마케팅·스토어 화면 | 6 | 0.1 |
