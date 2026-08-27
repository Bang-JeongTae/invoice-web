# Invoice Web MVP - 개발 로드맵

**프로젝트명**: Invoice Web (견적서 웹뷰 시스템)  
**버전**: 1.0.0  
**시작일**: 2026-08-17  
**목표 배포일**: 2026-10-05  
**상태**: 계획 중 (Phase 1 진행 중)

---

## 📊 로드맵 개요

| Phase       | 기간                | 주요 목표                | 상태    |
| ----------- | ------------------- | ------------------------ | ------- |
| **Phase 1** | 8/20 - 9/03 (2주)   | 애플리케이션 골격 구축   | 진행 중 |
| **Phase 2** | 9/03 - 9/17 (2주)   | UI/UX 완성 (더미 데이터) | 예정    |
| **Phase 3** | 9/17 - 10/01 (2주)  | 핵심 기능 구현           | 예정    |
| **Phase 4** | 10/01 - 10/05 (1주) | 테스트 & 최적화 & 배포   | 예정    |

---

## 🏗️ Phase 1: 애플리케이션 골격 구축 (2주)

**목표**: Notion API 연동, 서버 아키텍처, 기본 타입 시스템 완성

### Task 1-1: Notion API 클라이언트 구현 (담당: Backend)

**기간**: 8/20 - 8/24 (1주)  
**우선순위**: P0  
**의존성**: 없음

#### 구현 내용

- [ ] Notion API 클라이언트 작성 (`src/lib/notion/client.ts`)
  - API 키 환경변수 설정
  - 재시도 로직 및 에러 핸들링
  - 타입 안전성 확보
- [ ] Notion 쿼리 함수 작성 (`src/lib/notion/queries.ts`)
  - `fetchInvoices()` - 견적서 목록 조회
  - `fetchInvoiceDetail()` - 견적서 상세 조회
  - `fetchShareToken()` - 공개 링크 토큰 검증
- [ ] Notion 타입 정의 (`src/lib/notion/types.ts`)
  - Notion 데이터베이스 필드 매핑
  - 원본 데이터 타입

#### 테스트 전략

```bash
# Unit test: Notion 쿼리 함수 (더미 데이터 활용)
npm run test -- notion/queries.test.ts

# 수동 테스트: .env.local에서 Notion API 키 검증
- Notion 데이터베이스 ID 확인
- API 호출 성공 여부 확인
```

#### 성공 기준

- ✅ Notion API 연동 성공 (데이터 로드 가능)
- ✅ 타입 정의 완료 (TypeScript strict mode 통과)
- ✅ 에러 핸들링 구현 (타임아웃, 인증 실패 등)
- ✅ 로컬 환경 동작 확인

#### 산출물

```
src/lib/notion/
├── client.ts        # Notion API 클라이언트 (완성)
├── queries.ts       # Notion 쿼리 함수 (완성)
└── types.ts         # Notion 타입 (완성)
```

---

### Task 1-2: 핵심 타입 및 유틸리티 정의 (담당: Backend)

**기간**: 8/20 - 8/24 (1주)  
**우선순위**: P0  
**의존성**: Task 1-1 (선행 권장)

#### 구현 내용

- [ ] Invoice 도메인 타입 정의 (`src/lib/types/invoice.ts`)
  - `Invoice`, `InvoiceItem`, `InvoiceWithItems` 인터페이스
  - Notion 데이터 → 도메인 모델 변환 함수
- [ ] Share Token 타입 정의 (`src/lib/types/share.ts`)
  - `ShareToken`, `TokenValidation` 인터페이스
- [ ] API 응답 타입 정의 (`src/lib/types/api.ts`)
  - `APIResponse<T>`, `ErrorResponse` 제네릭
- [ ] 상수 정의 (`src/lib/constants.ts`)
  - Invoice 상태 (active, expired, approved)
  - 페이지네이션 기본값 (limit: 20)
  - 캐싱 설정 (revalidate: 3600)
  - API 에러 코드
- [ ] 공통 유틸리티 (`src/lib/utils.ts`)
  - `cn()` - TailwindCSS 클래스 병합
  - `generateUUID()` - 토큰 생성
  - `validateToken()` - 토큰 검증

#### 테스트 전략

```bash
# Unit test: 유틸리티 함수
npm run test -- lib/utils.test.ts
```

