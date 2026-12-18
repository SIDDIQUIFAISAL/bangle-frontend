import { execSync } from 'node:child_process'
import { rmSync } from 'node:fs'

/** Builds a fresh, empty test database from the migrations before the tests run. */
export default function setup() {
  rmSync('test.db', { force: true })
  execSync('npx prisma migrate deploy', {
    stdio: 'ignore',
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
  })
  return () => {
    rmSync('test.db', { force: true })
    rmSync('test-uploads', { recursive: true, force: true })
  }
}
