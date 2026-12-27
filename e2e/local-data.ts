import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const dataDir = path.join(process.cwd(), '.portfolio-data')
const lockDir = path.join(os.tmpdir(), 'gokul-portfolio-e2e-data.lock')
const STALE_MS = 90_000 // Left behind by a run that was stopped half way.

/**
 * Local storage is one folder shared by every test worker. This waits for its
 * turn, keeps a copy of the folder, and returns a function that puts it back.
 */
export async function borrowLocalData() {
  for (;;) {
    try { fs.mkdirSync(lockDir); break } catch (error) {
      // Windows reports EPERM while another worker is still removing the folder.
      if (!['EEXIST', 'EPERM'].includes((error as NodeJS.ErrnoException).code || '')) throw error
      const age = Date.now() - (fs.statSync(lockDir, { throwIfNoEntry: false })?.mtimeMs ?? Date.now())
      if (age > STALE_MS) fs.rmSync(lockDir, { recursive: true, force: true })
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  }
  const backup = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-data-backup-'))
  const hadData = fs.existsSync(dataDir)
  if (hadData) fs.cpSync(dataDir, backup, { recursive: true })

  return () => {
    try {
      fs.rmSync(dataDir, { recursive: true, force: true, maxRetries: 5 })
      if (hadData) fs.cpSync(backup, dataDir, { recursive: true })
      fs.rmSync(backup, { recursive: true, force: true })
    } finally {
      fs.rmSync(lockDir, { recursive: true, force: true })
    }
  }
}