#### 성공 기준

- ✅ 모든 인터페이스 정의 완료
- ✅ Notion 데이터 → 도메인 변환 로직 완성
- ✅ 타입 검증 통과 (TypeScript strict)
- ✅ 상수 관리 체계 구축

#### 산출물

```
src/lib/types/
├── invoice.ts       # Invoice 타입 (완성)
├── share.ts         # Share Token 타입 (완성)
└── api.ts           # API 응답 타입 (완성)

src/lib/
├── constants.ts     # 상수 (완성)
├── utils.ts         # 공통 유틸리티 (완성)
└── cn.ts            # 클래스 병합 유틸리티 (완성)
```

---

### Task 1-3: API 라우트 스켈레톤 및 미들웨어 구현 (담당: Backend)

**기간**: 8/24 - 8/31 (1주)  
**우선순위**: P0  
**의존성**: Task 1-1, Task 1-2

#### 구현 내용

- [ ] API 라우트 구조 설정
  - `src/app/api/health/route.ts` - 헬스체크 (P1)
  - `src/app/api/invoices/route.ts` - 목록/생성 스켈레톤
  - `src/app/api/invoices/[id]/route.ts` - 상세 조회 스켈레톤
  - `src/app/api/invoices/[id]/pdf/route.ts` - PDF 생성 스켈레톤
- [ ] 미들웨어 구현 (`src/middleware.ts`)
  - 요청/응답 로깅
  - CORS 헤더 설정 (선택적)
  - 에러 바운더리
- [ ] 요청 검증 미들웨어
  - `shareToken` 검증
  - `id` 형식 검증 (UUID)
  - 쿼리 파라미터 검증
- [ ] 응답 표준화
  - 성공 응답 래퍼
  - 에러 응답 포맷

#### 테스트 전략

```bash
# Unit test: 미들웨어 및 검증
npm run test -- lib/middleware.test.ts

# 통합 테스트: API 라우트 (Playwright MCP)
# - GET /api/health → 200 OK
# - GET /api/invoices?shareToken=invalid → 401 Unauthorized
```

#### 성공 기준

- ✅ 모든 API 라우트 스켈레톤 생성
- ✅ 미들웨어 구현 및 테스트
- ✅ 요청 검증 로직 작성
- ✅ 에러 핸들링 표준화

#### 산출물

```
src/app/api/
├── health/route.ts       # 헬스체크 (완성)
├── invoices/
│   ├── route.ts          # 목록 스켈레톤
│   └── [id]/
│       ├── route.ts      # 상세 조회 스켈레톤
│       └── pdf/route.ts  # PDF 생성 스켈레톤
└── middleware.ts         # API 미들웨어 (완성)
```

---

### Task 1-4: 캐싱 전략 구현 (ISR + 선택적 Redis) (담당: DevOps/Backend)

**기간**: 8/24 - 8/31 (1주)  
**우선순위**: P1  
**의존성**: Task 1-3

#### 구현 내용

- [ ] Next.js ISR (Incremental Static Regeneration) 설정
  - `revalidate=3600` - 견적서 목록 (1시간)
  - `revalidate=1800` - 견적서 상세 (30분)
  - `revalidate=false` - PDF (캐시 안 함)
- [ ] 캐시 전략 문서 작성 (`src/lib/cache/strategy.md`)
  - ISR vs Server-side caching 비교
  - 캐시 무효화 전략
- [ ] (선택) Redis 캐싱 (향후 고도화)
  - Redis 클라이언트 구현 (stub)
  - 캐시 키 생성 함수

#### 테스트 전략

```bash
# ISR 테스트: 로컬 환경
npm run build
npm run start  # ISR 동작 확인

# 성능 테스트: Lighthouse
# - FCP < 1.5s
# - LCP < 2.5s
```

#### 성공 기준

- ✅ ISR 설정 완료 및 로컬 검증
- ✅ 캐시 전략 문서화
- ✅ 성능 목표 달성 (FCP < 1.5s)

#### 산출물

```
src/lib/cache/
├── strategy.md      # 캐싱 전략 문서
└── client.ts        # Redis 클라이언트 (향후)
```

---

### Task 1-5: 환경 설정 및 배포 준비 (담당: DevOps)

**기간**: 8/24 - 8/31 (1주)  
**우선순위**: P1  
**의존성**: 없음 (병렬 가능)

