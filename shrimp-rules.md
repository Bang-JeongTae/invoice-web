# 프로젝트 개발 규칙 (Shrimp Rules)

**본 문서는 AI 에이전트를 위한 프로젝트 개발 규칙입니다. 개발자 가이드가 아닙니다.**

## 프로젝트 개요

- **프로젝트명**: claude-nextjs-starters (인보이스 웹 애플리케이션)
- **기술 스택**: Next.js 15.5.3 + React 19 + TypeScript + TailwindCSS v4 + shadcn/ui
- **주요 라이브러리**: React Hook Form, Zod, Radix UI, Lucide Icons
- **개발 도구**: ESLint, Prettier, Husky, lint-staged, Turbopack

## 프로젝트 아키텍처 및 디렉토리 구조

### 주요 디렉토리 구조

```
.
├── src/
│   ├── app/                    # Next.js App Router 페이지 (기본: Server Component)
│   │   ├── page.tsx           # 홈페이지
│   │   ├── login/
│   │   │   └── page.tsx       # 로그인 페이지
│   │   └── signup/
│   │       └── page.tsx       # 가입 페이지
│   ├── components/            # React 컴포넌트
│   │   ├── ui/               # shadcn/ui 기본 컴포넌트
│   │   ├── layout/           # 레이아웃 컴포넌트 (Header, Footer, Container)
│   │   ├── navigation/       # 네비게이션 컴포넌트
│   │   ├── sections/         # 페이지 섹션 (Hero, Features, CTA)
│   │   ├── providers/        # 컨텍스트 프로바이더 (Theme)
│   │   ├── login-form.tsx    # 로그인 폼
│   │   ├── signup-form.tsx   # 가입 폼
│   │   └── theme-toggle.tsx  # 테마 토글
│   └── lib/                   # 유틸리티 함수
│       ├── utils.ts          # 공통 유틸리티
│       └── env.ts            # 환경변수 설정
├── docs/
│   ├── guides/               # 개발 가이드
│   │   ├── project-structure.md
│   │   ├── component-patterns.md
│   │   ├── forms-react-hook-form.md
│   │   ├── styling-guide.md
│   │   └── nextjs-15.md
│   ├── ROADMAP.md            # 개발 로드맵
│   └── PRD.md                # 프로젝트 요구사항
├── .claude/                   # Claude Code 설정
│   ├── agents/               # AI 에이전트 정의
│   ├── commands/             # 커스텀 커맨드
│   └── settings.local.json
├── package.json              # 의존성 및 스크립트
├── tsconfig.json             # TypeScript 설정
├── next.config.ts            # Next.js 설정
├── components.json           # shadcn 설정
└── CLAUDE.md                 # 개발 가이드 (개발자용)
```

### 디렉토리별 역할

