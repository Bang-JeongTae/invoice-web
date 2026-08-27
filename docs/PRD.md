# Invoice Web MVP - 제품 요구사항 문서 (PRD)

**프로젝트명**: Invoice Web (견적서 웹뷰 시스템)  
**버전**: 1.0.0  
**작성일**: 2026-08-16  
**상태**: Draft  
**담당**: Product Team

---

## 📋 Executive Summary

**Invoice Web**는 Notion에 저장된 견적서 데이터를 웹 인터페이스로 안전하게 공유하고, 클라이언트가 PDF로 다운로드할 수 있는 MVP 프로젝트입니다.

### 핵심 목표

- ✅ Notion 데이터베이스와의 실시간 동기화
- ✅ 클라이언트 친화적인 웹 인터페이스 제공
- ✅ 한 클릭 PDF 다운로드 기능
- ✅ 보안과 성능을 고려한 아키텍처

### 비즈니스 가치

- 영업팀: 별도의 문서 작성 시간 절감 (Notion에만 작성)
- 클라이언트: 어디서나 웹으로 견적서 확인 가능
- 회사: 전문적인 이미지 제공 + 문서 관리 자동화

### 성공 지표

| 지표             | 목표값 | 측정 기준     |
| ---------------- | ------ | ------------- |
| 페이지 로드 시간 | < 2초  | Lighthouse    |
| PDF 생성 시간    | < 5초  | 서버 로그     |
| 모바일 접근성    | 90%+   | 사용자 테스트 |
| 다운로드 완료율  | 80%+   | 분석 이벤트   |

---

## 🎬 User Stories & Acceptance Criteria

### US-001: 견적서 목록 조회

**As a** 클라이언트  
**I want to** 공유받은 링크에서 견적서 목록을 볼 수 있다  
**So that** 여러 견적서 중 원하는 것을 선택할 수 있다

**Acceptance Criteria**:

```gherkin
Given 공개 링크로 접속했을 때
When 페이지가 로드되면
Then 진행 중인 모든 견적서가 목록으로 표시된다
And 각 견적서 카드에는 (고객명, 작성일, 상태, 유효기간)이 표시된다
And 상태별로 필터링할 수 있다 (활성, 만료, 승인됨)
And 검색 기능으로 고객명을 찾을 수 있다
```

**기술 상세**:

- 페이지: `/public/invoices/[shareToken]`
- 표시 항목: 최대 20개 (페이지네이션)
- 로드 시간: < 1.5초
- 캐싱: ISR with revalidate=3600

---

### US-002: 견적서 상세 조회

**As a** 클라이언트  
**I want to** 선택한 견적서의 전체 내용을 볼 수 있다  
**So that** 항목별 가격과 조건을 확인할 수 있다

**Acceptance Criteria**:

```gherkin
Given 견적서 목록에서 항목을 선택했을 때
When 상세 페이지가 로드되면
Then 다음 정보들이 표시된다:
  | 항목 | 표시 위치 |
  | 회사 로고 | 상단 중앙 |
  | "견적서" 타이틀 | 로고 아래 |
  | 견적서 번호 | 우측 상단 |
  | 발행일/유효기간 | 우측 상단 |
  | 고객명/주소/연락처 | 좌측 중상단 |
  | 회사명/주소/연락처 | 우측 중상단 |
  | 상품명/수량/단가/합계 테이블 | 중단 |
  | 부분세계/세금/합계금액 | 우측 하단 |
  | 특수사항/비고 | 하단 |
And 테이블은 스크롤 가능해야 한다 (모바일)
And 반응형 레이아웃으로 렌더링된다
```

**기술 상세**:

- 페이지: `/public/invoices/[shareToken]/[invoiceId]`
- API 호출: `GET /api/invoices/[id]`
- 응답 시간: < 1초
- 캐싱: ISR with revalidate=1800

---

### US-003: PDF 다운로드

**As a** 클라이언트  
**I want to** 견적서를 PDF로 다운로드할 수 있다  
**So that** 오프라인에서도 열람하고 인쇄할 수 있다

**Acceptance Criteria**:

```gherkin
Given 견적서 상세 페이지에서 "PDF 다운로드" 버튼을 클릭했을 때
When PDF 생성이 시작되면
Then 로딩 표시기가 나타나고
And 5초 이내에 PDF 파일이 다운로드된다
And 파일명은 "견적서_{견적서ID}_{생성일시}.pdf"이다
And PDF는 A4 사이즈, 웹에서 보는 것과 동일한 레이아웃이다
And 다운로드 후 브라우저로 돌아올 수 있다
```

