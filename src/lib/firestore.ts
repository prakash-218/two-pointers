import {
  collection,
  doc,
  documentId,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  writeBatch,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import type { User as AuthUser } from 'firebase/auth'
import { allowedUids, db } from './firebase'
import { blind75Problems } from './blind75'
import type {
  Challenge,
  LearningPath,
  PathComment,
  PathProblem,
  PathProgress,
  PathSubmission,
  ProblemDifficulty,
  Progress,
  Result,
  User,
} from './types'

export const ACTIVE_PATH_ID = 'blind75'
export const DIFFICULTY_POINTS: Record<ProblemDifficulty, number> = {
  easy: 1,
  medium: 3,
  hard: 5,
}

export function toIsoDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function fallbackAvatar(name: string, index: number) {
  const initials = name
    .split(' ')
    .map((segment) => segment[0]?.toUpperCase())
    .filter(Boolean)
    .slice(0, 2)
    .join('')

  return initials || `P${index + 1}`
}

function toUser(docId: string, data: Record<string, unknown>, index: number): User {
  const email = typeof data.email === 'string' ? data.email : undefined
  const name =
    typeof data.name === 'string'
      ? data.name
      : email?.split('@')[0] || `Player ${index + 1}`
  const streak = typeof data.streak === 'number' ? data.streak : 0

  return {
    uid: docId,
    name,
    email,
    streak,
    avatar: typeof data.avatar === 'string' ? data.avatar : fallbackAvatar(name, index),
  }
}

function toChallenge(docId: string, data: Record<string, unknown>): Challenge | null {
  if (
    typeof data.title !== 'string' ||
    typeof data.problemLink !== 'string' ||
    typeof data.date !== 'string' ||
    typeof data.playerAId !== 'string' ||
    typeof data.playerBId !== 'string'
  ) {
    return null
  }

  return {
    id: docId,
    title: data.title,
    problemLink: data.problemLink,
    date: data.date,
    playerAId: data.playerAId,
    playerBId: data.playerBId,
  }
}

function toResult(docId: string, data: Record<string, unknown>): Result | null {
  if (
    typeof data.userId !== 'string' ||
    typeof data.challengeId !== 'string' ||
    typeof data.runtime !== 'number' ||
    typeof data.memory !== 'number'
  ) {
    return null
  }

  return {
    id: docId,
    userId: data.userId,
    challengeId: data.challengeId,
    runtime: data.runtime,
    memory: data.memory,
    completedAt: typeof data.completedAt === 'string' ? data.completedAt : new Date().toISOString(),
  }
}

function toProgress(docId: string, data: Record<string, unknown>): Progress | null {
  if (
    typeof data.userId !== 'string' ||
    typeof data.challengeId !== 'string' ||
    typeof data.completedAt !== 'string'
  ) {
    return null
  }

  return {
    id: docId,
    userId: data.userId,
    challengeId: data.challengeId,
    completedAt: data.completedAt,
  }
}

function toLearningPath(docId: string, data: Record<string, unknown>): LearningPath | null {
  if (
    typeof data.name !== 'string' ||
    typeof data.description !== 'string' ||
    typeof data.isActive !== 'boolean' ||
    typeof data.totalProblems !== 'number'
  ) {
    return null
  }

  return {
    id: docId,
    name: data.name,
    description: data.description,
    isActive: data.isActive,
    totalProblems: data.totalProblems,
  }
}

function toPathProblem(docId: string, data: Record<string, unknown>): PathProblem | null {
  if (
    typeof data.pathId !== 'string' ||
    typeof data.index !== 'number' ||
    typeof data.title !== 'string' ||
    typeof data.problemLink !== 'string' ||
    (data.difficulty !== 'easy' && data.difficulty !== 'medium' && data.difficulty !== 'hard')
  ) {
    return null
  }

  return {
    id: docId,
    pathId: data.pathId,
    index: data.index,
    title: data.title,
    problemLink: data.problemLink,
    difficulty: data.difficulty,
  }
}

function toPathProgress(docId: string, data: Record<string, unknown>): PathProgress | null {
  if (
    typeof data.userId !== 'string' ||
    typeof data.pathId !== 'string' ||
    typeof data.currentIndex !== 'number' ||
    typeof data.completedCount !== 'number' ||
    typeof data.score !== 'number' ||
    typeof data.streak !== 'number' ||
    typeof data.updatedAt !== 'string'
  ) {
    return null
  }

  return {
    id: docId,
    userId: data.userId,
    pathId: data.pathId,
    currentIndex: data.currentIndex,
    completedCount: data.completedCount,
    score: data.score,
    streak: data.streak,
    lastCompletedDate: typeof data.lastCompletedDate === 'string' ? data.lastCompletedDate : undefined,
    updatedAt: data.updatedAt,
  }
}

function toPathSubmission(docId: string, data: Record<string, unknown>): PathSubmission | null {
  if (
    typeof data.userId !== 'string' ||
    typeof data.pathId !== 'string' ||
    typeof data.problemIndex !== 'number' ||
    typeof data.problemId !== 'string' ||
    (data.difficulty !== 'easy' && data.difficulty !== 'medium' && data.difficulty !== 'hard') ||
    typeof data.runtime !== 'number' ||
    typeof data.memory !== 'number' ||
    typeof data.pointsAwarded !== 'number' ||
    typeof data.submittedAt !== 'string'
  ) {
    return null
  }

  return {
    id: docId,
    userId: data.userId,
    pathId: data.pathId,
    problemIndex: data.problemIndex,
    problemId: data.problemId,
    difficulty: data.difficulty,
    runtime: data.runtime,
    memory: data.memory,
    pointsAwarded: data.pointsAwarded,
    submittedAt: data.submittedAt,
  }
}

function toPathComment(docId: string, data: Record<string, unknown>): PathComment | null {
  if (
    typeof data.pathId !== 'string' ||
    typeof data.problemIndex !== 'number' ||
    typeof data.userId !== 'string' ||
    typeof data.text !== 'string' ||
    typeof data.createdAt !== 'string'
  ) {
    return null
  }

  return {
    id: docId,
    pathId: data.pathId,
    problemIndex: data.problemIndex,
    userId: data.userId,
    text: data.text,
    createdAt: data.createdAt,
  }
}

function streakBonus(streak: number) {
  return streak >= 3 ? 1 : 0
}

export function subscribeAllowedUsers(onUsers: (users: User[]) => void): Unsubscribe {
  if (!db) {
    onUsers([])
    return () => undefined
  }

  if (allowedUids.length === 0) {
    onUsers([])
    return () => undefined
  }

  const usersQuery = query(collection(db, 'users'), where(documentId(), 'in', allowedUids))
  return onSnapshot(
    usersQuery,
    (snapshot) => {
      const users = snapshot.docs
        .map((item, index) => toUser(item.id, item.data() as Record<string, unknown>, index))
        .sort((left, right) => left.name.localeCompare(right.name))
      onUsers(users)
    },
    () => {
      onUsers([])
    },
  )
}

export function subscribeTodayChallenge(
  onChallenge: (challenge: Challenge | null) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  if (!db) {
    onChallenge(null)
    return () => undefined
  }

  const challengeDoc = doc(db, 'challenges', toIsoDate(new Date()))

  return onSnapshot(
    challengeDoc,
    (snapshot) => {
      if (!snapshot.exists()) {
        onChallenge(null)
        return
      }

      onChallenge(toChallenge(snapshot.id, snapshot.data() as Record<string, unknown>))
    },
    (error) => {
      onChallenge(null)
      onError?.(error)
    },
  )
}

export function subscribeResults(
  challengeId: string,
  onResults: (results: Result[]) => void,
): Unsubscribe {
  if (!db) {
    onResults([])
    return () => undefined
  }

  const resultsQuery = query(collection(db, 'results'), where('challengeId', '==', challengeId))

  return onSnapshot(resultsQuery, (snapshot) => {
    const allResults = snapshot.docs
      .map((item) => toResult(item.id, item.data() as Record<string, unknown>))
      .filter((item): item is Result => Boolean(item))

    const filteredResults =
      allowedUids.length > 0
        ? allResults.filter((result) => allowedUids.includes(result.userId))
        : allResults

    onResults(filteredResults)
  })
}

export function subscribeProgress(
  challengeId: string,
  onProgress: (progress: Progress[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  if (!db) {
    onProgress([])
    return () => undefined
  }

  const progressQuery = query(collection(db, 'progress'), where('challengeId', '==', challengeId))

  return onSnapshot(
    progressQuery,
    (snapshot) => {
      const allProgress = snapshot.docs
        .map((item) => toProgress(item.id, item.data() as Record<string, unknown>))
        .filter((item): item is Progress => Boolean(item))

      const filteredProgress =
        allowedUids.length > 0
          ? allProgress.filter((entry) => allowedUids.includes(entry.userId))
          : allProgress

      onProgress(filteredProgress)
    },
    (error) => {
      onProgress([])
      onError?.(error)
    },
  )
}

export function subscribeResultByUser(
  challengeId: string,
  userId: string,
  onResult: (result: Result | null) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  if (!db) {
    onResult(null)
    return () => undefined
  }

  const resultDoc = doc(db, 'results', `${challengeId}_${userId}`)
  return onSnapshot(
    resultDoc,
    (snapshot) => {
      if (!snapshot.exists()) {
        onResult(null)
        return
      }
      onResult(toResult(snapshot.id, snapshot.data() as Record<string, unknown>))
    },
    (error) => {
      onResult(null)
      onError?.(error)
    },
  )
}

function toLocalDateFromIsoDateTime(isoDateTime: string) {
  return toIsoDate(new Date(isoDateTime))
}

async function updateUserStreak(userId: string, completedAt: string) {
  if (!db) return

  const userDoc = doc(db, 'users', userId)
  const completionDate = toLocalDateFromIsoDateTime(completedAt)

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(userDoc)
    if (!snap.exists()) return

    const data = snap.data() as Record<string, unknown>
    const currentStreak = typeof data.streak === 'number' ? data.streak : 0
    const lastCompletedDate = typeof data.lastCompletedDate === 'string' ? data.lastCompletedDate : null

    if (lastCompletedDate === completionDate) {
      if (currentStreak <= 0) {
        tx.set(
          userDoc,
          {
            streak: 1,
            lastCompletedDate: completionDate,
          },
          { merge: true },
        )
      }
      return
    }

    const previousDate = new Date(`${completionDate}T00:00:00`)
    previousDate.setDate(previousDate.getDate() - 1)
    const wasYesterday = lastCompletedDate === toIsoDate(previousDate)

    tx.set(
      userDoc,
      {
        streak: wasYesterday ? currentStreak + 1 : 1,
        lastCompletedDate: completionDate,
      },
      { merge: true },
    )
  })
}

export async function syncOwnCompletion(input: {
  challengeId: string
  userId: string
  completedAt: string
}) {
  if (!db) {
    throw new Error('Firestore is not configured.')
  }

  const progressDoc = doc(db, 'progress', `${input.challengeId}_${input.userId}`)
  try {
    await setDoc(
      progressDoc,
      {
        challengeId: input.challengeId,
        userId: input.userId,
        completedAt: input.completedAt,
      },
      { merge: true },
    )
  } catch (error) {
    // Keep streak updates resilient even if progress rules are not deployed yet.
    console.error('Progress sync failed. Continuing with streak update.', error)
  }

  await updateUserStreak(input.userId, input.completedAt)
}

export async function saveResult(input: {
  challengeId: string
  userId: string
  runtime: number
  memory: number
}) {
  if (!db) {
    throw new Error('Firestore is not configured.')
  }

  const completedAt = new Date().toISOString()
  const resultDoc = doc(db, 'results', `${input.challengeId}_${input.userId}`)
  await setDoc(
    resultDoc,
    {
      challengeId: input.challengeId,
      userId: input.userId,
      runtime: input.runtime,
      memory: input.memory,
      completedAt,
    },
    { merge: true },
  )

  await syncOwnCompletion({
    challengeId: input.challengeId,
    userId: input.userId,
    completedAt,
  })
}

export async function upsertChallenge(input: {
  date?: string
  title: string
  problemLink: string
  playerAId: string
  playerBId: string
}) {
  if (!db) {
    throw new Error('Firestore is not configured.')
  }

  const date = input.date ?? toIsoDate(new Date())
  const challengeDoc = doc(db, 'challenges', date)

  await setDoc(
    challengeDoc,
    {
      date,
      title: input.title,
      problemLink: input.problemLink,
      playerAId: input.playerAId,
      playerBId: input.playerBId,
      updatedAt: new Date().toISOString(),
    },
    { merge: true },
  )
}

function addDays(isoDate: string, offset: number) {
  const date = new Date(`${isoDate}T00:00:00`)
  date.setDate(date.getDate() + offset)
  return toIsoDate(date)
}

export async function scheduleBlind75(input: {
  startDate: string
  playerAId: string
  playerBId: string
}) {
  if (!db) {
    throw new Error('Firestore is not configured.')
  }

  if (!input.startDate) {
    throw new Error('Start date is required.')
  }

  const firestore = db
  const batch = writeBatch(firestore)

  blind75Problems.forEach((problem, index) => {
    const date = addDays(input.startDate, index)
    const challengeDoc = doc(firestore, 'challenges', date)

    batch.set(
      challengeDoc,
      {
        date,
        title: problem.title,
        problemLink: problem.problemLink,
        playerAId: input.playerAId,
        playerBId: input.playerBId,
        source: 'blind75',
        sequence: index + 1,
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    )
  })

  await batch.commit()
}

export async function upsertSignedInUser(user: AuthUser) {
  if (!db) {
    throw new Error('Firestore is not configured.')
  }

  const fallbackName = user.email?.split('@')[0] || 'Player'
  const displayName = user.displayName?.trim() || fallbackName

  const avatar =
    displayName
      .split(' ')
      .map((part) => part[0]?.toUpperCase())
      .filter(Boolean)
      .slice(0, 2)
      .join('') || 'P'

  await setDoc(
    doc(db, 'users', user.uid),
    {
      uid: user.uid,
      name: displayName,
      email: user.email ?? '',
      avatar,
      updatedAt: new Date().toISOString(),
    },
    { merge: true },
  )
}

export function subscribeActiveLearningPath(
  onPath: (path: LearningPath | null) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  if (!db) {
    onPath(null)
    return () => undefined
  }

  const activePathDoc = doc(db, 'learningPaths', ACTIVE_PATH_ID)
  return onSnapshot(
    activePathDoc,
    (snapshot) => {
      if (!snapshot.exists()) {
        onPath(null)
        return
      }
      onPath(toLearningPath(snapshot.id, snapshot.data() as Record<string, unknown>))
    },
    (error) => {
      onPath(null)
      onError?.(error)
    },
  )
}

export function subscribePathProblems(
  pathId: string,
  onProblems: (problems: PathProblem[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  if (!db || !pathId) {
    onProblems([])
    return () => undefined
  }

  const problemsQuery = query(
    collection(db, 'pathProblems'),
    where('pathId', '==', pathId),
  )

  return onSnapshot(
    problemsQuery,
    (snapshot) => {
      const problems = snapshot.docs
        .map((item) => toPathProblem(item.id, item.data() as Record<string, unknown>))
        .filter((item): item is PathProblem => Boolean(item))
        .sort((left, right) => left.index - right.index)
      onProblems(problems)
    },
    (error) => {
      onProblems([])
      onError?.(error)
    },
  )
}

export function subscribePathProgress(
  pathId: string,
  onProgress: (progress: PathProgress[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  if (!db || !pathId) {
    onProgress([])
    return () => undefined
  }

  const pathProgressQuery = query(collection(db, 'pathProgress'), where('pathId', '==', pathId))
  return onSnapshot(
    pathProgressQuery,
    (snapshot) => {
      const allProgress = snapshot.docs
        .map((item) => toPathProgress(item.id, item.data() as Record<string, unknown>))
        .filter((item): item is PathProgress => Boolean(item))

      const filteredProgress =
        allowedUids.length > 0
          ? allProgress.filter((entry) => allowedUids.includes(entry.userId))
          : allProgress

      onProgress(filteredProgress)
    },
    (error) => {
      onProgress([])
      onError?.(error)
    },
  )
}

export function subscribePathSubmissions(
  pathId: string,
  count: number,
  onSubmissions: (submissions: PathSubmission[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  if (!db || !pathId) {
    onSubmissions([])
    return () => undefined
  }

  const submissionsQuery = query(
    collection(db, 'pathSubmissions'),
    where('pathId', '==', pathId),
  )

  return onSnapshot(
    submissionsQuery,
    (snapshot) => {
      const submissions = snapshot.docs
        .map((item) => toPathSubmission(item.id, item.data() as Record<string, unknown>))
        .filter((item): item is PathSubmission => Boolean(item))
        .sort((left, right) => right.submittedAt.localeCompare(left.submittedAt))
        .slice(0, count)
      onSubmissions(submissions)
    },
    (error) => {
      onSubmissions([])
      onError?.(error)
    },
  )
}

export async function seedBlind75LearningPath() {
  if (!db) {
    throw new Error('Firestore is not configured.')
  }

  const firestore = db
  const batch = writeBatch(firestore)
  const learningPathDoc = doc(firestore, 'learningPaths', ACTIVE_PATH_ID)
  batch.set(
    learningPathDoc,
    {
      name: 'Blind 75',
      description: 'Curated 75-problem roadmap with competitive scoring.',
      isActive: true,
      totalProblems: blind75Problems.length,
      updatedAt: new Date().toISOString(),
    },
    { merge: true },
  )

  blind75Problems.forEach((problem, index) => {
    const docId = `${ACTIVE_PATH_ID}_${String(index + 1).padStart(3, '0')}`
    const problemDoc = doc(firestore, 'pathProblems', docId)
    batch.set(
      problemDoc,
      {
        pathId: ACTIVE_PATH_ID,
        index: index + 1,
        title: problem.title,
        problemLink: problem.problemLink,
        difficulty: problem.difficulty,
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    )
  })

  await batch.commit()
}

export async function submitPathProblemCompletion(input: {
  pathId: string
  problem: PathProblem
  userId: string
  runtime: number
  memory: number
}) {
  if (!db) {
    throw new Error('Firestore is not configured.')
  }

  const submittedAt = new Date().toISOString()
  const completionDate = toIsoDate(new Date(submittedAt))
  const submissionId = `${input.pathId}_${String(input.problem.index).padStart(3, '0')}_${input.userId}`
  const submissionDoc = doc(db, 'pathSubmissions', submissionId)
  const progressDoc = doc(db, 'pathProgress', `${input.userId}_${input.pathId}`)

  return runTransaction(db, async (tx) => {
    const existingSubmission = await tx.get(submissionDoc)
    if (existingSubmission.exists()) {
      throw new Error('You already submitted this problem.')
    }

    const progressSnapshot = await tx.get(progressDoc)
    const progressData = progressSnapshot.exists()
      ? (progressSnapshot.data() as Record<string, unknown>)
      : {}

    const currentIndex = typeof progressData.currentIndex === 'number' ? progressData.currentIndex : 1
    const completedCount = typeof progressData.completedCount === 'number' ? progressData.completedCount : 0
    const score = typeof progressData.score === 'number' ? progressData.score : 0
    const streak = typeof progressData.streak === 'number' ? progressData.streak : 0
    const lastCompletedDate =
      typeof progressData.lastCompletedDate === 'string' ? progressData.lastCompletedDate : null

    const previousDate = new Date(`${completionDate}T00:00:00`)
    previousDate.setDate(previousDate.getDate() - 1)
    const nextStreak =
      lastCompletedDate === completionDate
        ? streak
        : lastCompletedDate === toIsoDate(previousDate)
          ? streak + 1
          : 1

    const basePoints = DIFFICULTY_POINTS[input.problem.difficulty]
    const bonus = streakBonus(nextStreak)
    const pointsAwarded = basePoints + bonus

    tx.set(
      submissionDoc,
      {
        pathId: input.pathId,
        userId: input.userId,
        problemIndex: input.problem.index,
        problemId: input.problem.id,
        difficulty: input.problem.difficulty,
        runtime: input.runtime,
        memory: input.memory,
        pointsAwarded,
        submittedAt,
      },
      { merge: true },
    )

    tx.set(
      progressDoc,
      {
        pathId: input.pathId,
        userId: input.userId,
        currentIndex: Math.max(currentIndex, input.problem.index + 1),
        completedCount: completedCount + 1,
        score: score + pointsAwarded,
        streak: nextStreak,
        lastCompletedDate: completionDate,
        updatedAt: submittedAt,
      },
      { merge: true },
    )

    return { pointsAwarded }
  })
}

function buildPathCommentThreadId(pathId: string, problemIndex: number) {
  return `${pathId}_${String(problemIndex).padStart(3, '0')}`
}

export function subscribePathProblemComments(
  pathId: string,
  problemIndex: number,
  onComments: (comments: PathComment[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  if (!db || !pathId || !problemIndex) {
    onComments([])
    return () => undefined
  }

  const threadId = buildPathCommentThreadId(pathId, problemIndex)
  const commentsQuery = query(
    collection(db, 'pathComments', threadId, 'messages'),
    orderBy('createdAt', 'asc'),
  )

  return onSnapshot(
    commentsQuery,
    (snapshot) => {
      const comments = snapshot.docs
        .map((item) => toPathComment(item.id, item.data() as Record<string, unknown>))
        .filter((item): item is PathComment => Boolean(item))
      onComments(comments)
    },
    (error) => {
      onComments([])
      onError?.(error)
    },
  )
}

export async function addPathProblemComment(input: {
  pathId: string
  problemIndex: number
  userId: string
  text: string
}) {
  if (!db) {
    throw new Error('Firestore is not configured.')
  }

  const text = input.text.trim()
  if (!text) {
    throw new Error('Comment text is required.')
  }

  const threadId = buildPathCommentThreadId(input.pathId, input.problemIndex)
  const commentDoc = doc(collection(db, 'pathComments', threadId, 'messages'))
  await setDoc(commentDoc, {
    pathId: input.pathId,
    problemIndex: input.problemIndex,
    userId: input.userId,
    text,
    createdAt: new Date().toISOString(),
  })
}

export function subscribeRecentChallenges(
  count: number,
  onChallenges: (challenges: Challenge[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  if (!db) {
    onChallenges([])
    return () => undefined
  }

  const recentChallengesQuery = query(collection(db, 'challenges'), orderBy('date', 'desc'), limit(count))

  return onSnapshot(
    recentChallengesQuery,
    (snapshot) => {
      const challenges = snapshot.docs
        .map((item) => toChallenge(item.id, item.data() as Record<string, unknown>))
        .filter((item): item is Challenge => Boolean(item))
      onChallenges(challenges)
    },
    (error) => {
      onChallenges([])
      onError?.(error)
    },
  )
}

export function subscribeResultsForChallengeIds(
  challengeIds: string[],
  userId: string,
  onResults: (results: Result[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  if (!db || challengeIds.length === 0 || !userId) {
    onResults([])
    return () => undefined
  }

  const ids = challengeIds.slice(0, 10)
  const resultsQuery = query(
    collection(db, 'results'),
    where('challengeId', 'in', ids),
    where('userId', '==', userId),
  )

  return onSnapshot(
    resultsQuery,
    (snapshot) => {
      const allResults = snapshot.docs
        .map((item) => toResult(item.id, item.data() as Record<string, unknown>))
        .filter((item): item is Result => Boolean(item))

      const filteredResults =
        allowedUids.length > 0
          ? allResults.filter((result) => allowedUids.includes(result.userId))
          : allResults

      onResults(filteredResults)
    },
    (error) => {
      onResults([])
      onError?.(error)
    },
  )
}
