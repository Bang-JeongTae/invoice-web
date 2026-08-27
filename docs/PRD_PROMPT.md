# 견적서 웹뷰 MVP 메타 프롬프트

> 이 문서는 **Notion 기반 견적서 웹뷰 시스템의 PRD를 작성할 때 사용하는 메타 프롬프트**입니다.
> Claude에게 이 프롬프트를 입력하여 완성된 PRD를 생성하세요.

---

## 🎯 메타 프롬프트 본문

```
당신은 경험 많은 프로덕트 매니저이자 기술 리더입니다.
다음 요구사항을 바탕으로 Next.js 15.5.3 기반 견적서 웹뷰 MVP의 PRD를 작성해주세요.

## 📋 프로젝트 개요

**프로젝트명**: Invoice Web (견적서 웹뷰 시스템)

**목표**: Notion에 입력된 견적서 내용을 클라이언트가 웹 페이지로 확인하고 PDF로 다운로드할 수 있는 MVP 구축

**기술 스택**:
- Frontend: Next.js 15.5.3 (App Router + Turbopack)
- Runtime: React 19.1.0 + TypeScript 5
- Styling: TailwindCSS v4 + shadcn/ui (new-york style)
- Forms: React Hook Form + Zod + Server Actions
- UI Components: Radix UI + Lucide Icons
- PDF Generation: 적절한 라이브러리 선택
- Notion Integration: Notion API 또는 Zapier/Make 고려

**MVP 범위**:
- ✅ Notion 데이터베이스 연동 (읽기)
- ✅ 견적서 조회 페이지
- ✅ PDF 다운로드 기능
- ❌ Notion 직접 편집 (향후)
- ❌ 복잡한 권한 관리 (향후)

**마일스톤**:
- Phase 1 (2주): 기본 구조 및 Notion 연동
- Phase 2 (1주): 웹 UI 및 PDF 생성
- Phase 3 (1주): 테스트 및 배포 준비

---

## 🎬 사용 시나리오 (User Story)

### 1. 견적서 등록 (Notion에서 - 매뉴얼)
- **담당자**: 영업팀
- **액션**: Notion에 견적서 작성 (고객명, 항목, 금액, 유효기간 등)
- **결과**: 자동으로 웹에 반영됨

### 2. 클라이언트가 견적서 확인
- **사용자**: 고객
- **액션**: 공유받은 링크로 접속 → 견적서 내용 확인
- **결과**: 최신 견적서 정보를 웹에서 조회

### 3. PDF 다운로드
- **사용자**: 고객
- **액션**: "PDF 다운로드" 버튼 클릭
- **결과**: 포맷팅된 PDF 파일이 다운로드됨

---

## 📊 주요 기능 요구사항

### 1. Notion 데이터 연동
- **데이터소스**: Notion Database (공개 또는 인증)
- **동기화**: 실시간 또는 시간 기반 캐싱
- **데이터 필드**:
  - 견적서ID (고유값)
  - 고객명
  - 작성일
  - 유효기간
  - 항목 목록 (상품명, 수량, 단가, 합계)
  - 총액
  - 비고/특조사항
  - 상태 (활성/만료/승인됨)

### 2. 웹 페이지
- **페이지 구조**:
  1. 견적서 목록 페이지 (`/invoices`)
     - 검색/필터 기능
     - 상태별 분류
  2. 견적서 상세 페이지 (`/invoices/[id]`)
     - 견적서 전체 내용 표시
     - 고객 정보
     - 항목 테이블
     - 금액 요약
     - PDF 다운로드 버튼
  3. 공개 링크 페이지 (`/public/invoices/[shareToken]`)
     - 인증 없이 조회 가능
     - 다운로드 기능 있음

### 3. PDF 생성 및 다운로드
- **형식**: A4 사이즈, 한글 지원
- **포함 내용**:
  - 회사 로고/정보
  - 견적서 타이틀
  - 고객 정보
  - 항목 테이블 (수량, 단가, 합계)
  - 합계금액
  - 유효기간
  - 은행 계좌 정보 (향후)
- **사용 라이브러리**:
  - `pdfkit` 또는 `jspdf` 또는 `react-pdf`
  - HTML to PDF: `html2pdf` 또는 `puppeteer`

### 4. 데이터 관리 (MVP 단계)
- **캐싱**: ISR(Incremental Static Regeneration) 또는 서버 캐싱
- **보안**:
  - 공개 링크는 토큰 기반 인증 (추가 검토 필요)
  - 민감한 정보 마스킹 옵션 (향후)

---

## 🏗️ 기술 구현 방향

### Frontend
```

src/app/
├── invoices/ # 견적서 목록/상세
│ ├── page.tsx # 목록
│ ├── [id]/page.tsx # 상세
│ └── [id]/layout.tsx
├── public/invoices/ # 공개 페이지 (인증 불필요)
│ └── [shareToken]/page.tsx
└── api/
└── invoices/ # API 라우트
├── route.ts # 리스트
└── [id]/ # 상세 조회