**기술 상세**:

- 엔드포인트: `GET /api/invoices/[id]/pdf`
- 라이브러리: `@react-pdf/renderer` 또는 `html2pdf`
- 생성 시간 목표: < 5초
- 파일 용량: < 5MB

---

### US-004: 공개 링크 공유

**As a** 영업팀 담당자  
**I want to** 각 고객별로 고유한 공개 링크를 생성할 수 있다  
**So that** 안전하게 견적서를 공유할 수 있다

**Acceptance Criteria**:

```gherkin
Given 관리자 페이지에서 링크 생성 기능을 사용했을 때
When 고객과 유효기간을 선택하면
Then 고유한 토큰이 생성되고
And "https://invoice-web.com/public/invoices/{shareToken}" 형식의 링크가 만들어진다
And 이 링크는 유효기간이 만료될 때까지 유효하다
And 링크 만료 후 접속 시 "만료된 링크" 메시지가 표시된다
```

**기술 상세**:

- 토큰 생성: UUID v4 (36글자)
- 저장소: Notion의 `share_token` 필드
- 토큰 만료: 유효기간 필드와 동일
- 보안: HTTPS only, HttpOnly 토큰 쿠키 검토

---

## 📊 Feature List (MVP)

### 1. Notion 데이터 동기화

| 기능             | 우선순위 | 상세                              |
| ---------------- | -------- | --------------------------------- |
| 자동 데이터 로드 | P0       | API 키로 Notion 데이터베이스 읽기 |
| 필드 매핑        | P0       | Notion 필드 → 웹 필드 자동 변환   |
| 캐싱 전략        | P1       | ISR 또는 Redis 캐싱               |
| 동기화 주기      | P2       | 1시간마다 자동 재검증             |

### 2. 웹 인터페이스

| 페이지                                      | 기능                  | 우선순위 |
| ------------------------------------------- | --------------------- | -------- |
| `/public/invoices/[shareToken]`             | 목록 조회 + 필터/검색 | P0       |
| `/public/invoices/[shareToken]/[invoiceId]` | 상세 조회             | P0       |
| `/invoices` (내부)                          | 관리자 목록 (향후)    | P2       |
| `/admin/share-links` (내부)                 | 공개 링크 관리 (향후) | P2       |

### 3. PDF 생성 및 다운로드

| 기능              | 상세                          | 우선순위 |
| ----------------- | ----------------------------- | -------- |
| PDF 생성 API      | `/api/invoices/[id]/pdf`      | P0       |
| 한글 지원         | 나눔고딕 또는 Pretendard 폰트 | P0       |
| 레이아웃          | HTML 구조 → PDF 변환          | P0       |
| 파일명 생성       | `견적서_[ID]_[날짜].pdf`      | P0       |
| 스트리밍 다운로드 | 대용량 파일 처리              | P1       |

### 4. UI/UX 컴포넌트

| 컴포넌트          | 용도         | shadcn/ui 기반   |
| ----------------- | ------------ | ---------------- |
| InvoiceCard       | 목록 카드    | Card + Badge     |
| InvoiceTable      | 항목 테이블  | Table + Input    |
| PDFDownloadButton | PDF 다운로드 | Button + Icon    |
| LoadingSpinner    | 로딩 상태    | Spinner (커스텀) |
| EmptyState        | 데이터 없음  | 커스텀           |
| ErrorBoundary     | 에러 처리    | React 내장       |

---

## 🏗️ Technical Architecture

### 시스템 구성도

```
┌─────────────────────────────────────────────────────────────┐
│                      Client (Browser)                       │
├─────────────────────────────────────────────────────────────┤
│  - React 19 + TypeScript 5                                  │
│  - TailwindCSS v4 + shadcn/ui                               │
│  - React Hook Form + Zod                                    │
└────────────────┬──────────────────────┬──────────────────────┘
                 │ HTTPS               │ HTTPS
                 ▼                      ▼
    ┌────────────────────────┐ ┌──────────────────┐
    │   Next.js Server       │ │  Notion API      │
    │  (App Router)          │ │  (External)      │
    ├────────────────────────┤ └──────────────────┘
    │ - Server Actions       │
    │ - API Routes           │
    │ - ISR/SSR              │
    └────────┬───────────────┘
             │
             ▼
    ┌────────────────────────┐
    │  Response Cache        │
    │  (ISR/Revalidate)      │
    └────────────────────────┘
```

