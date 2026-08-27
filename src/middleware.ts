import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// 미들웨어는 응답 이전에 실행되므로 최종 상태코드를 알 수 없다.
// 요청 진입만 로깅하고, 결과/상태는 src/lib/api/response.ts에서 보완한다.

export function middleware(request: NextRequest) {
  console.log(`[API] ${request.method} ${request.nextUrl.pathname}`)
  return NextResponse.next()
}

// /api/:path* 라우트에만 미들웨어 적용
export const config = {
  matcher: ['/api/:path*'],
}
