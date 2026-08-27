import { successResponse } from '@/lib/api/response'
import { isNotionEnvConfigured } from '@/lib/env'

export async function GET() {
  return successResponse({
    status: 'ok',
    notionConfigured: isNotionEnvConfigured(),
    timestamp: new Date().toISOString(),
  })
}