### 폴더 구조

```
src/
├── app/
│   ├── page.tsx                    # 홈페이지
│   ├── layout.tsx                  # 루트 레이아웃
│   ├── globals.css                 # 전역 스타일
│   │
│   ├── public/
│   │   └── invoices/
│   │       ├── [shareToken]/
│   │       │   ├── page.tsx        # 목록 페이지
│   │       │   └── [invoiceId]/
│   │       │       └── page.tsx    # 상세 페이지
│   │       └── error.tsx           # 에러 페이지
│   │
│   └── api/
│       ├── invoices/
│       │   ├── route.ts            # GET 목록, POST 생성
│       │   └── [id]/
│       │       ├── route.ts        # GET 상세
│       │       └── pdf/
│       │           └── route.ts    # GET PDF 생성
│       └── health/
│           └── route.ts            # 상태 체크
│
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── table.tsx
│   │   ├── badge.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   └── skeleton.tsx
│   │
│   ├── invoice/
│   │   ├── invoice-card.tsx        # 카드 컴포넌트
│   │   ├── invoice-detail.tsx      # 상세 뷰
│   │   ├── invoice-table.tsx       # 항목 테이블
│   │   ├── pdf-viewer.tsx          # PDF 미리보기
│   │   └── pdf-download-button.tsx # 다운로드 버튼
│   │
│   ├── layout/
│   │   ├── header.tsx
│   │   ├── footer.tsx
│   │   └── container.tsx
│   │
│   └── common/
│       ├── loading-spinner.tsx
│       ├── empty-state.tsx
│       └── error-fallback.tsx
│
├── lib/
│   ├── utils.ts                    # 공통 유틸리티
│   ├── cn.ts                       # 클래스 병합
│   ├── constants.ts                # 상수
│   │
│   ├── notion/
│   │   ├── client.ts               # Notion API 클라이언트
│   │   ├── queries.ts              # 쿼리 함수들
│   │   └── types.ts                # Notion 타입
│   │
│   ├── invoice/
│   │   ├── service.ts              # 비즈니스 로직
│   │   ├── formatter.ts            # 포맷팅
│   │   └── validators.ts           # 검증
│   │
│   ├── pdf/
│   │   ├── generator.ts            # PDF 생성
│   │   ├── templates.ts            # PDF 템플릿
│   │   └── fonts.ts                # 폰트 설정
│   │
│   └── types/
│       ├── invoice.ts              # Invoice 타입
│       ├── share.ts                # Share token 타입
│       └── api.ts                  # API 응답 타입
│
└── styles/
    ├── globals.css
    └── invoice.css                 # Invoice 전용 스타일
```

### 데이터 흐름

```
1. 요청
   Client → GET /public/invoices/[shareToken]/[invoiceId]

2. 서버 처리
   a) 토큰 검증
   b) Notion API 호출 (캐시 먼저 확인)
   c) 데이터 변환/포맷팅
   d) React 컴포넌트 렌더링

3. 응답
   HTML/JSON → Client (캐시 헤더: Cache-Control, ETag)

4. PDF 생성 (요청 시)
   Client → GET /api/invoices/[id]/pdf
   → PDF 바이너리 생성
   → Content-Type: application/pdf
   → 다운로드
```

---

## 🗄️ Data Schema

### Notion Database Structure

#### 테이블명: `Invoices` (견적서)

| 필드명             | 타입     | 필수 | 설명                             |
| ------------------ | -------- | ---- | -------------------------------- |
| `id`               | ID       | ✅   | Notion 페이지 ID                 |
| `invoice_no`       | Text     | ✅   | 견적서 번호 (고유값)             |
| `customer_name`    | Text     | ✅   | 고객명                           |
| `customer_email`   | Email    | -    | 고객 이메일                      |
| `customer_phone`   | Phone    | -    | 고객 연락처                      |
| `customer_address` | Text     | -    | 고객 주소                        |
| `created_date`     | Date     | ✅   | 작성일                           |
| `valid_until`      | Date     | ✅   | 유효기간 만료일                  |
| `status`           | Select   | ✅   | 상태 (Active, Expired, Approved) |
| `items`            | Relation | ✅   | 항목 (InvoiceItems와 관계)       |
| `total_amount`     | Number   | ✅   | 합계금액                         |
| `tax_rate`         | Number   | -    | 세율 (%)                         |
| `notes`            | Text     | -    | 특수사항/비고                    |
| `share_tokens`     | Relation | -    | 공개 링크 토큰들                 |
| `created_at`       | Date     | ✅   | 생성 시간 (자동)                 |
| `updated_at`       | Date     | ✅   | 수정 시간 (자동)                 |

