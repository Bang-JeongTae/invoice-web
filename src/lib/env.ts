import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  VERCEL_URL: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
})

export const env = envSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  VERCEL_URL: process.env.VERCEL_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
})

export type Env = z.infer<typeof envSchema>

// Notion 환경변수 (지연 파싱: 실제 필요할 때만 검증)
const notionEnvSchema = z.object({
  NOTION_API_KEY: z.string().min(1),
  NOTION_INVOICES_DATABASE_ID: z.string().min(1),
  NOTION_ITEMS_DATABASE_ID: z.string().min(1),
  NOTION_SHARE_TOKENS_DATABASE_ID: z.string().min(1),
})

export type NotionEnv = z.infer<typeof notionEnvSchema>

let cachedNotionEnv: NotionEnv | undefined

export function getNotionEnv(): NotionEnv {
  if (cachedNotionEnv) {
    return cachedNotionEnv
  }

  const result = notionEnvSchema.safeParse({
    NOTION_API_KEY: process.env.NOTION_API_KEY,
    NOTION_INVOICES_DATABASE_ID: process.env.NOTION_INVOICES_DATABASE_ID,
    NOTION_ITEMS_DATABASE_ID: process.env.NOTION_ITEMS_DATABASE_ID,
    NOTION_SHARE_TOKENS_DATABASE_ID:
      process.env.NOTION_SHARE_TOKENS_DATABASE_ID,
  })

  if (!result.success) {
    const missing = result.error.issues
      .map(issue => issue.path.join('.'))
      .filter(path => path)
    throw new Error(
      `Notion 환경변수 설정이 누락되었습니다:\n${missing.map(m => `  - ${m}`).join('\n')}\n\n.env.local 또는 .env.example을 참고하여 설정해주세요.`
    )
  }

  cachedNotionEnv = result.data
  return cachedNotionEnv
}

export function isNotionEnvConfigured(): boolean {
  const result = notionEnvSchema.safeParse({
    NOTION_API_KEY: process.env.NOTION_API_KEY,
    NOTION_INVOICES_DATABASE_ID: process.env.NOTION_INVOICES_DATABASE_ID,
    NOTION_ITEMS_DATABASE_ID: process.env.NOTION_ITEMS_DATABASE_ID,
    NOTION_SHARE_TOKENS_DATABASE_ID:
      process.env.NOTION_SHARE_TOKENS_DATABASE_ID,
  })
  return result.success
}