#### 구현 내용

- [ ] 환경변수 설정
  - `.env.local` - 로컬 개발
  - `.env.example` - 템플릿 (공개)
  - Vercel 대시보드에서 환경변수 설정
- [ ] 빌드 설정 최적화
  - `next.config.js` 검토
  - Turbopack 설정 (Next.js 15.5.3)
  - 번들 분석 (`@next/bundle-analyzer`)
- [ ] GitHub Actions 설정 (선택적)
  - 자동 테스트
  - 자동 빌드 검사
  - 배포 자동화 (향후)
- [ ] 로깅 및 모니터링
  - Winston/Pino 로거 설정 (선택적)
  - Sentry 연동 (선택적, 향후)

#### 성공 기준

- ✅ 환경변수 설정 완료
- ✅ 로컬 빌드 성공 (`npm run build`)
- ✅ 배포 환경 준비 (Vercel)

#### 산출물

```
├── .env.example             # 환경변수 템플릿
├── next.config.js           # Next.js 설정
├── .github/workflows/       # GitHub Actions (선택)
└── vercel.json             # Vercel 배포 설정
```

---

## 🎨 Phase 2: UI/UX 완성 (더미 데이터) (2주)

**목표**: 모든 페이지 UI 완성, 더미 데이터로 레이아웃 검증

### Task 2-1: shadcn/ui 컴포넌트 확장 (담당: Frontend)

**기간**: 9/03 - 9/10 (1주)  
**우선순위**: P0  
**의존성**: Task 1-2 (타입 정의)

#### 구현 내용

- [ ] 기본 UI 컴포넌트 추가 (shadcn/ui)
  ```bash
  npx shadcn@latest add button
  npx shadcn@latest add card
  npx shadcn@latest add table
  npx shadcn@latest add badge
  npx shadcn@latest add input
  npx shadcn@latest add select
  npx shadcn@latest add pagination
  npx shadcn@latest add skeleton
  npx shadcn@latest add dialog  # (향후 PDF 미리보기용)
  ```
- [ ] 커스텀 컴포넌트 개발
  - `LoadingSpinner` - 로딩 상태 표시
  - `EmptyState` - 데이터 없음 상태
  - `ErrorFallback` - 에러 경계

#### 성공 기준

- ✅ 모든 shadcn/ui 컴포넌트 설치 완료
- ✅ 커스텀 컴포넌트 구현 완료
- ✅ Storybook 문서 작성 (선택적)

---

### Task 2-2: 목록 페이지 UI 구현 (담당: Frontend)

**기간**: 9/03 - 9/10 (1주)  
**우선순위**: P0  
**의존성**: Task 2-1

#### 구현 내용

- [ ] 페이지 구조 (`src/app/public/invoices/[shareToken]/page.tsx`)
  - Header 컴포넌트 (로고 + 타이틀)
  - SearchBar 컴포넌트 (고객명 검색)
  - FilterButton 컴포넌트 (상태 필터)
  - InvoiceCard 컴포넌트 (카드 목록)
  - Pagination 컴포넌트 (페이지네이션)
- [ ] InvoiceCard 컴포넌트 (`src/components/invoice/invoice-card.tsx`)
  - 견적서 번호, 고객명, 작성일, 상태, 합계 표시
  - 상태별 배지 색상 (활성: 초록, 만료: 주황, 승인: 파랑)
  - 클릭 → 상세 페이지 이동
- [ ] 반응형 스타일링
  - Desktop: 3열 그리드
  - Tablet: 2열 그리드
  - Mobile: 1열 스택
- [ ] 더미 데이터 통합
  - 샘플 데이터 `src/lib/mock-data.ts`
  - 5-10개 샘플 견적서 생성

#### 테스트 전략

```bash
# 렌더링 테스트: React Testing Library
npm run test -- components/invoice/invoice-card.test.tsx

# E2E 테스트: Playwright MCP
# - 페이지 로드
# - 카드 클릭 → 상세 페이지 이동
# - 검색 기능 동작
# - 필터 기능 동작
```

#### 성공 기준

- ✅ 모든 UI 컴포넌트 렌더링 완료
- ✅ 반응형 레이아웃 검증 (모바일/태블릿/데스크톱)
- ✅ 더미 데이터 표시 확인
- ✅ 상호작용 가능 (카드 클릭, 필터 등)