#### 테이블명: `InvoiceItems` (항목)

| 필드명         | 타입     | 필수 | 설명                         |
| -------------- | -------- | ---- | ---------------------------- |
| `id`           | ID       | ✅   | Notion 페이지 ID             |
| `invoice_id`   | Relation | ✅   | 소속 견적서 (Invoices 참조)  |
| `product_name` | Text     | ✅   | 상품명                       |
| `description`  | Text     | -    | 상품 설명                    |
| `quantity`     | Number   | ✅   | 수량                         |
| `unit_price`   | Number   | ✅   | 단가                         |
| `amount`       | Formula  | ✅   | 합계 (quantity × unit_price) |
| `order`        | Number   | ✅   | 정렬 순서                    |

#### 테이블명: `ShareTokens` (공개 링크)

| 필드명           | 타입     | 필수 | 설명                        |
| ---------------- | -------- | ---- | --------------------------- |
| `id`             | ID       | ✅   | Notion 페이지 ID            |
| `token`          | Text     | ✅   | UUID v4 토큰 (고유값)       |
| `invoice_id`     | Relation | ✅   | 대상 견적서 (Invoices 참조) |
| `customer_email` | Email    | -    | 수신자 이메일               |
| `expires_at`     | Date     | ✅   | 토큰 만료일                 |
| `created_at`     | Date     | ✅   | 생성 시간 (자동)            |
| `last_accessed`  | Date     | -    | 마지막 접근 시간            |
| `access_count`   | Number   | -    | 접근 횟수                   |

### TypeScript 타입 정의

```typescript
// src/lib/types/invoice.ts

interface Invoice {
  id: string // Notion 페이지 ID
  invoiceNo: string // 견적서 번호
  customerName: string
  customerEmail?: string
  customerPhone?: string
  customerAddress?: string
  createdDate: Date
  validUntil: Date
  status: 'active' | 'expired' | 'approved'
  items: InvoiceItem[]
  totalAmount: number
  taxRate?: number
  notes?: string
  createdAt: Date
  updatedAt: Date
}

interface InvoiceItem {
  id: string
  invoiceId: string
  productName: string
  description?: string
  quantity: number
  unitPrice: number
  amount: number // calculated: quantity × unitPrice
  order: number
}

interface ShareToken {
  id: string
  token: string // UUID v4
  invoiceId: string
  customerEmail?: string
  expiresAt: Date
  createdAt: Date
  lastAccessed?: Date
  accessCount: number
}

interface APIResponse<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
  meta?: {
    timestamp: string
    version: string
  }
}
```

---

## 🔌 API Specification

### 1. 견적서 목록 조회

```
GET /api/invoices?shareToken={token}&page=1&limit=20

Query Parameters:
  - shareToken (string, required): 공개 링크 토큰
  - page (number, optional): 페이지 번호 (기본값: 1)
  - limit (number, optional): 페이지당 항목 수 (기본값: 20)
  - status (string, optional): 필터 (active, expired, approved)

Response (200 OK):
{
  "success": true,
  "data": {
    "invoices": [
      {
        "id": "abc123",
        "invoiceNo": "INV-2026-001",
        "customerName": "홍길동",
        "createdDate": "2026-08-16",
        "validUntil": "2026-09-16",
        "status": "active",
        "totalAmount": 5000000
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "pages": 3
    }
  },
  "meta": {
    "timestamp": "2026-08-16T10:30:00Z",
    "version": "1.0.0"
  }
}

Error Response (401 Unauthorized):
{
  "success": false,
  "error": {
    "code": "INVALID_TOKEN",
    "message": "만료되거나 유효하지 않은 토큰입니다"
  }
}
```

### 2. 견적서 상세 조회

