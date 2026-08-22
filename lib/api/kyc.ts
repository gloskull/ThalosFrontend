import { apiRequest, type ApiResponse } from "./client"
import { type CreateKycSessionDto } from "@/lib/kyc"

export type KycStatus = "not_started" | "pending" | "in_review" | "verified" | "rejected"

export interface KycUserDetails {
  firstName?: string | null
  lastName?: string | null
  country?: string | null
  email?: string | null
}

interface BackendKycVerification {
  id?: string
  user_id?: string
  organization_id?: string
  first_name?: string | null
  last_name?: string | null
  country?: string | null
  email?: string | null
  status: KycStatus
  rejection_reason?: string | null
  expires_at?: string | null
  created_at?: string | null
  updated_at?: string | null
}

interface BackendKycVerificationEnvelope {
  verification: BackendKycVerification
}

export interface KycSession {
  id?: string
  userId: string
  status: KycStatus
  expiresAt?: string | null
  failureReason?: string | null
  user?: KycUserDetails
}

export interface KycStatusResponse {
  userId: string
  status: KycStatus
  sessionExpired?: boolean
  failureReason?: string | null
  user?: KycUserDetails
}

function unwrapVerification(data: BackendKycVerificationEnvelope): BackendKycVerification {
  return data.verification
}

function mapVerification(verification: BackendKycVerification): KycSession {
  return {
    id: verification.id,
    userId: verification.user_id || verification.id || "",
    status: verification.status,
    expiresAt: verification.expires_at ?? null,
    failureReason: verification.rejection_reason ?? null,
    user: {
      firstName: verification.first_name ?? null,
      lastName: verification.last_name ?? null,
      country: verification.country ?? null,
      email: verification.email ?? null,
    },
  }
}

function isExpired(expiresAt?: string | null): boolean {
  return Boolean(expiresAt && Date.parse(expiresAt) <= Date.now())
}

export function mapKycVerificationResponse(data: BackendKycVerificationEnvelope): KycSession {
  return mapVerification(unwrapVerification(data))
}

export async function startKycSession(
  request: CreateKycSessionDto,
  token?: string | null
): Promise<ApiResponse<KycSession>> {
  const result = await apiRequest<BackendKycVerificationEnvelope>(
    "/kyc/session",
    { method: "POST", body: JSON.stringify(request) },
    token ?? undefined
  )

  if (!result.success || !result.data) return { success: false, error: result.error }

  return { success: true, data: mapKycVerificationResponse(result.data) }
}

export async function getKycStatus(
  userId: string,
  token?: string | null
): Promise<ApiResponse<KycStatusResponse>> {
  const result = await apiRequest<BackendKycVerificationEnvelope>(
    `/verification/user/${encodeURIComponent(userId)}`,
    { method: "GET" },
    token ?? undefined
  )

  if (!result.success || !result.data) return { success: false, error: result.error }

  const verification = mapKycVerificationResponse(result.data)

  return {
    success: true,
    data: {
      userId: verification.userId || userId,
      status: verification.status,
      sessionExpired: isExpired(verification.expiresAt),
      failureReason: verification.failureReason,
      user: verification.user,
    },
  }
}
