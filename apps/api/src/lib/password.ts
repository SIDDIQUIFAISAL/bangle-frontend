import { hash, verify } from '@node-rs/argon2'

// Argon2id with OWASP-recommended cost settings.
const OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const

export const hashPassword = (password: string) => hash(password, OPTIONS)

export const verifyPassword = async (passwordHash: string, password: string) => {
  try {
    return await verify(passwordHash, password)
  } catch {
    return false
  }
}

/**
 * Used when the email doesn't exist, so a failed login takes the same time
 * either way and attackers can't discover which emails have accounts.
 */
let dummyHash: Promise<string> | undefined
export const burnPasswordCheck = async (password: string) => {
  dummyHash ??= hashPassword('timing-equaliser-not-a-real-password')
  await verifyPassword(await dummyHash, password)
}
