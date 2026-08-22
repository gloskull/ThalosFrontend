import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const readSource = (relative) =>
  readFileSync(new URL(relative, import.meta.url), 'utf8').split('\r\n').join('\n')

const kyc = readSource('../lib/api/kyc.ts')
const dashboard = readSource('../app/dashboard/personal/page.tsx')

test('KYC API client posts CreateKycSessionDto body to /kyc/session', () => {
  assert.match(kyc, /import \{ type CreateKycSessionDto \} from "@\/lib\/kyc"/)
  assert.match(kyc, /request: CreateKycSessionDto/)
  assert.match(kyc, /apiRequest<BackendKycVerificationEnvelope>\(\n    "\/kyc\/session",/)
  assert.match(kyc, /body: JSON\.stringify\(request\)/)
})

test('KYC API client polls GET /verification/user/:id with encoded userId', () => {
  assert.match(kyc, /`\/verification\/user\/\$\{encodeURIComponent\(userId\)\}`/)
  assert.match(kyc, /\{ method: "GET" \}/)
})

test('KYC API client unwraps the verification envelope and maps fields', () => {
  assert.match(kyc, /interface BackendKycVerificationEnvelope \{\n  verification: BackendKycVerification\n\}/)
  assert.match(kyc, /return data\.verification/)
  assert.match(kyc, /userId: verification\.user_id || verification\.id || ""/)
  assert.match(kyc, /failureReason: verification\.rejection_reason \?\? null/)
})

test('KYC API client does not target /identity-providers', () => {
  assert.doesNotMatch(kyc, /identity-providers/)
  assert.doesNotMatch(dashboard, /identity-providers/)
})

test('KYC API client handles all statuses and expired states', () => {
  for (const status of ['not_started', 'pending', 'in_review', 'verified', 'rejected']) {
    assert.match(kyc, new RegExp(status))
  }
  assert.match(kyc, /sessionExpired: isExpired\(verification\.expiresAt\)/)
})

test('personal dashboard provides KYC entry point and status polling', () => {
  assert.match(dashboard, /id: "verification"/)
  assert.match(dashboard, /Identity Verification \(KYC\)/)
  assert.match(dashboard, /getKycStatus/)
  assert.match(dashboard, /startKycSession/)
  assert.match(dashboard, /handleStartKycSession/)
})
