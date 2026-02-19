import { onAuthStateChanged, signOut } from 'firebase/auth'
import { AlertTriangle, CalendarDays, LogOut, Trophy, Users, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { auth, allowedUids, challengeEditorUids } from '../lib/firebase'
import {
  ACTIVE_PATH_ID,
  addPathProblemComment,
  seedBlind75LearningPath,
  submitPathProblemCompletion,
  subscribeActiveLearningPath,
  subscribeAllowedUsers,
  subscribePathProblemComments,
  subscribePathProblems,
  subscribePathProgress,
  subscribePathSubmissions,
  upsertSignedInUser,
} from '../lib/firestore'
import type {
  LearningPath,
  PathComment,
  PathProblem,
  PathProgress,
  PathSubmission,
  User,
} from '../lib/types'
import { AdminChallengeCard } from '../components/dashboard/AdminChallengeCard'
import { BlindLeaderboardCard } from '../components/dashboard/BlindLeaderboardCard'
import { DailyChallengeCard } from '../components/dashboard/DailyChallengeCard'
import { HistoryCard } from '../components/dashboard/HistoryCard'
import { ProblemCommentsCard } from '../components/dashboard/ProblemCommentsCard'
import { StreakCard } from '../components/dashboard/StreakCard'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

export function DashboardPage() {
  const [activePath, setActivePath] = useState<LearningPath | null>(null)
  const [pathProblems, setPathProblems] = useState<PathProblem[]>([])
  const [pathProgress, setPathProgress] = useState<PathProgress[]>([])
  const [pathSubmissions, setPathSubmissions] = useState<PathSubmission[]>([])
  const [pathComments, setPathComments] = useState<PathComment[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [currentUserId, setCurrentUserId] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSeedingPath, setIsSeedingPath] = useState(false)
  const [isLoadingPath, setIsLoadingPath] = useState(true)
  const [isSendingComment, setIsSendingComment] = useState(false)
  const [appError, setAppError] = useState<string | null>(null)

  useEffect(() => {
    if (!auth) return
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUserId(user?.uid ?? '')
      if (user) {
        try {
          await upsertSignedInUser(user)
        } catch (error) {
          console.error('Failed to sync signed-in user profile.', error)
          setAppError('Could not sync signed-in profile. Some user info may be stale.')
        }
      }
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    const unsubscribeUsers = subscribeAllowedUsers(setUsers)
    return unsubscribeUsers
  }, [])

  useEffect(() => {
    const unsubscribePath = subscribeActiveLearningPath((nextPath) => {
      setActivePath(nextPath)
      setIsLoadingPath(false)
    }, () => {
      setIsLoadingPath(false)
      setAppError('Could not load active learning path.')
    })
    return unsubscribePath
  }, [])

  useEffect(() => {
    const pathId = activePath?.id
    if (!pathId) {
      setPathProblems([])
      return
    }
    const unsubscribeProblems = subscribePathProblems(pathId, setPathProblems, () => {
      setAppError('Could not load path problems.')
    })
    return unsubscribeProblems
  }, [activePath?.id])

  useEffect(() => {
    const pathId = activePath?.id
    if (!pathId) {
      setPathProgress([])
      return
    }
    const unsubscribeProgress = subscribePathProgress(pathId, setPathProgress, () => {
      setAppError('Could not load path progress.')
    })
    return unsubscribeProgress
  }, [activePath?.id])

  useEffect(() => {
    const pathId = activePath?.id
    if (!pathId) {
      setPathSubmissions([])
      return
    }
    const unsubscribeSubmissions = subscribePathSubmissions(pathId, 120, setPathSubmissions, () => {
      setAppError('Could not load path submissions.')
    })
    return unsubscribeSubmissions
  }, [activePath?.id])

  const canEditChallenge = useMemo(() => {
    if (!currentUserId) return false
    if (challengeEditorUids.length > 0) return challengeEditorUids.includes(currentUserId)
    return allowedUids.includes(currentUserId)
  }, [currentUserId])

  const todayLabel = useMemo(() => {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  }, [])

  const playerNamesLabel = useMemo(() => {
    if (users.length === 0) return 'Waiting for players'
    return users.map((user) => user.name || user.email || 'Player').join(' vs ')
  }, [users])

  const currentUserProgress = useMemo(
    () => pathProgress.find((entry) => entry.userId === currentUserId) ?? null,
    [pathProgress, currentUserId],
  )

  const opponentProgress = useMemo(
    () => pathProgress.find((entry) => entry.userId !== currentUserId) ?? null,
    [pathProgress, currentUserId],
  )

  const currentProblemIndex = currentUserProgress?.currentIndex ?? 1
  const currentProblem = useMemo(
    () => pathProblems.find((problem) => problem.index === currentProblemIndex) ?? null,
    [pathProblems, currentProblemIndex],
  )

  useEffect(() => {
    if (!activePath?.id || !currentProblem) {
      setPathComments([])
      return
    }
    const unsubscribeComments = subscribePathProblemComments(
      activePath.id,
      currentProblem.index,
      setPathComments,
      () => {
        setAppError('Could not load problem comments.')
      },
    )
    return unsubscribeComments
  }, [activePath?.id, currentProblem])

  const currentProblemSubmissions = useMemo(() => {
    if (!currentProblem) return []
    return pathSubmissions.filter((submission) => submission.problemIndex === currentProblem.index)
  }, [pathSubmissions, currentProblem])

  const currentUserSubmission = useMemo(
    () => currentProblemSubmissions.find((item) => item.userId === currentUserId) ?? null,
    [currentProblemSubmissions, currentUserId],
  )

  const handleSubmitResult = useCallback(
    async (input: { runtime: number; memory: number }) => {
      if (!currentProblem || !currentUserId) {
        throw new Error('Missing path problem or signed-in user context.')
      }
      setIsSubmitting(true)
      try {
        await submitPathProblemCompletion({
          pathId: activePath?.id ?? ACTIVE_PATH_ID,
          problem: currentProblem,
          userId: currentUserId,
          runtime: input.runtime,
          memory: input.memory,
        })
      } catch (error) {
        setAppError('Submission failed due to permissions, duplicate submit, or network issues.')
        throw error
      } finally {
        setIsSubmitting(false)
      }
    },
    [activePath?.id, currentProblem, currentUserId],
  )

  const handleSendComment = useCallback(
    async (text: string) => {
      if (!activePath?.id || !currentProblem || !currentUserId) {
        throw new Error('Missing path problem or signed-in user context.')
      }
      setIsSendingComment(true)
      try {
        await addPathProblemComment({
          pathId: activePath.id,
          problemIndex: currentProblem.index,
          userId: currentUserId,
          text,
        })
      } catch (error) {
        setAppError('Could not send comment.')
        throw error
      } finally {
        setIsSendingComment(false)
      }
    },
    [activePath?.id, currentProblem, currentUserId],
  )

  const handleSignOut = useCallback(async () => {
    if (!auth) return
    await signOut(auth)
  }, [])

  const handleSeedPath = useCallback(async () => {
    if (!canEditChallenge) {
      throw new Error('Current user is not allowed to seed learning paths.')
    }
    setIsSeedingPath(true)
    try {
      await seedBlind75LearningPath()
    } catch (error) {
      setAppError('Could not seed Blind 75 learning path.')
      throw error
    } finally {
      setIsSeedingPath(false)
    }
  }, [canEditChallenge])

  const pathSummary = useMemo(() => {
    if (!activePath) return 'No active path'
    return `${activePath.name} • Step ${Math.min(currentProblemIndex, activePath.totalProblems)}/${activePath.totalProblems}`
  }, [activePath, currentProblemIndex])

  return (
    <main className="relative min-h-screen overflow-hidden bg-canvas px-4 py-8 text-zinc-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl space-y-6">
        {appError && (
          <Card className="flex items-start justify-between gap-3 border-red-500/30 bg-red-500/10 p-4">
            <p className="inline-flex items-center gap-2 text-sm text-red-200">
              <AlertTriangle className="h-4 w-4" />
              {appError}
            </p>
            <button
              type="button"
              onClick={() => setAppError(null)}
              className="rounded-md p-1 text-red-200 transition hover:bg-red-500/20"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </Card>
        )}

        <header className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-5 backdrop-blur-sm">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Two Pointers</p>
            <h1 className="text-2xl font-semibold tracking-tight">Competitive Learning Path</h1>
            <p className="text-sm text-zinc-400">{pathSummary}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-zinc-700/80 bg-zinc-900/70 px-3 py-2 text-xs text-zinc-300">
              <CalendarDays className="h-3.5 w-3.5 text-zinc-500" />
              {todayLabel}
            </span>
            <Button variant="secondary" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </header>

        <section className="grid gap-3 md:grid-cols-3">
          <Card className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">Players Ready</p>
              <p className="mt-1 text-lg font-semibold text-zinc-100">
                {Math.min(users.length, 2)}
                <span className="text-zinc-500">/2</span>
              </p>
            </div>
            <Users className="h-4 w-4 text-zinc-500" />
          </Card>
          <Card className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">Completed Steps</p>
              <p className="mt-1 text-lg font-semibold text-zinc-100">
                {currentUserProgress?.completedCount ?? 0}
                <span className="text-zinc-500"> vs </span>
                {opponentProgress?.completedCount ?? 0}
              </p>
            </div>
            <Trophy className="h-4 w-4 text-zinc-500" />
          </Card>
          <Card className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">Score Race</p>
              <p className="mt-1 text-lg font-semibold text-zinc-100">
                {currentUserProgress?.score ?? 0}
                <span className="text-zinc-500"> vs </span>
                {opponentProgress?.score ?? 0}
              </p>
            </div>
            <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
          </Card>
        </section>

        <Card className="p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">Players</p>
          <p className="mt-1 text-sm font-medium text-zinc-200">{playerNamesLabel}</p>
        </Card>

        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {isLoadingPath ? (
            <Card className="h-full space-y-3 md:col-span-2">
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Current Problem</p>
              <p className="text-sm text-zinc-400">Loading active learning path...</p>
            </Card>
          ) : currentProblem ? (
            <DailyChallengeCard
              problem={currentProblem}
              pathName={activePath?.name ?? 'Blind 75'}
              currentStep={currentProblem.index}
              totalSteps={pathProblems.length || activePath?.totalProblems || 75}
              alreadySubmitted={Boolean(currentUserSubmission)}
              isSubmitting={isSubmitting}
              onSubmitResult={handleSubmitResult}
            />
          ) : (
            <Card className="h-full space-y-3 md:col-span-2">
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Current Problem</p>
              <p className="text-sm text-zinc-400">No active learning path seeded yet.</p>
            </Card>
          )}
          <BlindLeaderboardCard
            users={users}
            progress={pathProgress}
            submissions={currentProblemSubmissions}
            currentProblemIndex={currentProblem?.index ?? currentProblemIndex}
          />
          <StreakCard users={users} progress={pathProgress} />
          <ProblemCommentsCard
            users={users}
            comments={pathComments}
            currentUserId={currentUserId}
            isSending={isSendingComment}
            onSendComment={handleSendComment}
          />
          <HistoryCard
            users={users}
            problems={pathProblems}
            submissions={pathSubmissions}
            currentUserId={currentUserId}
          />
          {canEditChallenge && (
            <AdminChallengeCard
              pathName={activePath?.name ?? 'Blind 75'}
              pathProblemCount={pathProblems.length}
              canEdit={canEditChallenge}
              isSeeding={isSeedingPath}
              onSeedPath={handleSeedPath}
            />
          )}
        </section>
      </div>
    </main>
  )
}
