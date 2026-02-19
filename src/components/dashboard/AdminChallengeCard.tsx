import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

type AdminChallengeCardProps = {
  pathName: string
  pathProblemCount: number
  canEdit: boolean
  isSeeding: boolean
  onSeedPath: () => Promise<void>
}

export function AdminChallengeCard({
  pathName,
  pathProblemCount,
  canEdit,
  isSeeding,
  onSeedPath,
}: AdminChallengeCardProps) {
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  const handleSeedPath = async () => {
    setError('')
    setStatus('')
    if (!canEdit) {
      setError('Only editor users can seed learning paths.')
      return
    }
    try {
      await onSeedPath()
      setStatus('Blind 75 path seeded or refreshed successfully.')
    } catch {
      setError('Failed to seed Blind 75 path. Check Firestore permissions.')
    }
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-accent-soft" />
        <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Challenge Admin</p>
      </div>

      <h3 className="text-lg font-semibold text-zinc-100">Path Controls</h3>
      <p className="text-sm text-zinc-400">Active path: {pathName}</p>
      <p className="text-sm text-zinc-500">Seeded problems: {pathProblemCount}</p>
      {error && <p className="text-sm text-red-300">{error}</p>}
      {status && <p className="text-sm text-zinc-300">{status}</p>}

      <Button onClick={handleSeedPath} disabled={!canEdit || isSeeding} className="w-full">
        {isSeeding ? 'Seeding...' : 'Seed / Refresh Blind 75 Path'}
      </Button>
    </Card>
  )
}