```
GET /api/invoices/{id}?shareToken={token}

Path Parameters:
  - id (string, required): 견적서 ID

Query Parameters:
  - shareToken (string, required): 공개 링크 토큰

Response (200 OK):
{
  "success": true,
  "data": {
    "id": "abc123",
    "invoiceNo": "INV-2026-001",
    "customerName": "홍길동",
    "customerEmail": "hong@example.com",
    "customerPhone": "010-1234-5678",
    "customerAddress": "서울시 강남구",
    "createdDate": "2026-08-16",
    "validUntil": "2026-09-16",
    "status": "active",
    "items": [
      {
        "id": "item1",
        "productName": "서버 구축 서비스",
        "description": "클라우드 환경 구축",
        "quantity": 1,
        "unitPrice": 3000000,
        "amount": 3000000
      },
      {
        "id": "item2",
        "productName": "기술 지원",
        "description": "3개월 유지보수",
        "quantity": 1,
        "unitPrice": 2000000,
        "amount": 2000000
      }
    ],
    "totalAmount": 5000000,
    "taxRate": 10,
    "notes": "선금 50% 요청"
  }
}

Error Response (404 Not Found):
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "견적서를 찾을 수 없습니다"
  }
}
```

### 3. PDF 생성 및 다운로드

```
GET /api/invoices/{id}/pdf?shareToken={token}

Path Parameters:
  - id (string, required): 견적서 ID

Query Parameters:
  - shareToken (string, required): 공개 링크 토큰
  - format (string, optional): "stream" 또는 "base64" (기본값: stream)

Response (200 OK):
- Content-Type: application/pdf
- Content-Disposition: attachment; filename="견적서_INV-2026-001_20260816.pdf"
- Binary PDF Data (stream)

Streaming Example (Node.js):
response.setHeader('Content-Type', 'application/pdf')
response.setHeader('Content-Disposition',
  `attachment; filename="견적서_${invoiceNo}_${date}.pdf"`)
pdfStream.pipe(response)
```

---

## 🎨 UI/UX Design Specification

### 페이지 1: 공개 링크 홈페이지 (`/public/invoices/[shareToken]`)

#### 레이아웃

```
┌─────────────────────────────────────────────────────┐
│ COMPANY LOGO                           Invoice Web  │
├─────────────────────────────────────────────────────┤
│                                                       │
│  📋 견적서 목록                                       │
│                                                       │
│  [검색 필드] [필터 드롭다운] [↻ 새로고침]            │
│                                                       │
│ ┌─────────────────────────────────────────────────┐ │
│ │ 📌 INV-2026-001                   2026-08-16   │ │
│ │ 고객: 홍길동                                     │ │
│ │ 합계: ₩5,000,000 | 상태: 활성 | 만료: 09-16   │ │
│ │ [상세보기]                                       │ │
│ └─────────────────────────────────────────────────┘ │
│                                                       │
│ ┌─────────────────────────────────────────────────┐ │
│ │ 📌 INV-2026-002                   2026-08-15   │ │
│ │ 고객: 김영희                                     │ │
│ │ 합계: ₩8,500,000 | 상태: 활성 | 만료: 09-15   │ │
│ │ [상세보기]                                       │ │
│ └─────────────────────────────────────────────────┘ │
│                                                       │
│ [이전]  1 2 3 4 5  [다음]                           │
│                                                       │
└─────────────────────────────────────────────────────┘
```

#### 컴포넌트

- **Header**: 로고 + 타이틀
- **SearchBar**: 고객명 검색 (실시간)
- **FilterButton**: 상태별 필터 (활성/만료/승인됨)
- **InvoiceCard**: 견적서 카드 (클릭 → 상세 페이지)
- **Pagination**: 페이지네이션 컨트롤

#### 반응형

- **Desktop** (≥1024px): 3열 그리드
- **Tablet** (768~1023px): 2열 그리드
- **Mobile** (<768px): 1열 스택

---

### 페이지 2: 견적서 상세 (`/public/invoices/[shareToken]/[invoiceId]`)

#### 레이아웃 (웹/모바일 동일)

