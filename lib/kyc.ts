export type KycVerificationStatus = "not_started" | "pending" | "in_review" | "verified" | "rejected"

export type KycProfileFields = {
  first_name: string | null
  last_name: string | null
  country: string | null
  kyc_status: KycVerificationStatus
  kyc_session_id: string | null
}

export type CreateKycSessionDto = {
  wallet_address: string
  first_name?: string
  last_name?: string
  country?: string
  email?: string
}

export function isKycVerified(status: KycVerificationStatus | string | null | undefined): boolean {
  return status === "verified"
}

export function canStartKycSession(walletAddress?: string | null): boolean {
  return Boolean(walletAddress?.trim())
}

export function buildCreateKycSessionDto(
  walletAddress: string,
  fields?: { first_name?: string | null; last_name?: string | null; country?: string | null; email?: string | null }
): CreateKycSessionDto {
  if (!walletAddress.trim()) throw new Error("Wallet address is required")

  const dto: CreateKycSessionDto = { wallet_address: walletAddress.trim() }

  if (fields?.first_name?.trim()) dto.first_name = fields.first_name.trim()
  if (fields?.last_name?.trim()) dto.last_name = fields.last_name.trim()
  if (fields?.country?.trim()) dto.country = fields.country.trim()
  if (fields?.email?.trim()) dto.email = fields.email.trim()

  return dto
}

export function nextKycStatusAfterSessionStart(): KycVerificationStatus {
  return "in_review"
}
