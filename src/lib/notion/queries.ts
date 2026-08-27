import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints'
import type { Invoice, InvoiceItem, InvoiceStatus } from '../types/invoice'
import type { ShareToken } from '../types/share'
import type { Pagination } from '../types/api'
import { DEFAULT_LIMIT } from '../constants'
import {
  getNotionClient,
  getDataSourceId,
  toNotionQueryError,
  NotionQueryError,
} from './client'

export interface FetchInvoicesParams {
  shareToken: string
  page?: number
  limit?: number
  status?: InvoiceStatus
}

export interface PaginatedInvoices {
  invoices: Invoice[]
  pagination: Pagination
}

// 비공개 헬퍼 함수들 (Notion raw property 추출)

function getTitleText(property: unknown): string {
  const titleProp = property as
    | { title?: Array<{ plain_text?: string }> }
    | undefined
  if (!titleProp?.title || titleProp.title.length === 0) return ''
  return titleProp.title.map(item => item.plain_text || '').join('')
}

function getRichText(property: unknown): string {
  const richProp = property as
    | { rich_text?: Array<{ plain_text?: string }> }
    | undefined
  if (!richProp?.rich_text || richProp.rich_text.length === 0) return ''
  return richProp.rich_text.map(item => item.plain_text || '').join('')
}

function getSelectName(property: unknown): string | null {
  const selectProp = property as
    | { select?: { name?: string } | null }
    | undefined
  return selectProp?.select?.name || null
}

function getRelationIds(property: unknown): string[] {
  const relProp = property as { relation?: Array<{ id?: string }> } | undefined
  if (!relProp?.relation) return []
  return relProp.relation.map(item => item.id).filter(id => id !== undefined)
}

function getFormulaNumber(property: unknown): number | null {
  const formProp = property as
    | { formula?: { type?: string; number?: number | null } }
    | undefined
  return formProp?.formula?.number ?? null
}

function getNumber(property: unknown): number | null {
  const numProp = property as { number?: number | null } | undefined
  return numProp?.number ?? null
}

function getDateISO(property: unknown): string | null {
  const dateProp = property as { date?: { start?: string } | null } | undefined
  return dateProp?.date?.start ?? null
}

function getEmail(property: unknown): string | null {
  const emailProp = property as { email?: string | null } | undefined
  return emailProp?.email ?? null
}

function getPhone(property: unknown): string | null {
  const phoneProp = property as { phone_number?: string | null } | undefined
  return phoneProp?.phone_number ?? null
}

// 비공개 매퍼 함수들

function mapPageToInvoice(
  page: PageObjectResponse,
  items: InvoiceItem[]
): Invoice {
  const props = page.properties as Record<string, unknown>

  const statusSelect = getSelectName(props['Status'])
  let status: InvoiceStatus = 'active'
  if (statusSelect) {
    const lower = statusSelect.toLowerCase()
    if (lower === 'expired') status = 'expired'
    else if (lower === 'approved') status = 'approved'
  }

  const createdDateStr = getDateISO(props['Created Date'])
  const validUntilStr = getDateISO(props['Valid Until'])

  return {
    id: page.id,
    invoiceNo: getTitleText(props['Invoice No']),
    customerName: getRichText(props['Customer Name']),
    customerEmail: getEmail(props['Customer Email']) || undefined,
    customerPhone: getPhone(props['Customer Phone']) || undefined,
    customerAddress: getRichText(props['Customer Address']) || undefined,
    createdDate: createdDateStr ? new Date(createdDateStr) : new Date(),
    validUntil: validUntilStr ? new Date(validUntilStr) : new Date(),
    status,
    items,
    totalAmount: getNumber(props['Total Amount']) || 0,
    taxRate: getNumber(props['Tax Rate']) || undefined,
    notes: getRichText(props['Notes']) || undefined,
    createdAt: new Date(page.created_time),
    updatedAt: new Date(page.last_edited_time),
  }
}

function mapPageToInvoiceItem(page: PageObjectResponse): InvoiceItem {
  const props = page.properties as Record<string, unknown>

  return {
    id: page.id,
    invoiceId: getRelationIds(props['Invoice Id'])[0] || '',
    productName: getTitleText(props['Product Name']),
    description: getRichText(props['Description']) || undefined,
    quantity: getNumber(props['Quantity']) || 0,
    unitPrice: getNumber(props['Unit Price']) || 0,
    amount: getFormulaNumber(props['Amount']) || 0,
    order: getNumber(props['Order']) || 0,
  }
}