```

### Backend
- **Notion API 호출**: Server Actions 또는 API Route
- **PDF 생성**: 서버 사이드 구현 (Client-side 선택 가능)
- **환경변수**: `NOTION_API_KEY`, `NOTION_DATABASE_ID`

### Database
- **Primary**: Notion (외부 CMS)
- **Cache**: Redis 또는 메모리 캐싱 (선택)
- **상태**: Notion의 `Status` 필드 활용

---

## 🎨 UI/UX 요구사항

### 디자인 원칙
- **Clean & Professional**: 비즈니스 문서 분위기
- **Responsive**: 모바일/태블릿/데스크톱 모두 지원
- **Accessible**: WCAG 2.1 AA 준수

### 주요 컴포넌트
- Header: 로고, 네비게이션
- InvoiceCard: 견적서 카드 (목록)
- InvoiceDetail: 견적서 상세 정보
- ItemTable: 항목 테이블
- PDFDownloadButton: PDF 다운로드 버튼
- LoadingState: 로딩 UI
- EmptyState: 결과 없음 UI

### 컬러/스타일
- Primary: 비즈니스 블루 또는 프로젝트 브랜드 컬러
- Neutral: 회색/화이트
- Accent: 강조색 (CTA 버튼)

---

## ✅ 테스트 시나리오

### 기능 테스트
- [ ] Notion 데이터 정상 연동
- [ ] 견적서 목록 페이지 렌더링
- [ ] 견적서 상세 페이지 렌더링
- [ ] PDF 다운로드 정상 작동
- [ ] 공개 링크 접근 가능
- [ ] 응답 시간 < 3초

### 사용자 테스트
- [ ] 고객이 쉽게 견적서 찾을 수 있는가?
- [ ] 정보가 명확하고 이해하기 쉬운가?
- [ ] PDF 형식이 인쇄 가능한가?

### 성능 테스트
- [ ] Lighthouse Score: 90 이상
- [ ] 첫 페이지 로드: < 2초
- [ ] PDF 생성: < 5초

---

## 📊 성공 지표 (OKR)

**Objective**: Notion 기반 견적서를 안전하고 효율적으로 공유

**Key Results**:
1. 클라이언트 접근성: 90% 이상이 별도 설치 없이 접근 가능
2. 변환율: 견적서 열람 → 다운로드 70% 이상
3. 로드 시간: 평균 1.5초 이하
4. 고객 만족도: 5점 중 4점 이상

---

## 🚀 향후 확장 (Post-MVP)

- [ ] 복수 회사/계정 지원
- [ ] Notion 직접 편집 기능
- [ ] 작성자 권한 관리
- [ ] 알림 기능 (수정, 만료 예정)
- [ ] 버전 관리 (이전 버전 조회)
- [ ] 서명/승인 플로우
- [ ] 다국어 지원
- [ ] 분석 대시보드

---

## 📝 결과물 체크리스트

이 메타 프롬프트를 기반으로 작성된 PRD는 다음을 포함해야 합니다:

1. **Executive Summary**: 프로젝트 개요 (1페이지)
2. **User Stories**: 주요 사용 시나리오 (상세한 AC 포함)
3. **Feature List**: MVP 기능 상세 정의
4. **Technical Architecture**: 기술 구조 다이어그램
5. **Data Schema**: Notion 데이터 구조
6. **API Specification**: (있으면) API 엔드포인트
7. **UI Mockup Description**: 주요 페이지 설명
8. **Testing Strategy**: 테스트 계획
9. **Timeline**: 마일스톤별 일정
10. **Dependencies**: 외부 의존성 (라이브러리, API 등)

---

## 💡 추가 고려사항

### 보안
- Notion API 키 보호 (.env.local)
- 공개 링크 토큰 만료 옵션
- CORS 설정
- Rate limiting

### 성능
- ISR/SSR 캐시 전략
- 이미지 최적화
- 번들 사이즈 최소화

### 유지보수성
- TypeScript 엄격 모드
- 에러 로깅
- 모니터링 (향후: Sentry)

---

## 🎬 프롬프트 사용 방법

1. 이 전체 내용을 Claude에 복사-붙여넣기
2. "이를 기반으로 상세한 PRD를 작성해주세요"라고 요청
3. 생성된 PRD를 docs/PRD.md에 저장
4. 팀과 함께 검토 및 수정
```

---

## 📖 사용 예시

### Step 1: 메타 프롬프트 실행

```bash
# Claude Code 또는 claude.ai에서:
# "🎯 메타 프롬프트 본문" 섹션의 전체 내용을 Claude에 입력
```

### Step 2: 생성된 PRD 검토

- 팀 내 검토
- 필요시 수정 요청
- docs/PRD.md로 저장

### Step 3: 개발 시작

```bash
npm run dev
# 생성된 PRD를 참고하여 구현
```

---

## 🔗 참고 문서

- [프로젝트 구조 가이드](./guides/project-structure.md)
- [컴포넌트 패턴](./guides/component-patterns.md)
- [Next.js 15.5.3 전문 가이드](./guides/nextjs-15.md)
- [폼 처리 완전 가이드](./guides/forms-react-hook-form.md)

---

**작성일**: 2026-08-16  
**버전**: 1.0  
**상태**: 초안
