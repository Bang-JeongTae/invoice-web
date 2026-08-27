import type { RichTextItemResponse } from '@notionhq/client/build/src/api-endpoints'

export type DatabaseKey = 'invoices' | 'items' | 'shareTokens'

export interface NotionInvoiceProperties {
  'Invoice No': {
    title: RichTextItemResponse[]
  }
  'Customer Name': {
    rich_text: RichTextItemResponse[]
  }
  'Customer Email': {
    email: string | null
  }
  'Customer Phone': {
    phone_number: string | null
  }
  'Customer Address': {
    rich_text: RichTextItemResponse[]
  }
  'Created Date': {
    date: {
      start: string
    } | null
  }
  'Valid Until': {
    date: {
      start: string
    } | null
  }
  Status: {
    select: {
      name: string
    } | null
  }
  Items: {
    relation: Array<{
      id: string
    }>
  }
  'Total Amount': {
    number: number | null
  }
  'Tax Rate': {
    number: number | null
  }
  Notes: {
    rich_text: RichTextItemResponse[]
  }
  'Share Tokens': {
    relation: Array<{
      id: string
    }>
  }
}

export interface NotionInvoiceItemProperties {
  'Invoice Id': {
    relation: Array<{
      id: string
    }>
  }
  'Product Name': {
    title: RichTextItemResponse[]
  }
  Description: {
    rich_text: RichTextItemResponse[]
  }
  Quantity: {
    number: number | null
  }
  'Unit Price': {
    number: number | null
  }
  Amount: {
    formula: {
      type: 'number'
      number: number | null
    }
  }
  Order: {
    number: number | null
  }
}

export interface NotionShareTokenProperties {
  Token: {
    rich_text: RichTextItemResponse[]
  }
  'Invoice Id': {
    relation: Array<{
      id: string
    }>
  }
  'Customer Email': {
    email: string | null
  }
  'Expires At': {
    date: {
      start: string
    } | null
  }
  'Created At': {
    created_time: string
  }
  'Last Accessed': {
    date: {
      start: string
    } | null
  }
  'Access Count': {
    number: number | null
  }
}
