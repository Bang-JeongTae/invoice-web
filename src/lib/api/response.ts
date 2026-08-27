import { NextResponse } from 'next/server'
import type { APIResponse } from '../types/api'
import { API_VERSION } from '../constants'

export function successResponse<T>(
  data: T,
  init?: { status?: number }
): NextResponse<APIResponse<T>> {
  const status = init?.status || 200

  const response: APIResponse<T> = {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      version: API_VERSION,
    },
  }

  console.log(`[API] ${status} OK`)

  return NextResponse.json(response, { status })
}

export function errorResponse(
  code: string,
  message: string,
  status: number
): NextResponse<APIResponse<never>> {
  const response: APIResponse<never> = {
    success: false,
    error: {
      code,
      message,
    },
    meta: {
      timestamp: new Date().toISOString(),
      version: API_VERSION,
    },
  }

  console.log(`[API] ${status} ${code}`)

  return NextResponse.json(response, { status })
}
