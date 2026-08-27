import { NextRequest } from 'next/server'
import { successResponse, errorResponse } from '@/lib/api/response'
import {
  validateShareToken,
  validateUuidFormat,
} from '@/lib/invoice/validators'
import { fetchInvoiceDetail } from '@/lib/notion/queries'
import { NotionQueryError } from '@/lib/notion/client'
import { API_ERROR_CODES } from '@/lib/constants'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // ID 형식 검증
    if (!validateUuidFormat(id)) {
      return errorResponse(
        API_ERROR_CODES.VALIDATION_ERROR,
        '유효하지 않은 견적서 ID입니다.',
        400
      )
    }

    // shareToken 추출
    const shareToken = request.nextUrl.searchParams.get('shareToken')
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

    // 토큰이 이 견적서에 대한 접근 권한이 있는지 확인
    const shareTokenData = tokenValidation.shareToken
    if (!shareTokenData || shareTokenData.invoiceId !== id) {
      return errorResponse(
        API_ERROR_CODES.FORBIDDEN,
        '이 견적서에 접근할 권한이 없습니다.',
        403
      )
    }

    // 견적서 상세 조회
    const invoice = await fetchInvoiceDetail(id)

    return successResponse(invoice)
  } catch (error) {
    if (error instanceof NotionQueryError) {
      if (error.code === API_ERROR_CODES.NOT_FOUND) {
        return errorResponse(
          API_ERROR_CODES.NOT_FOUND,
          '견적서를 찾을 수 없습니다.',
          404
        )
      }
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