function mapPageToShareToken(page: PageObjectResponse): ShareToken {
  const props = page.properties as Record<string, unknown>

  const expiresAtStr = getDateISO(props['Expires At'])
  const lastAccessedStr = getDateISO(props['Last Accessed'])

  return {
    id: page.id,
    token: getRichText(props['Token']),
    invoiceId: getRelationIds(props['Invoice Id'])[0] || '',
    customerEmail: getEmail(props['Customer Email']) || undefined,
    expiresAt: expiresAtStr ? new Date(expiresAtStr) : new Date(),
    createdAt: new Date(page.created_time),
    lastAccessed: lastAccessedStr ? new Date(lastAccessedStr) : undefined,
    accessCount: getNumber(props['Access Count']) || 0,
  }
}

// 공개 함수들

export async function fetchShareToken(
  token: string
): Promise<ShareToken | null> {
  try {
    const client = getNotionClient()
    const dataSourceId = await getDataSourceId('shareTokens')

    const response = await client.dataSources.query({
      data_source_id: dataSourceId,
      filter: {
        property: 'Token',
        rich_text: {
          equals: token,
        },
      },
    })

    if (!response.results || response.results.length === 0) {
      return null
    }

    return mapPageToShareToken(response.results[0] as PageObjectResponse)
  } catch (error) {
    throw toNotionQueryError(error)
  }
}

export async function fetchInvoices(
  params: FetchInvoicesParams
): Promise<PaginatedInvoices> {
  try {
    const limit = params.limit || DEFAULT_LIMIT
    const status = params.status

    // shareToken로부터 invoiceId 획득
    const shareTokenData = await fetchShareToken(params.shareToken)
    if (!shareTokenData) {
      throw new NotionQueryError(
        'INVALID_TOKEN',
        '유효하지 않은 또는 만료된 토큰입니다.',
        401
      )
    }

    const invoiceId = shareTokenData.invoiceId

    // 단일 견적서 조회
    const client = getNotionClient()
    const invoiceResponse = await client.pages.retrieve({
      page_id: invoiceId,
    })

    // 항목 조회
    const itemsDataSourceId = await getDataSourceId('items')
    const itemsResponse = await client.dataSources.query({
      data_source_id: itemsDataSourceId,
      filter: {
        property: 'Invoice Id',
        relation: {
          contains: invoiceId,
        },
      },
      sorts: [
        {
          property: 'Order',
          direction: 'ascending',
        },
      ],
    })

    const items = (itemsResponse.results || []).map(item =>
      mapPageToInvoiceItem(item as PageObjectResponse)
    )

    // 견적서 매핑
    const invoice = mapPageToInvoice(
      invoiceResponse as PageObjectResponse,
      items
    )

    // status 필터 적용 (메모리에서)
    const matchesStatus = !status || invoice.status === status
    const invoices = matchesStatus ? [invoice] : []

    // 항상 page=1, total=0|1의 단순 pagination
    return {
      invoices,
      pagination: {
        page: 1,
        limit,
        total: invoices.length,
        pages: invoices.length > 0 ? 1 : 0,
      },
    }
  } catch (error) {
    if (error instanceof NotionQueryError) {
      throw error
    }
    throw toNotionQueryError(error)
  }
}

export async function fetchInvoiceDetail(id: string): Promise<Invoice> {
  try {
    const client = getNotionClient()

    // 헤더 정보 조회
    const invoiceResponse = await client.pages.retrieve({
      page_id: id,
    })

    // 항목 조회
    const itemsDataSourceId = await getDataSourceId('items')
    const itemsResponse = await client.dataSources.query({
      data_source_id: itemsDataSourceId,
      filter: {
        property: 'Invoice Id',
        relation: {
          contains: id,
        },
      },
      sorts: [
        {
          property: 'Order',
          direction: 'ascending',
        },
      ],
    })

    const items = (itemsResponse.results || []).map(item =>
      mapPageToInvoiceItem(item as PageObjectResponse)
    )

    // 견적서 매핑
    return mapPageToInvoice(invoiceResponse as PageObjectResponse, items)
  } catch (error) {
    throw toNotionQueryError(error)
  }
}
