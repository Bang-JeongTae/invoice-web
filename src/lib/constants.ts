import type { InvoiceStatus } from './types/invoice'

export const INVOICE_STATUSES: InvoiceStatus[] = [
  'active',
  'expired',
  'approved',
]

export const NOTION_STATUS_LABEL: Record<InvoiceStatus, string> = {
  active: 'Active',
  expired: 'Expired',
  approved: 'Approved',
}

export const DEFAULT_PAGE = 1
export const DEFAULT_LIMIT = 20
export const MAX_LIMIT = 100

export const CACHE_REVALIDATE = {
  invoiceList: 3600,
  invoiceDetail: 1800,
  pdf: false as const,
}

export const API_ERROR_CODES = {
  INVALID_TOKEN: 'INVALID_TOKEN',
  NOT_FOUND: 'NOT_FOUND',
  FORBIDDEN: 'FORBIDDEN',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  RATE_LIMITED: 'RATE_LIMITED',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  NOT_IMPLEMENTED: 'NOT_IMPLEMENTED',
} as const

export const API_VERSION = 'v1'
