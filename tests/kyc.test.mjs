import assert from "node:assert/strict"
import { test } from "node:test"
import {
  buildCreateKycSessionDto,
  canStartKycSession,
  isKycVerified,
  nextKycStatusAfterSessionStart,
} from "../lib/kyc.ts"

test("isKycVerified checks for verified status", () => {
  assert.equal(isKycVerified("verified"), true)
  assert.equal(isKycVerified("in_review"), false)
  assert.equal(isKycVerified("pending"), false)
  assert.equal(isKycVerified("not_started"), false)
  assert.equal(isKycVerified("rejected"), false)
})

test("canStartKycSession checks if wallet address is present", () => {
  assert.equal(canStartKycSession("GABC123"), true)
  assert.equal(canStartKycSession("   "), false)
  assert.equal(canStartKycSession(null), false)
  assert.equal(canStartKycSession(undefined), false)
})

test("buildCreateKycSessionDto constructs and trims DTO fields", () => {
  assert.deepEqual(
    buildCreateKycSessionDto(" GABC123 ", {
      first_name: " Alice ",
      last_name: " Smith ",
      country: " US ",
      email: " alice@example.com ",
    }),
    {
      wallet_address: "GABC123",
      first_name: "Alice",
      last_name: "Smith",
      country: "US",
      email: "alice@example.com",
    }
  )

  assert.deepEqual(buildCreateKycSessionDto("GABC123"), { wallet_address: "GABC123" })
})

test("nextKycStatusAfterSessionStart returns in_review", () => {
  assert.equal(nextKycStatusAfterSessionStart(), "in_review")
})