```
┌────────────────────────────────────────────────────┐
│                                                     │
│                  [COMPANY LOGO]                    │
│                                                     │
│                      견 적 서                        │
│                                                     │
│  문서번호: INV-2026-001          발행일: 2026-08-16│
│                                   유효기간: 2026-09-16
│                                                     │
├────────────────────────────────────────────────────┤
│                                                     │
│  ▲ 요청사항                        ► 제공사항       │
│  고객명: 홍길동                    회사명: ACME Inc │
│  연락처: 010-1234-5678             담당자: 박팀장   │
│  이메일: hong@example.com          연락처: 02-1234  │
│  주소: 서울시 강남구               주소: 서울시 종로
│                                                     │
├────────────────────────────────────────────────────┤
│                                                     │
│  항 목 명                   수량   단가       합계   │
│  ────────────────────────────────────────────────  │
│  서버 구축 서비스           1  3,000,000  3,000,000│
│  기술 지원 (3개월)          1  2,000,000  2,000,000│
│                                                     │
│  ────────────────────────────────────────────────  │
│                                      소계: 5,000,000│
│                                      세금 (10%):   │
│                                           500,000  │
│                                      합계: 5,500,000│
│                                                     │
├────────────────────────────────────────────────────┤
│                                                     │
│  특수사항: 선금 50% 요청                            │
│  기타: 별도 논의 예정                               │
│                                                     │
├────────────────────────────────────────────────────┤
│                                                     │
│  [< 목록으로]              [PDF 다운로드 ⬇]        │
│                                                     │
└────────────────────────────────────────────────────┘
```

#### 컴포넌트

- **PrintView**: 인쇄 친화적 레이아웃
- **InvoiceHeader**: 로고 + 타이틀
- **MetaInfo**: 문서번호, 발행일, 유효기간
- **PartyInfo**: 고객/회사 정보 (좌우 배치)
- **InvoiceTable**: 항목 테이블 (반응형)
- **AmountSummary**: 소계/세금/합계
- **Notes**: 특수사항 텍스트
- **ActionButtons**: 뒤로가기 + PDF 다운로드

#### 스타일

- **폰트**: Noto Sans KR (기본 폰트)
- **텍스트 크기**: 14px (기본)
- **색상**: 검정 텍스트 + 회색 보조 (인쇄 최적화)
- **여백**: 40px (인쇄 마진)

---

### 디자인 토큰

```css
/* 색상 */
--color-primary:
  #2563eb /* 비즈니스 블루 */ --color-secondary: #6b7280 /* 중립 회색 */
    --color-success: #10b981 /* 승인 (초록) */ --color-warning: #f59e0b
    /* 만료 (주황) */ --color-error: #ef4444 /* 에러 (빨강) */
    --color-background: #ffffff /* 배경 */ --color-border: #e5e7eb /* 테두리 */
    /* 타이포그래피 */ --font-family-base: 'Noto Sans KR',
  system-ui,
  sans-serif --font-size-sm: 12px --font-size-base: 14px --font-size-lg: 16px
    --font-size-xl: 18px --font-size-2xl: 24px --font-weight-normal: 400
    --font-weight-medium: 500 --font-weight-bold: 700 /* 여백 */
    --spacing-xs: 4px --spacing-sm: 8px --spacing-md: 16px --spacing-lg: 24px
    --spacing-xl: 32px --spacing-2xl: 48px /* 테두리 반경 */ --radius-sm: 4px
    --radius-md: 8px --radius-lg: 12px /* 그림자 */ --shadow-sm: 0 1px 2px 0
    rgba(0, 0, 0, 0.05) --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1)
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
```

---

## ✅ Testing Strategy

### Unit Tests (컴포넌트/유틸리티)

```bash
# 대상
src/lib/invoice/formatter.ts
src/lib/invoice/validators.ts
src/components/invoice/invoice-table.tsx

# 테스트 프레임워크
Jest + React Testing Library

# 커버리지 목표
- Line: 80%
- Branch: 75%
- Function: 80%

# 예시 (formatter.ts)
describe('InvoiceFormatter', () => {
  it('숫자를 원화 형식으로 변환해야 함', () => {
    expect(formatCurrency(5000000)).toBe('₩5,000,000')
  })

  it('날짜를 YYYY-MM-DD 형식으로 변환해야 함', () => {
    const date = new Date('2026-08-16')
    expect(formatDate(date)).toBe('2026-08-16')
  })
})
```

### Integration Tests (API/데이터)