---

### Task 2-3: 상세 페이지 UI 구현 (담당: Frontend)

**기간**: 9/10 - 9/17 (1주)  
**우선순위**: P0  
**의존성**: Task 2-1

#### 구현 내용

- [ ] 페이지 구조 (`src/app/public/invoices/[shareToken]/[invoiceId]/page.tsx`)
  - InvoiceHeader - 로고 + 타이틀 + 문서번호
  - MetaInfo - 발행일, 유효기간
  - PartyInfo - 고객/회사 정보 (좌우 배치)
  - InvoiceTable - 항목 테이블
  - AmountSummary - 소계/세금/합계
  - Notes - 특수사항 텍스트
  - ActionButtons - 뒤로가기 + PDF 다운로드
- [ ] InvoiceTable 컴포넌트 (`src/components/invoice/invoice-table.tsx`)
  - 항목명, 수량, 단가, 합계 표시
  - 테이블 스크롤 가능 (모바일)
  - 숫자 포매팅 (1,000,000 형식)
- [ ] AmountSummary 컴포넌트 (`src/components/invoice/amount-summary.tsx`)
  - 소계, 세금, 합계 표시
  - 오른쪽 정렬
- [ ] 인쇄 최적화 스타일
  - A4 레이아웃 (210mm x 297mm)
  - 40px 여백
  - 검정 텍스트 + 회색 보조
  - 폰트: Noto Sans KR
- [ ] 더미 데이터 통합
  - 상세 견적서 샘플 데이터

#### 테스트 전략

```bash
# 렌더링 테스트
npm run test -- components/invoice/invoice-table.test.tsx

# E2E 테스트: Playwright MCP
# - 상세 페이지 로드
# - 모든 정보 표시 확인
# - 모바일에서 테이블 스크롤 가능 확인
# - 인쇄 미리보기 (Ctrl+P)
```

#### 성공 기준

- ✅ 모든 섹션 렌더링 완료
- ✅ 숫자 포매팅 적용
- ✅ 모바일 반응형 검증
- ✅ 인쇄 레이아웃 최적화 (A4)

---

### Task 2-4: 공통 레이아웃 및 네비게이션 (담당: Frontend)

**기간**: 9/03 - 9/10 (1주)  
**우선순위**: P1  
**의존성**: 없음 (병렬 가능)

#### 구현 내용

- [ ] 레이아웃 컴포넌트
  - Header (`src/components/layout/header.tsx`) - 로고 + 타이틀
  - Footer (`src/components/layout/footer.tsx`) - 저작권 정보
  - Container (`src/components/layout/container.tsx`) - 최대 너비 래퍼
- [ ] 라우팅 구조
  - `/public/invoices/[shareToken]` - 목록 페이지
  - `/public/invoices/[shareToken]/[invoiceId]` - 상세 페이지
  - `/` - 홈페이지 (향후)
- [ ] 에러 페이지
  - `src/app/public/invoices/error.tsx` - 에러 바운더리
  - `src/app/not-found.tsx` - 404 페이지

#### 성공 기준

- ✅ 레이아웃 컴포넌트 구현 완료
- ✅ 라우팅 구조 확인
- ✅ 에러 페이지 동작

---

## 💻 Phase 3: 핵심 기능 구현 (2주)

**목표**: Notion 데이터 연동, PDF 생성, 공개 링크 검증

### Task 3-1: 목록 API 구현 및 연동 (담당: Backend + Frontend)

**기간**: 9/17 - 9/24 (1주)  
**우선순위**: P0  
**의존성**: Task 1-3, Task 2-2

#### 구현 내용

- [ ] API 구현 (`src/app/api/invoices/route.ts`)

  ```typescript
  // GET /api/invoices?shareToken={token}&page=1&limit=20&status=active

  // 요청 검증
  // 1. shareToken 검증 (Notion에서 조회)
  // 2. 만료 여부 확인

  // Notion API 호출
  // 1. fetchInvoices() 호출
  // 2. 상태 필터 적용
  // 3. 페이지네이션 (offset, limit)

  // 응답 반환
  // - invoices[] (카드 표시용 필드만)
  // - pagination 정보
  ```

