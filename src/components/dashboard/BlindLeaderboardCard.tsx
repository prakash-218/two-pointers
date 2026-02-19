import { CheckCircle2, Timer } from 'lucide-react'
import type { PathProgress, PathSubmission, User } from '../../lib/types'
import { Card } from '../ui/Card'

type BlindLeaderboardCardProps = {
  users: User[]
  progress: PathProgress[]
  submissions: PathSubmission[]
  currentProblemIndex: number
}

export function BlindLeaderboardCard({
  users,
  progress,
  submissions,
  currentProblemIndex,
}: BlindLeaderboardCardProps) {
  if (users.length === 0) {
    return (
      <Card className="space-y-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Blind Leaderboard</p>
          <h3 className="mt-1 text-lg font-semibold text-zinc-100">Head-to-Head</h3>
        </div>
        <p className="text-sm text-zinc-500">Add the two allowed users in Firestore to start tracking.</p>
      </Card>
    )
  }

  const progressByUser = new Map(progress.map((item) => [item.userId, item]))
  const submissionByUser = new Map(submissions.map((item) => [item.userId, item]))
  const allComplete = users.every((user) => submissionByUser.has(user.uid))

  const orderedSubmissions = users
    .map((user) => ({ user, submission: submissionByUser.get(user.uid) }))
    .filter((row): row is { user: User; submission: PathSubmission } => Boolean(row.submission))
    .sort((left, right) => left.submission.runtime - right.submission.runtime)

  const winner = orderedSubmissions[0]
  const runnerUp = orderedSubmissions[1]
  const runtimeDiff =
    winner && runnerUp ? Math.abs(runnerUp.submission.runtime - winner.submission.runtime) : undefined

  return (
    <Card className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Blind Leaderboard</p>
        <h3 className="mt-1 text-lg font-semibold text-zinc-100">Head-to-Head</h3>
      </div>

      <div className="space-y-3">
        {users.map((user) => {
          const userProgress = progressByUser.get(user.uid)
          const submission = submissionByUser.get(user.uid)
          const isCompleted = Boolean(submission)

          return (
            <div
              key={user.uid}
              className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/30 p-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-xs font-semibold text-zinc-300">
                  {user.avatar}
                </div>
                <div>
                  <p className="text-sm text-zinc-100">{user.name}</p>
                  <p className="text-xs text-zinc-500">
                    Step {userProgress?.currentIndex ?? 1} • {userProgress?.score ?? 0} pts
                  </p>
                </div>
              </div>

              {isCompleted ? (
                submission ? (
                  <p className="text-xs text-zinc-300">
                    Runtime {submission.runtime} ms • Memory {submission.memory} MB
                  </p>
                ) : (
                  <p className="text-xs text-zinc-400">Submitted</p>
                )
              ) : (
                <p className="inline-flex items-center gap-1 text-xs text-zinc-500">
                  <Timer className="h-3.5 w-3.5" />
                  Solving step {currentProblemIndex}
                </p>
              )}
            </div>
          )
        })}
      </div>

      {allComplete && winner && runtimeDiff !== undefined ? (
        <p className="inline-flex items-center gap-2 text-sm text-zinc-300">
          <CheckCircle2 className="h-4 w-4 text-accent-soft" />
          {winner.user.name} was {runtimeDiff}ms faster this round.
        </p>
      ) : (
        <p className="text-sm text-zinc-500">Waiting for both players to submit this step.</p>
      )}
    </Card>
  )
}
