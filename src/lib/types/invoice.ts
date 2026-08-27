export type InvoiceStatus = 'active' | 'expired' | 'approved'

export interface InvoiceItem {
  id: string
  invoiceId: string
  productName: string
  description?: string
  quantity: number
  unitPrice: number
  amount: number
  order: number
}

export interface Invoice {
  id: string
  invoiceNo: string
  customerName: string
  customerEmail?: string
  customerPhone?: string
  customerAddress?: string
  createdDate: Date
  validUntil: Date
  status: InvoiceStatus
  items: InvoiceItem[]
  totalAmount: number
  taxRate?: number
  notes?: string
  createdAt: Date
  updatedAt: Date
}