- [ ] 프론트엔드 연동 (`src/app/public/invoices/[shareToken]/page.tsx`)
  - API 호출 함수 작성
  - 데이터 로드 및 상태 관리
  - 검색/필터 로직 구현 (선택적: 서버/클라이언트)
  - ISR 설정 (`revalidate=3600`)
- [ ] 에러 처리
  - 토큰 유효하지 않음 (401)
  - 토큰 만료됨 (403)
  - 견적서 없음 (204)

#### 테스트 전략

```bash
# 단위 테스트: Notion 쿼리
npm run test -- lib/notion/queries.test.ts

# 통합 테스트: API (Playwright MCP)
# - GET /api/invoices?shareToken=valid → 200 + 데이터
# - GET /api/invoices?shareToken=expired → 403
# - GET /api/invoices?shareToken=invalid → 401
```

#### 성공 기준

- ✅ API 구현 완료
- ✅ Notion 데이터 정상 로드
- ✅ 에러 케이스 처리
- ✅ 프론트엔드 연동 완료

---

### Task 3-2: 상세 API 구현 및 연동 (담당: Backend + Frontend)

**기간**: 9/17 - 9/24 (1주)  
**우선순위**: P0  
**의존성**: Task 3-1

#### 구현 내용

- [ ] API 구현 (`src/app/api/invoices/[id]/route.ts`)

  ```typescript
  // GET /api/invoices/{id}?shareToken={token}

  // 요청 검증
  // 1. shareToken 검증
  // 2. id 형식 검증 (UUID)

  // Notion API 호출
  // 1. fetchInvoiceDetail() 호출
  // 2. 권한 확인 (shareToken이 이 견적서에 대한 접근 권한 있는지)

  // 응답 반환
  // - 전체 견적서 정보 (고객, 항목, 합계 등)
  ```

- [ ] 프론트엔드 연동 (`src/app/public/invoices/[shareToken]/[invoiceId]/page.tsx`)
  - API 호출 함수 작성
  - 데이터 로드 및 상태 관리
  - 숫자 포매팅 (1,000,000 → ₩1,000,000)
  - ISR 설정 (`revalidate=1800`)
- [ ] 에러 처리
  - 견적서 없음 (404)
  - 접근 권한 없음 (403)

#### 테스트 전략

```bash
# 통합 테스트: API (Playwright MCP)
# - GET /api/invoices/{validId}?shareToken=valid → 200 + 완전한 데이터
# - GET /api/invoices/{invalidId}?shareToken=valid → 404
# - GET /api/invoices/{id}?shareToken=wrongToken → 403
```

#### 성공 기준

- ✅ API 구현 완료
- ✅ 권한 검증 로직 구현
- ✅ 숫자 포매팅 적용
- ✅ 프론트엔드 연동 완료

---

### Task 3-3: PDF 생성 API 구현 (담당: Backend)

**기간**: 9/24 - 10/01 (1주)  
**우선순위**: P0  
**의존성**: Task 3-2

#### 구현 내용

- [ ] PDF 라이브러리 선택 및 설정
  - `@react-pdf/renderer` vs `html2pdf` 비교
  - 추천: `html2pdf` (레이아웃 재사용 가능)
- [ ] PDF 생성 로직 (`src/lib/pdf/generator.ts`)

  ```typescript
  // 입력: Invoice 데이터
  // 출력: PDF 바이너리

  // 1. HTML 템플릿 생성 (상세 페이지 구조 재사용)
  // 2. CSS 포함 (인쇄 최적화)
  // 3. 한글 폰트 포함 (Noto Sans KR 또는 Pretendard)
  // 4. PDF로 변환
  // 5. 메모리에 생성 (파일 저장 X)
  ```

- [ ] PDF 템플릿 (`src/lib/pdf/templates.ts`)
  - HTML 템플릿 (상세 페이지와 동일)
  - CSS 인라인 (외부 스타일 로드 불가)
- [ ] 폰트 설정 (`src/lib/pdf/fonts.ts`)
  - Noto Sans KR 다운로드 URL
  - 폰트 포함 로직
- [ ] API 구현 (`src/app/api/invoices/[id]/pdf/route.ts`)

  ```typescript
  // GET /api/invoices/{id}/pdf?shareToken={token}

  // 요청 검증 (Task 3-2와 동일)

  // PDF 생성
  // 1. fetchInvoiceDetail() 호출
  // 2. PDF 생성 함수 호출

  // 응답 반환
  // - Content-Type: application/pdf
  // - Content-Disposition: attachment; filename="..."
  // - 바이너리 데이터
  ```

