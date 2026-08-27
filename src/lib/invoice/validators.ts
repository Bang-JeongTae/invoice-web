import { fetchShareToken } from '../notion/queries'
import type { TokenValidation } from '../types/share'

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function validateUuidFormat(id: string): boolean {
  return UUID_REGEX.test(id)
}

export function generateUUID(): string {
  return crypto.randomUUID()
}

export async function validateShareToken(
  token: string
): Promise<TokenValidation> {
  // 형식 검사 (빠른 실패, Notion 호출 없음)
  if (!validateUuidFormat(token)) {
    return {
      valid: false,
      reason: 'not_found',
    }
  }

  try {
    const shareTokenData = await fetchShareToken(token)

    if (!shareTokenData) {
      return {
        valid: false,
        reason: 'not_found',
      }
    }

    // 만료 여부 확인
    if (shareTokenData.expiresAt < new Date()) {
      return {
        valid: false,
        shareToken: shareTokenData,
        reason: 'expired',
      }
    }

    return {
      valid: true,
      shareToken: shareTokenData,
    }
  } catch {
    // Notion API 오류는 호출자가 처리하도록 throw
    throw new Error('공유 링크 검증 중 오류가 발생했습니다.')
  }
}
