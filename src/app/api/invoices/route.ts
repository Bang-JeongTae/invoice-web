import { NextRequest } from 'next/server'
import { successResponse, errorResponse } from '@/lib/api/response'
import { validateShareToken } from '@/lib/invoice/validators'
import { fetchInvoices } from '@/lib/notion/queries'
import { NotionQueryError } from '@/lib/notion/client'
import {
  API_ERROR_CODES,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  INVOICE_STATUSES,
} from '@/lib/constants'
import type { InvoiceStatus } from '@/lib/types/invoice'

export async function GET(request: NextRequest) {
  try {
    // 쿼리 파라미터 추출
    const searchParams = request.nextUrl.searchParams
    const shareToken = searchParams.get('shareToken')
    const pageParam = searchParams.get('page')
    const limitParam = searchParams.get('limit')
    const statusParam = searchParams.get('status')

    // shareToken 검증
    if (!shareToken) {
      return errorResponse(
        API_ERROR_CODES.INVALID_TOKEN,
        '공유 토큰이 필요합니다.',
        401
      )
    }

    // shareToken 유효성 확인
    const tokenValidation = await validateShareToken(shareToken)
    if (!tokenValidation.valid) {
      const message =
        tokenValidation.reason === 'expired'
          ? '유효기간이 만료된 링크입니다.'
          : '유효하지 않은 공유 링크입니다.'
      return errorResponse(API_ERROR_CODES.INVALID_TOKEN, message, 401)
    }

    // 페이지, 리미트 파싱
    let page = DEFAULT_PAGE
    let limit = DEFAULT_LIMIT

    if (pageParam) {
      const parsed = parseInt(pageParam, 10)
      if (isNaN(parsed) || parsed < 1) {
        return errorResponse(
          API_ERROR_CODES.VALIDATION_ERROR,
          '페이지는 1 이상이어야 합니다.',
          400
        )
      }
      page = parsed
    }

    if (limitParam) {
      const parsed = parseInt(limitParam, 10)
      if (isNaN(parsed) || parsed < 1 || parsed > MAX_LIMIT) {
        return errorResponse(
          API_ERROR_CODES.VALIDATION_ERROR,
          `리미트는 1~${MAX_LIMIT} 범위여야 합니다.`,
          400
        )
      }
      limit = parsed
    }

    // status 검증
    let status: InvoiceStatus | undefined
    if (statusParam) {
      if (!INVOICE_STATUSES.includes(statusParam as InvoiceStatus)) {
        return errorResponse(
          API_ERROR_CODES.VALIDATION_ERROR,
          `상태는 ${INVOICE_STATUSES.join(', ')} 중 하나여야 합니다.`,
          400
        )
      }
      status = statusParam as InvoiceStatus
    }

    // Notion 데이터 조회
    const result = await fetchInvoices({
      shareToken,
      page,
      limit,
      status,
    })

    return successResponse(result)
  } catch (error) {
    if (error instanceof NotionQueryError) {
      return errorResponse(error.code, error.message, error.status)
    }

    if (error instanceof Error) {
      return errorResponse(API_ERROR_CODES.INTERNAL_ERROR, error.message, 500)
    }

    return errorResponse(
      API_ERROR_CODES.INTERNAL_ERROR,
      '알 수 없는 오류가 발생했습니다.',
      500
    )
  }
}

// 캐싱: searchParams를 읽는 Route Handler는 요청마다 동적 렌더링되므로 ISR revalidate가 작동하지 않음.
// src/lib/cache/strategy.md 참고. 향후 unstable_cache로 개선 필요.