- [ ] 파일명 생성 함수
  - "견적서*{invoiceNo}*{YYYYMMDD}.pdf"
  - 예: "견적서\_INV-2026-001_20260816.pdf"

#### 테스트 전략

```bash
# 단위 테스트: PDF 생성 (더미 데이터)
npm run test -- lib/pdf/generator.test.ts

# 통합 테스트: PDF API (Playwright MCP)
# - GET /api/invoices/{id}/pdf?shareToken=valid
#   → 200 + PDF 바이너리
#   → 파일명 올바름
#   → PDF 파일 다운로드 가능
#   → PDF 내용 검증 (텍스트, 이미지 포함 여부)

# 수동 테스트: 한글 렌더링
# - PDF 열기 → 한글 텍스트 정상 표시 확인
```

#### 성공 기준

- ✅ PDF 라이브러리 선택 및 설정 완료
- ✅ PDF 생성 로직 구현 (< 5초 생성 시간)
- ✅ 한글 폰트 렌더링 정상
- ✅ API 구현 및 테스트 통과
- ✅ 파일명 생성 함수 구현

---

### Task 3-4: 공개 링크 검증 로직 구현 (담당: Backend)

**기간**: 9/24 - 10/01 (1주)  
**우선순위**: P1  
**의존성**: Task 1-1, Task 3-1

#### 구현 내용

- [ ] 토큰 검증 함수 (`src/lib/invoice/validators.ts`)

  ```typescript
  // validateShareToken(token: string): Promise<TokenValidation>

  // 1. Notion에서 ShareTokens 테이블 조회
  // 2. token 필드와 비교
  // 3. expires_at 확인 (만료 여부)
  // 4. 결과 반환
  //    - valid: true/false
  //    - invoiceId: string (유효한 경우)
  //    - reason: string (유효하지 않은 이유)
  ```

- [ ] 토큰 생성 함수 (향후 관리자 페이지용)
  - UUID v4 생성
  - Notion에 저장

#### 성공 기준

- ✅ 토큰 검증 함수 구현
- ✅ 만료 여부 확인 로직
- ✅ 권한 검증 통과

---

## ✅ Phase 4: 테스트 & 최적화 & 배포 (1주)

**목표**: 모든 기능 테스트, 성능 최적화, 프로덕션 배포

### Task 4-1: 단위 및 통합 테스트 작성 (담당: QA/Backend)

**기간**: 10/01 - 10/03 (3일)  
**우선순위**: P0  
**의존성**: Phase 3 완료

#### 구현 내용

- [ ] 단위 테스트 (Jest + React Testing Library)
  ```bash
  # 대상 파일
  - src/lib/notion/queries.test.ts
  - src/lib/invoice/formatter.test.ts
  - src/lib/invoice/validators.test.ts
  - src/components/invoice/invoice-card.test.tsx
  - src/components/invoice/invoice-table.test.tsx
  ```
- [ ] 통합 테스트 (API)
  ```bash
  # 테스트 케이스
  - API 요청 검증
  - Notion 데이터 로드
  - 응답 형식 검증
  ```

#### 성공 기준

- ✅ 테스트 커버리지 80%+ (라인)
- ✅ 커버리지 75%+ (브랜치)
- ✅ 모든 테스트 통과

---

### Task 4-2: E2E 테스트 (Playwright MCP) (담당: QA)

**기간**: 10/01 - 10/03 (3일)  
**우선순위**: P0  
**의존성**: Phase 3 완료

#### 구현 내용

- [ ] E2E 테스트 시나리오

  ```bash
  # 1. 공개 링크 접속 및 목록 표시
  #    - 공개 링크 방문
  #    - 견적서 목록 로드 확인
  #    - 5개 이상 카드 표시 확인

  # 2. 카드 클릭 → 상세 페이지 이동
  #    - 첫 번째 카드 클릭
  #    - URL 변경 확인
  #    - 상세 정보 로드 확인

  # 3. PDF 다운로드
  #    - PDF 다운로드 버튼 클릭
  #    - 파일 다운로드 완료
  #    - 파일명 검증

  # 4. 검색 기능
  #    - 고객명 검색
  #    - 필터링된 결과 확인

  # 5. 모바일 반응형
  #    - 모바일 뷰 (375px)
  #    - 태블릿 뷰 (768px)
  #    - 데스크톱 뷰 (1920px)
  ```