```bash
# 대상
- Notion API 연동
- PDF 생성
- ISR 캐싱

# 테스트 유형
1. Notion 데이터 로드 → 정상 변환
2. 공유 토큰 검증 → 올바른 권한
3. PDF 생성 → 파일 다운로드 가능

# 도구
- Jest with mocks
- Mock Notion API 응답
```

### E2E Tests (사용자 흐름)

```bash
# 도구
Playwright 또는 Cypress

# 테스트 케이스
1. 공개 링크 접속 → 목록 표시
2. 견적서 선택 → 상세 페이지 로드
3. PDF 다운로드 버튼 → 파일 다운로드

# 환경
staging 환경에서 실행
```

### Performance Tests

```bash
# Lighthouse 검사
- FCP (First Contentful Paint): < 1.5s
- LCP (Largest Contentful Paint): < 2.5s
- CLS (Cumulative Layout Shift): < 0.1
- PageSpeed Score: 90+

# 커스텀 성능 지표
- PDF 생성 시간: < 5s
- API 응답 시간: < 1s
- 캐시 히트율: > 80%
```

### Manual Tests (사용자 테스트)

```bash
# 테스트 목록
✓ 공개 링크 접근성
✓ 모바일 반응형 (iOS + Android)
✓ PDF 인쇄 품질
✓ 한글 폰트 렌더링
✓ 브라우저 호환성 (Chrome, Safari, Firefox)
```

---

## 📅 Timeline & Milestones

### Phase 1: 기본 구조 및 Notion 연동 (2주)

**Week 1**:

- [ ] 프로젝트 구조 설정
- [ ] Notion API 클라이언트 구현
- [ ] 환경변수 설정 (.env.local)
- [ ] 기본 타입 정의
- [ ] API 라우트 스켈레톤

**Week 2**:

- [ ] Notion 데이터 로드 함수 완성
- [ ] 캐싱 전략 구현 (ISR)
- [ ] 에러 핸들링
- [ ] 기본 테스트 작성
- [ ] 로컬 환경 동작 확인

**산출물**:

- `/api/invoices` GET 동작
- Notion 데이터 정상 연동

---

### Phase 2: 웹 UI 및 PDF 생성 (1주)

**Week 3**:

- [ ] InvoiceCard 컴포넌트 구현
- [ ] 목록 페이지 UI 구성
- [ ] 상세 페이지 레이아웃
- [ ] 반응형 스타일링
- [ ] 로딩/에러 상태 UI

**Week 4**:

- [ ] PDF 라이브러리 선택 및 설정
- [ ] PDF 템플릿 디자인
- [ ] PDF 생성 API 구현
- [ ] 다운로드 기능 테스트
- [ ] 한글 폰트 최적화

**산출물**:

- `/public/invoices/[shareToken]` 목록 페이지
- `/public/invoices/[shareToken]/[invoiceId]` 상세 페이지
- `/api/invoices/[id]/pdf` PDF 생성 API

---

### Phase 3: 테스트 및 배포 준비 (1주)

**Week 5**:

- [ ] 단위 테스트 작성 (유틸리티)
- [ ] 통합 테스트 작성 (API)
- [ ] E2E 테스트 (Playwright)
- [ ] 성능 테스트 (Lighthouse)
- [ ] 보안 검토

**Week 6**:

- [ ] 버그 수정
- [ ] 성능 최적화
- [ ] 브라우저 호환성 테스트
- [ ] 문서화 완성
- [ ] 배포 체크리스트 확인

**산출물**:

- 테스트 커버리지 80%+
- Lighthouse Score 90+
- 배포 준비 완료

---

### 일정표

| 마일스톤        | 날짜       | 상태 |
| --------------- | ---------- | ---- |
| 프로젝트 킥오프 | 2026-08-20 | -    |
| Phase 1 완료    | 2026-09-03 | -    |
| Phase 2 완료    | 2026-09-17 | -    |
| Phase 3 완료    | 2026-10-01 | -    |
| 프로덕션 배포   | 2026-10-05 | -    |

---

## 📦 Dependencies & Tech Stack

### 설치 필수 패키지

