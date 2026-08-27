export interface ShareToken {
  id: string
  token: string
  invoiceId: string
  customerEmail?: string
  expiresAt: Date
  createdAt: Date
  lastAccessed?: Date
  accessCount: number
}

export interface TokenValidation {
  valid: boolean
  shareToken?: ShareToken
  reason?: 'not_found' | 'expired'
}