#### 성공 기준

- ✅ 모든 E2E 테스트 통과
- ✅ 모든 디바이스에서 동작

---

### Task 4-3: 성능 최적화 및 Lighthouse 검사 (담당: Frontend/DevOps)

**기간**: 10/01 - 10/03 (3일)  
**우선순위**: P1  
**의존성**: Phase 3 완료

#### 구현 내용

- [ ] Lighthouse 검사
  - FCP (First Contentful Paint): < 1.5s
  - LCP (Largest Contentful Paint): < 2.5s
  - CLS (Cumulative Layout Shift): < 0.1
  - PageSpeed Score: 90+
- [ ] 최적화 항목
  - 이미지 최적화 (Next.js Image)
  - CSS 최소화 (Tailwind purge)
  - JavaScript 번들 분석 (`@next/bundle-analyzer`)
  - 서버 응답 시간 (TTFB) 최소화
- [ ] 커스텀 성능 지표
  - API 응답 시간: < 1s
  - PDF 생성 시간: < 5s
  - 캐시 히트율: > 80%

#### 성공 기준

- ✅ Lighthouse Score 90+ (모바일)
- ✅ 모든 성능 지표 달성
- ✅ 번들 크기 최소화

---

### Task 4-4: 배포 및 최종 검증 (담당: DevOps)

**기간**: 10/03 - 10/05 (2일)  
**우선순위**: P0  
**의존성**: Task 4-1, 4-2, 4-3 완료

#### 구현 내용

- [ ] 배포 전 체크리스트

  ```bash
  # 1. 빌드 검사
  npm run build           # 빌드 성공
  npm run check-all       # 모든 검사 통과

  # 2. 환경 검증
  - 환경변수 설정 확인
  - Notion API 키 검증
  - Vercel 대시보드 설정 확인

  # 3. 문서 확인
  - README.md 업데이트
  - CHANGELOG.md 작성
  - API 문서 완성
  ```

- [ ] Vercel 배포

  ```bash
  # 1. Staging 배포
  git push origin main  # 자동 배포

  # 2. Staging 검증
  - URL 확인: https://invoice-web-staging.vercel.app
  - 기능 테스트
  - Lighthouse 재검사

  # 3. Production 배포
  # - 승인 후 프로덕션 배포
  # - URL: https://invoice-web.com (또는 설정된 도메인)
  ```

- [ ] 배포 후 모니터링
  - 에러 로그 확인 (Sentry)
  - 성능 지표 확인 (Vercel Analytics)
  - 사용자 피드백 수집

#### 성공 기준

- ✅ 모든 빌드 검사 통과
- ✅ Staging 배포 성공
- ✅ Production 배포 성공
- ✅ 배포 후 모니터링 설정

---

## 📋 Task 의존성 맵

```
Phase 1
├── Task 1-1: Notion API 클라이언트
│   └── Task 1-3: API 라우트 스켈레톤
│       └── Task 1-4: 캐싱 전략
├── Task 1-2: 타입 및 유틸리티 정의
│   ├── Task 1-3: API 라우트 스켈레톤
│   └── Task 2-1: shadcn/ui 컴포넌트
└── Task 1-5: 환경 설정 (병렬 가능)

Phase 2
├── Task 2-1: shadcn/ui 컴포넌트
│   ├── Task 2-2: 목록 페이지 UI
│   └── Task 2-3: 상세 페이지 UI
└── Task 2-4: 공통 레이아웃 (병렬 가능)

Phase 3
├── Task 3-1: 목록 API (Task 1-3 + Task 2-2)
├── Task 3-2: 상세 API (Task 3-1)
├── Task 3-3: PDF 생성 API (Task 3-2)
└── Task 3-4: 토큰 검증 (Task 1-1 + Task 3-1)

Phase 4
├── Task 4-1: 단위/통합 테스트 (Phase 3 완료)
├── Task 4-2: E2E 테스트 (Phase 3 완료)
├── Task 4-3: 성능 최적화 (Phase 3 완료)
└── Task 4-4: 배포 (Task 4-1, 4-2, 4-3 완료)
```

