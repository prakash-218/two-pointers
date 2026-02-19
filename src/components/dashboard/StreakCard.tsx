import { Flame } from 'lucide-react'
import type { PathProgress, User } from '../../lib/types'
import { cn } from '../../lib/utils'
import { Card } from '../ui/Card'

type StreakCardProps = {
  users: User[]
  progress: PathProgress[]
}

export function StreakCard({ users, progress }: StreakCardProps) {
  const progressByUser = new Map(progress.map((item) => [item.userId, item]))
  const topStreak = progress.reduce((max, row) => Math.max(max, row.streak), 0)

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2">
        <Flame className="h-4 w-4 text-accent-soft" />
        <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Streak</p>
      </div>

      <p className="text-2xl font-semibold text-zinc-100">Current Streak: {topStreak} Days</p>

      <div className="space-y-2">
        {users.map((user) => (
          <div key={user.uid} className="flex items-center justify-between text-sm">
            <span className="text-zinc-300">{user.name}</span>
            <span className="text-zinc-500">{progressByUser.get(user.uid)?.streak ?? 0}d</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
        {Array.from({ length: 14 }).map((_, index) => {
          const active = index < Math.min(topStreak, 14)
          return (
            <div
              key={index}
              className={cn(
                'h-4 rounded-sm border border-zinc-800 bg-zinc-900/80',
                active && 'border-accent bg-accent/80 shadow-[0_0_0_1px_rgba(99,102,241,0.25)_inset]',
              )}
            />
          )
        })}
      </div>
    </Card>
  )
}
