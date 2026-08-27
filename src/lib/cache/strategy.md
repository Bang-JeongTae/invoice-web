# 캐싱 전략

## 목표 Revalidate 설정

- **견적서 목록** (`GET /api/invoices`): `3600초` (1시간)
- **견적서 상세** (`GET /api/invoices/{id}`): `1800초` (30분)
- **PDF** (`GET /api/invoices/{id}/pdf`): `캐시 없음` (`force-dynamic`)

## 현재 상태 (Phase 1)

각 Route Handler에서 `export const revalidate = CACHE_REVALIDATE.*`로 설정하고 있지만, 다음과 같은 한계가 있다:

### 알려진 한계

Next.js 15 App Router에서 `searchParams`를 읽는 Route Handler는 요청마다 동적으로 렌더링된다. 따라서 현재 `revalidate` export는 **실질적인 캐싱 효과가 없다**.

실제 캐싱을 구현하려면 다음 방식으로 재설계가 필요하다 (추후 단계):

1. **`unstable_cache` 래핑**: `src/lib/notion/queries.ts`의 `fetchInvoices`, `fetchInvoiceDetail` 함수를 `unstable_cache`로 감싸서 쿼리 단위 캐싱.
2. **태그 기반 무효화**: 각 캐시에 태그를 붙여서 `revalidateTag()` 호출 시 선택적으로 무효화.
3. **ISR 조건**: 동적 라우트가 아닌 고정 라우트(예: 관리자 페이지)에서만 ISR이 효과적.

## Notion Rate Limiting

- Notion API 한도: **초당 3 요청** (분당 180 요청)
- SDK 내장 재시도: HTTP 429/500/503 자동 재시도, `retry-after` 헤더 준수
- 애플리케이션 레벨 대응: 아직 구현 안 함 (향후 요청 병합/큐잉 검토)

## Redis 캐싱

ROADMAP에서 명시한 "향후 고도화" 항목이므로 Phase 1에는 포함되지 않음.