---

## 🎯 병렬 개발 전략

### 1주차 (8/20 - 8/24)

**병렬 실행 가능**:

- Task 1-1 (Notion API) + Task 1-2 (타입 정의) + Task 1-5 (환경 설정)

**예시 팀 배치**:

- 개발자 A: Task 1-1 (Notion API 클라이언트)
- 개발자 B: Task 1-2 (타입 정의)
- DevOps: Task 1-5 (환경 설정)

### 2주차 (8/24 - 8/31)

**병렬 실행 가능**:

- Task 1-3 (API 라우트) + Task 1-4 (캐싱) + Task 2-1 (UI 컴포넌트)

**예시 팀 배치**:

- 개발자 A: Task 1-3 (API 라우트)
- 개발자 B: Task 2-1 (UI 컴포넌트)
- DevOps: Task 1-4 (캐싱)

### 3주차 (9/03 - 9/10)

**병렬 실행 가능**:

- Task 2-2 (목록 페이지) + Task 2-3 (상세 페이지) + Task 2-4 (레이아웃)

**예시 팀 배치**:

- 개발자 A: Task 2-2 (목록 페이지)
- 개발자 B: Task 2-3 (상세 페이지)
- 디자이너/개발자 C: Task 2-4 (공통 레이아웃)

### 4주차 (9/10 - 9/17)

**순차 실행** (Task 2-3은 완료되어야 Task 3-1 시작):

- Task 3-1 (목록 API)

### 5주차 (9/17 - 9/24)

**순차 실행**:

- Task 3-2 (상세 API) + Task 3-3 (PDF) + Task 3-4 (토큰 검증)

### 6주차 (9/24 - 10/01)

**순차 실행**:

- Task 3-3 (PDF) + Task 3-4 (토큰 검증) 완료

### 7주차 (10/01 - 10/05)

**병렬 실행**:

- Task 4-1 (단위 테스트) + Task 4-2 (E2E 테스트) + Task 4-3 (성능 최적화)
- Task 4-4 (배포)

---

## 📊 진행 상황 추적

### 현재 상태 (2026-08-17)

- ✅ Phase 1 시작 예정 (8/20)
- 기본 프로젝트 구조 완료 (69a2b40)
- UI 컴포넌트 레이아웃 추가됨 (6f7bbcf)

### 마일스톤

| 마일스톤      | 예정일 | 상태 | Task                    |
| ------------- | ------ | ---- | ----------------------- |
| Phase 1 완료  | 9/03   | 예정 | 1-1, 1-2, 1-3, 1-4, 1-5 |
| Phase 2 완료  | 9/17   | 예정 | 2-1, 2-2, 2-3, 2-4      |
| Phase 3 완료  | 10/01  | 예정 | 3-1, 3-2, 3-3, 3-4      |
| Phase 4 완료  | 10/05  | 예정 | 4-1, 4-2, 4-3, 4-4      |
| 프로덕션 배포 | 10/05  | 예정 | -                       |

---

## 📝 Task 상태 업데이트 방법

매 Task 완료 후 다음과 같이 업데이트:

```markdown
### Task X-Y: [제목] ✅ 완료

**완료일**: YYYY-MM-DD  
**구현자**: [이름]  
**PR**: #[번호]  
**커밋**: [해시]

**완료 내용**:

- [x] 구현 항목 1
- [x] 구현 항목 2
- [x] 테스트 완료

**다음 Task**: Task X+1-Y
```

---

## 🔧 개발 명령어 참조

```bash
# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 모든 검사 통과 확인
npm run check-all

# 테스트 실행
npm run test
npm run test:watch
npm run test:coverage

# Linting
npm run lint
npm run lint:fix

# 타입 검사
npm run type-check
```

---

## 📚 참고 문서

- [PRD (Product Requirements Document)](./PRD.md)
- [프로젝트 구조](./guides/project-structure.md)
- [스타일링 가이드](./guides/styling-guide.md)
- [컴포넌트 패턴](./guides/component-patterns.md)
- [Next.js 15.5.3 가이드](./guides/nextjs-15.md)
- [폼 처리 가이드](./guides/forms-react-hook-form.md)

---

**문서 버전**: 1.0.0  
**마지막 수정**: 2026-08-17  
**다음 검토**: 9/03 (Phase 1 완료 후)
