import { NextRequest } from 'next/server'
import { errorResponse } from '@/lib/api/response'
import {
  validateShareToken,
  validateUuidFormat,
} from '@/lib/invoice/validators'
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

    // Phase 3에서 구현 예정
    return errorResponse(
      API_ERROR_CODES.NOT_IMPLEMENTED,
      'PDF 생성 기능은 추후 공개될 예정입니다.',
      501
    )
  } catch {
    return errorResponse(
      API_ERROR_CODES.INTERNAL_ERROR,
      '알 수 없는 오류가 발생했습니다.',
      500
    )
  }
}

// 캐싱 없음 — 항상 최신 PDF 생성
export const dynamic = 'force-dynamic'