```json
{
  "dependencies": {
    "next": "15.5.3",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "typescript": "5.0.0",
    "@notionhq/client": "^2.2.14",
    "tailwindcss": "4.0.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.2.0",
    "react-hook-form": "^7.51.0",
    "zod": "^3.22.0",
    "@hookform/resolvers": "^3.3.0",
    "@radix-ui/react-slot": "^2.0.2",
    "lucide-react": "^0.294.0",
    "@react-pdf/renderer": "^3.4.0",
    "html2pdf.js": "^0.10.1"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@types/node": "^20.0.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.31",
    "eslint": "^8.54.0",
    "prettier": "^3.1.0",
    "@testing-library/react": "^14.1.0",
    "@testing-library/jest-dom": "^6.1.5",
    "jest": "^29.7.0",
    "jest-environment-jsdom": "^29.7.0"
  }
}
```

### 환경변수

```bash
# .env.local (개발)
NOTION_API_KEY=ntn_xxx...
NOTION_DATABASE_ID=abc123...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NODE_ENV=development

# .env.production (배포)
NOTION_API_KEY=ntn_yyy...
NOTION_DATABASE_ID=def456...
NEXT_PUBLIC_SITE_URL=https://invoice-web.com
NODE_ENV=production
```

### 외부 API

| API                     | 용도               | 인증    | 비용          |
| ----------------------- | ------------------ | ------- | ------------- |
| Notion API              | 견적서 데이터 조회 | API Key | Free (제한적) |
| (선택) Sentry           | 에러 모니터링      | Token   | Free+         |
| (선택) Vercel Analytics | 성능 분석          | 자동    | Included      |

---

## 🚀 Deployment Strategy

### 배포 환경

```
Development: localhost:3000
Staging: invoice-web-staging.vercel.app
Production: invoice-web.com (또는 회사 도메인)
```

### 배포 프로세스

1. **사전 검사**

   ```bash
   npm run check-all    # 모든 검사 실행
   npm run build        # 프로덕션 빌드
   ```

2. **Vercel 배포**

   ```bash
   git push origin main
   # → Vercel 자동 배포
   # → GitHub Actions로 테스트 실행
   # → 배포 완료 (자동 URL 발급)
   ```

3. **배포 후 검증**
   - [ ] Lighthouse Score 확인
   - [ ] API 연동 확인
   - [ ] PDF 생성 테스트
   - [ ] 모바일 반응형 확인

---

## 🔒 Security Considerations

### 데이터 보안

1. **Notion API 키**
   - 환경변수로만 관리 (.env.local)
   - 절대 커밋하지 않기
   - 정기적으로 로테이션

2. **공개 링크 토큰**
   - UUID v4 사용 (예측 불가능)
   - 만료일 설정 필수
   - HTTPS only 전송

3. **민감 정보**
   - 고객 이메일 마스킹 (선택적)
   - 은행 계좌 일부만 표시 (향후)

### API 보안

1. **Rate Limiting**
   - 분당 최대 100 요청 (IP당)
   - PDF 생성: 분당 10 요청

2. **CORS**

   ```typescript
   // Only allow from specific domains
   allowedOrigins: ['invoice-web.com']
   ```

3. **입력 검증**
   - Zod로 모든 입력 검증
   - XSS 방지
   - SQL Injection 방지 (Notion은 API 사용)

---

## 📚 Post-MVP Roadmap

### Phase 4: 고급 기능 (향후)

1. **사용자 계정**
   - 회원가입/로그인
   - 다중 회사 지원
   - 역할 관리 (Admin/User)

2. **편집 기능**
   - Notion 직접 수정 (웹 UI)
   - 초안/발행 상태 관리

3. **알림 시스템**
   - 이메일 알림 (견적서 만료 전)
   - Slack 통합

4. **분석**
   - 열람 통계
   - PDF 다운로드 추적
   - 대시보드

5. **결제 연동**
   - Stripe/Toss 결제
   - 인보이스 발급

---

## ✍️ Sign-off

| 역할            | 이름 | 서명 | 날짜       |
| --------------- | ---- | ---- | ---------- |
| Product Manager | -    | -    | 2026-08-16 |
| Tech Lead       | -    | -    | -          |
| Designer        | -    | -    | -          |
| QA Lead         | -    | -    | -          |

---

## 📞 Contact & Support

- **Product Manager**: [이메일]
- **Tech Lead**: [이메일]
- **Notion 데이터베이스**: [URL]
- **GitHub Repository**: [URL]
- **Slack Channel**: #invoice-web-dev

---

**문서 버전**: 1.0.0  
**마지막 수정**: 2026-08-16  
**다음 검토**: 2026-09-01