- **src/app/**: Next.js App Router 페이지. 모든 페이지는 Server Component가 기본. 'use client'가 필요한 경우에만 명시.
- **src/components/ui/**: shadcn/ui에서 제공하는 기본 UI 컴포넌트. `npx shadcn@latest add` 명령으로 추가.
- **src/components/**: 프로젝트 특화 컴포넌트 (폼, 레이아웃, 네비게이션, 섹션).
- **src/lib/**: 유틸리티 함수, 헬퍼함수, 상수, 타입 정의.
- **docs/guides/**: 기술 결정사항 및 best practices 문서화.
- **.claude/**: Claude Code 에이전트 및 커맨드 정의.

## 코드 표준

### 명명 규칙

| 대상                    | 규칙             | 예시                                           |
| ----------------------- | ---------------- | ---------------------------------------------- |
| 파일명 (컴포넌트)       | kebab-case       | `login-form.tsx`, `main-nav.tsx`               |
| 파일명 (.ts/.js)        | kebab-case       | `env.ts`, `utils.ts`                           |
| 폴더명                  | kebab-case       | `src/components/ui/`, `src/components/layout/` |
| 컴포넌트명 (PascalCase) | PascalCase       | `LoginForm`, `MainNav`                         |
| 변수/함수명             | camelCase        | `getUserData()`, `isLoggedIn`                  |
| 상수명                  | UPPER_SNAKE_CASE | `MAX_RETRIES`, `API_BASE_URL`                  |
| 타입/인터페이스명       | PascalCase       | `UserProps`, `FormState`                       |

**금지 사항**

- 파일/폴더명에 대문자 사용 금지
- 변수명에 undercore 사용 금지 (상수 제외)
- 약자 사용 시 일관성 유지 (예: `id` vs `userId`)

### 파일 확장자

- `.tsx`: React 컴포넌트 (JSX 포함)
- `.ts`: JavaScript/TypeScript (JSX 없음, 유틸리티/타입)
- `.json`: 설정파일

### 들여쓰기

- **2칸** (스페이스) 사용. Prettier 설정에 의해 자동 적용됨.

### TypeScript 규칙

- **strict 모드** 활성화됨 (tsconfig.json)
- 모든 함수/변수에 **타입 명시** 필수
- **any 타입 사용 금지**
- 절대경로 `@/*` 사용 필수 (상대경로 `../` 금지)

```typescript
// ✅ 올바른 예
import { Button } from '@/components/ui/button'
const getUserData = (id: string): Promise<User> => {}

// ❌ 잘못된 예
import { Button } from '../../../components/ui/button'
const getUserData = (id: any) => {}
```

## 기능 구현 표준

### 페이지 추가

**규칙**

1. `src/app/` 하위에 새 디렉토리 생성 (kebab-case)
2. `page.tsx` 파일 작성 (기본 Server Component)
3. 'use client'는 필요한 경우에만 추가
4. 새 페이지 추가 시 `docs/ROADMAP.md` 업데이트

**예시**

```
src/app/
├── invoices/
│   ├── page.tsx        # 인보이스 목록 (Server Component)
│   └── [id]/
│       └── page.tsx    # 인보이스 상세 (Server Component)
```

### 컴포넌트 추가

**규칙**

1. shadcn/ui 컴포넌트 우선 사용
2. 새 shadcn 컴포넌트 필요 시: `npx shadcn@latest add [component-name]`
3. 프로젝트 특화 컴포넌트는 `src/components/` 하위 적절한 폴더에 배치
4. 모든 컴포넌트는 TypeScript + 타입 정의 필수

**예시**

```typescript
// ✅ shadcn/ui 컴포넌트 사용
import { Button } from '@/components/ui/button'

// ✅ 프로젝트 컴포넌트
import { LoginForm } from '@/components/login-form'

// ❌ 커스텀 스타일 라이브러리 추가 금지
// import styled from 'styled-components'; // 금지
```

### 폼 처리

**필수 규칙**

1. **React Hook Form + Zod** 조합으로 모든 폼 구현
2. 폼 제출은 **Server Actions** 사용
3. `'use server'` 지시문을 파일 상단에 명시

**예시**

```typescript
// src/app/login/page.tsx
'use client';

import { LoginForm } from '@/components/login-form';

export default function LoginPage() {
  return <LoginForm />;
}

// src/components/login-form.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/lib/schemas';

export function LoginForm() {
  const form = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data) => {
    const result = await loginAction(data);
  };

  return <form onSubmit={form.handleSubmit(onSubmit)}>{/* ... */}</form>;
}

// src/lib/actions.ts
'use server';

export async function loginAction(data: LoginInput) {
  // 서버에서 실행되는 로직
  return { success: true };
}
```

### 스타일링

**필수 규칙**

1. **TailwindCSS v4** 클래스 우선 사용
2. **CSS 파일 생성 금지** (Tailwind utilities 사용)
3. **CSS-in-JS 라이브러리 금지** (styled-components, emotion 등)
4. shadcn/ui 컴포넌트는 이미 스타일링되어 있음
5. 복잡한 스타일은 `cn()` 유틸리티로 조건부 클래스 결합

**예시**

```typescript
// ✅ 올바른 예
import { cn } from '@/lib/utils';

export function Button({ variant, className }: ButtonProps) {
  return (
    <button
      className={cn(
        'px-4 py-2 rounded-md font-medium',
        variant === 'primary' && 'bg-blue-600 text-white',
        variant === 'outline' && 'border border-gray-300',
        className
      )}
    >
      {/* ... */}
    </button>
  );
}

