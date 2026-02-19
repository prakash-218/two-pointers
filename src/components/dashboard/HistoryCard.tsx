import { History, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import type { PathProblem, PathSubmission, User } from '../../lib/types'
import { Card } from '../ui/Card'

type HistoryCardProps = {
  users: User[]
  problems: PathProblem[]
  submissions: PathSubmission[]
  currentUserId: string
}

function shortDate(isoDateTime: string) {
  const localDate = new Date(isoDateTime)
  return localDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function HistoryCard({ users, problems, submissions, currentUserId }: HistoryCardProps) {
  const usersById = useMemo(() => new Map(users.map((user) => [user.uid, user.name])), [users])
  const problemsByIndex = useMemo(
    () => new Map(problems.map((problem) => [problem.index, problem])),
    [problems],
  )

  const rows = useMemo(() => {
    return submissions
      .slice(0, 8)
      .map((submission) => {
        const problem = problemsByIndex.get(submission.problemIndex)
        return {
          submission,
          problemTitle: problem?.title ?? `Problem ${submission.problemIndex}`,
          playerName: usersById.get(submission.userId) ?? 'Unknown',
          isYou: submission.userId === currentUserId,
        }
      })
  }, [submissions, problemsByIndex, usersById, currentUserId])

  const yourRecentPoints = rows.filter((row) => row.isYou).reduce((sum, row) => sum + row.submission.pointsAwarded, 0)

  return (
    <Card className="space-y-4 md:col-span-2 lg:col-span-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-accent-soft" />
          <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">History</p>
        </div>
        <p className="inline-flex items-center gap-1 text-xs text-zinc-400">
          <TrendingUp className="h-3.5 w-3.5" />
          {yourRecentPoints} pts in last {rows.length}
        </p>
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        {rows.length === 0 ? (
          <p className="text-sm text-zinc-500">No recent matches yet.</p>
        ) : (
          rows.map((row) => (
            <div
              key={row.submission.id}
              className="rounded-lg border border-zinc-800 bg-zinc-900/30 px-3 py-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm text-zinc-200">{row.problemTitle}</p>
                <span className="text-xs text-zinc-500">{shortDate(row.submission.submittedAt)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <p className="text-xs text-zinc-500">
                  {row.playerName} • {row.submission.difficulty}
                </p>
                <span
                  className={`text-xs ${row.isYou ? 'text-accent-soft' : 'text-zinc-400'}`}
                >
                  +{row.submission.pointsAwarded} pts
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  )
}
