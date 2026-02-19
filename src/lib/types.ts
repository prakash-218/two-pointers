export type User = {
  uid: string
  name: string
  email?: string
  avatar: string
  streak: number
}

export type ProblemDifficulty = 'easy' | 'medium' | 'hard'

export type Challenge = {
  id: string
  date: string
  problemLink: string
  title: string
  playerAId: string
  playerBId: string
}

export type Result = {
  id: string
  userId: string
  challengeId: string
  runtime: number
  memory: number
  completedAt: string
}

export type Progress = {
  id: string
  userId: string
  challengeId: string
  completedAt: string
}

export type LearningPath = {
  id: string
  name: string
  description: string
  isActive: boolean
  totalProblems: number
}

export type PathProblem = {
  id: string
  pathId: string
  index: number
  title: string
  problemLink: string
  difficulty: ProblemDifficulty
}

export type PathProgress = {
  id: string
  userId: string
  pathId: string
  currentIndex: number
  completedCount: number
  score: number
  streak: number
  lastCompletedDate?: string
  updatedAt: string
}

export type PathSubmission = {
  id: string
  userId: string
  pathId: string
  problemIndex: number
  problemId: string
  difficulty: ProblemDifficulty
  runtime: number
  memory: number
  pointsAwarded: number
  submittedAt: string
}

export type PathComment = {
  id: string
  pathId: string
  problemIndex: number
  userId: string
  text: string
  createdAt: string
}