// ❌ 금지된 패턴
import styled from 'styled-components';
const StyledButton = styled.button`
  padding: 8px 16px;
`;
```

## 프레임워크/라이브러리 사용 표준

### Next.js 15.5.3

- **App Router** 사용 (pages 디렉토리 사용 금지)
- **Server Components** 기본값 ('use client' 필요시만 추가)
- **Turbopack** 개발 서버 사용 (`npm run dev`)
- **Server Actions** 폼 제출/데이터 변경에 사용

### React 19

- **최신 Hooks API** 사용 (useFormStatus, useFormState 등 가능)
- **JSX 자동 변환** (import React 불필요)
- **use client/use server** 지시문 명시적 사용

### TypeScript 5

- **strict 모드** 강제
- **타입 명시** 필수

### shadcn/ui (new-york style)

- 모든 기본 UI 컴포넌트는 `src/components/ui/`에 저장
- 커스터마이징 필요 시 해당 컴포넌트 내용 수정
- **새 컴포넌트 추가**: `npx shadcn@latest add [name]`

### React Hook Form + Zod

- 모든 폼에 필수
- Zod schema로 유효성 검사 정의
- `@hookform/resolvers` 사용하여 React Hook Form과 연결

### Radix UI + Lucide Icons

- Radix UI: shadcn/ui 기본 라이브러리 (직접 사용 불필요)
- Lucide Icons: 아이콘 사용 시 필수 라이브러리

**금지 라이브러리**

- styled-components, emotion (CSS-in-JS)
- Material-UI, Ant Design (shadcn/ui로 충분)
- 대체 form 라이브러리 (React Hook Form 사용)
- 대체 validation 라이브러리 (Zod 사용)

## 개발 워크플로우

### 코드 품질 검사

**모든 커밋 전 필수 실행**

```bash
npm run check-all
```

이 명령은 다음을 실행합니다:

1. `npm run typecheck`: TypeScript 타입 검사
2. `npm run lint`: ESLint 규칙 검사
3. `npm run format:check`: Prettier 포맷팅 검사

**실패 시 자동 수정**

```bash
npm run typecheck          # 수정 불가 - 코드 수정 필요
npm run lint:fix          # 자동 수정
npm run format            # 자동 포맷팅
```

### Git 워크플로우

1. **코드 수정**
2. **검사 통과**: `npm run check-all`
3. **스테이징**: `git add [files]`
4. **커밋**: Husky + lint-staged가 자동으로 파일 검사
5. **푸시**: 로컬에서 완전히 검증된 코드만 푸시

### 프로덕션 빌드

```bash
npm run build    # 빌드 생성
npm start        # 프로덕션 서버 실행
```

**빌드 전 필수**

- `npm run check-all` 통과
- 모든 페이지 테스트

## 주요 파일 상호작용

### package.json 수정 시

- **규칙**: 의존성 추가/제거/업데이트 후 `npm install` 실행
- **금지**: 미사용 의존성 추가
- **영향**: scripts 변경 시 개발 팀에 공지

### tsconfig.json 수정 시

- **규칙**: 경로 별칭(`paths`) 변경 금지 (@/\* 고정)
- **compiler 옵션**: strict 모드는 항상 true 유지
- **영향**: 타입스크립트 설정 변경 시 모든 파일 재검사

### components.json 수정 시

- **규칙**: shadcn/ui 설정 변경 금지 (new-york style 유지)
- **alias**: @/ 고정
- **영향**: 새 shadcn 컴포넌트 추가 시 이 설정 사용

### ROADMAP.md 업데이트

- **규칙**: 새 페이지/기능 추가 시 반드시 업데이트
- **형식**: 기존 ROADMAP 형식 유지
- **영향**: 프로젝트 진행상황 추적

### 새 가이드문서 작성

- **위치**: `docs/guides/` 디렉토리
- **언어**: 한국어 (CLAUDE.md 기준)
- **형식**: Markdown
- **예시**: component-patterns.md, forms-react-hook-form.md 참조

## AI 의사결정 기준

### 모호한 상황 처리

**상황**: 구현 방식이 여러 개인 경우

1. **shadcn/ui 기존 컴포넌트 활용 가능한가?**
   - YES → shadcn 컴포넌트 사용
   - NO → 계속

2. **React Hook Form + Zod로 처리 가능한가?**
   - YES (폼) → 이 조합 사용
   - NO → 계속

3. **TailwindCSS로 스타일링 가능한가?**
   - YES → Tailwind utilities 사용
   - NO → 프로젝트 리드에 상담

4. **Server Actions로 구현 가능한가?**
   - YES (서버 로직) → Server Actions 사용
   - NO → API Route 또는 클라이언트 로직

### 신기술/라이브러리 추가 판단

**추가 전 체크리스트**

- [ ] 기존 도구로는 정말 불가능한가?
- [ ] 프로젝트의 기술 스택과 일치하는가?
- [ ] 유지보수 가능한가? (활발히 관리되는가?)
- [ ] 번들 크기 증가가 합리적인가?
- [ ] 팀에 동의를 구했는가?

**결론**

- 위 모두 YES → 추가 가능
- 하나라도 NO → 기존 도구로 대체 방법 찾기

## 금지 사항

### 절대 금지 (Prohibited)

- ❌ any 타입 사용
- ❌ 상대경로 import (`../` → `@/` 사용)
- ❌ CSS-in-JS 라이브러리 (styled-components, emotion 등)
- ❌ 커스텀 CSS 파일 생성 (Tailwind 사용)
- ❌ 파일/폴더명에 대문자 사용
- ❌ 검사 단계 스킵 (lint/typecheck/format)
- ❌ 미사용 의존성 추가
- ❌ console.log 남기기 (개발 중만 허용, 커밋 전 제거)
- ❌ 하드코딩된 시크릿키 (환경변수 사용)

### 신중히 다루기

- ⚠️ .mcp.json 수정 (현재: 수정됨 상태)
- ⚠️ next.config.ts 수정
- ⚠️ tsconfig.json 수정 (경로 별칭, strict 모드)
- ⚠️ package.json 수정 (스크립트, 의존성)
- ⚠️ Server Actions 사용 ('use server' 지시문 필수)

## 현재 프로젝트 상태

### Git Status (2026-08-27 기준)

```
Modified: .mcp.json
Untracked: .claude/agents/notion-database-expert.md
Untracked: agents/
Untracked: docs/PRD.md, docs/PRD_PROMPT.md, docs/ROADMAP.md
```

**주의**: .mcp.json은 수정됨 상태 → 변경 시 주의

### 기존 페이지

- 홈페이지 (/)
- 로그인 페이지 (/login)
- 가입 페이지 (/signup)

### 구현된 컴포넌트

- UI: Button, Card, Form, Input, Label, Dialog, Dropdown-Menu 등 (shadcn/ui)
- 폼: LoginForm, SignupForm (React Hook Form + Zod)
- 레이아웃: Header, Footer, Container, MainNav, MobileNav
- 섹션: Hero, Features, CTA

## 학습 자료

개발 시 참고할 가이드:

- `docs/guides/project-structure.md`: 구조 상세 설명
- `docs/guides/component-patterns.md`: 컴포넌트 패턴
- `docs/guides/forms-react-hook-form.md`: 폼 처리 상세 가이드
- `docs/guides/styling-guide.md`: 스타일링 상세 가이드
- `docs/guides/nextjs-15.md`: Next.js 15 전문 가이드
- `CLAUDE.md`: 프로젝트 개발 지침

## 요약

**필수 실행 명령**

```bash
npm run check-all    # 모든 검사 (커밋 전 필수)
npm run dev         # 개발 서버 (Turbopack)
npm run build       # 프로덕션 빌드
```

**개발 원칙**

1. **shadcn/ui + TailwindCSS + React Hook Form + Zod** 조합
2. **Server Components** 기본, 필요시만 'use client'
3. **Server Actions** 폼/데이터 변경
4. **TypeScript strict 모드** 필수
5. **모든 검사 통과** 후 커밋
6. **한국어** 주석/커밋/문서

**금지 사항**

- any 타입, 상대경로, CSS-in-JS, 커스텀 CSS, 검사 스킵
