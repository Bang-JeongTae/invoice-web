import {
  Client,
  APIErrorCode,
  ClientErrorCode,
  isNotionClientError,
} from '@notionhq/client'
import { getNotionEnv, isNotionEnvConfigured } from '../env'
import type { DatabaseKey } from './types'

export class NotionQueryError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message)
    this.name = 'NotionQueryError'
  }
}

let notionClient: Client | undefined

export function getNotionClient(): Client {
  if (notionClient) {
    return notionClient
  }

  const env = getNotionEnv()
  notionClient = new Client({
    auth: env.NOTION_API_KEY,
  })

  return notionClient
}

export function isNotionConfigured(): boolean {
  return isNotionEnvConfigured()
}

// Notion API의 data_sources 필드는 최신 버전에서만 사용 가능
// 호환성을 위해 type narrowing 사용
function getDatabaseWithDataSources(db: unknown): {
  data_sources?: Array<{ id: string }>
} {
  return db as { data_sources?: Array<{ id: string }> }
}

export function getDatabaseId(key: DatabaseKey): string {
  const env = getNotionEnv()

  const databaseIds: Record<DatabaseKey, string> = {
    invoices: env.NOTION_INVOICES_DATABASE_ID,
    items: env.NOTION_ITEMS_DATABASE_ID,
    shareTokens: env.NOTION_SHARE_TOKENS_DATABASE_ID,
  }

  return databaseIds[key]
}

const dataSourceIdCache = new Map<DatabaseKey, string>()

export async function getDataSourceId(key: DatabaseKey): Promise<string> {
  if (dataSourceIdCache.has(key)) {
    return dataSourceIdCache.get(key)!
  }

  const client = getNotionClient()
  const databaseId = getDatabaseId(key)

  const database = await client.databases.retrieve({
    database_id: databaseId,
  })

  const dbWithSources = getDatabaseWithDataSources(database)

  if (!dbWithSources.data_sources || dbWithSources.data_sources.length === 0) {
    throw new NotionQueryError(
      'INTERNAL_ERROR',
      `데이터베이스 ${key}에 데이터 소스가 없습니다.`,
      500
    )
  }

  const dataSourceId = dbWithSources.data_sources[0].id
  dataSourceIdCache.set(key, dataSourceId)

  return dataSourceId
}

export function toNotionQueryError(error: unknown): NotionQueryError {
  // Notion SDK 에러 처리
  if (isNotionClientError(error)) {
    switch (error.code) {
      case APIErrorCode.ObjectNotFound:
        return new NotionQueryError(
          'NOT_FOUND',
          '요청하신 리소스를 찾을 수 없습니다.',
          404
        )

      case APIErrorCode.Unauthorized:
        return new NotionQueryError(
          'INTERNAL_ERROR',
          'Notion 인증 오류입니다. API 키를 확인해주세요.',
          500
        )

      case APIErrorCode.RateLimited:
        return new NotionQueryError(
          'RATE_LIMITED',
          '요청이 많습니다. 잠시 후 다시 시도해주세요.',
          429
        )

      case ClientErrorCode.RequestTimeout:
        return new NotionQueryError(
          'INTERNAL_ERROR',
          'Notion API 요청 시간 초과',
          504
        )

      default:
        return new NotionQueryError(
          'INTERNAL_ERROR',
          `Notion API 오류: ${error.message}`,
          500
        )
    }
  }

  // 일반 Error (예: env 설정 오류)
  if (error instanceof Error) {
    return new NotionQueryError('INTERNAL_ERROR', error.message, 500)
  }

  return new NotionQueryError(
    'INTERNAL_ERROR',
    '알 수 없는 오류가 발생했습니다.',
    500
  )
}
