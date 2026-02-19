import type { Challenge, Result, User } from './types'

export const users: User[] = [
  {
    uid: 'player-1',
    name: 'Player 1',
    avatar: 'P1',
    streak: 12,
  },
  {
    uid: 'player-2',
    name: 'Player 2',
    avatar: 'P2',
    streak: 9,
  },
]

const today = new Date()

export const challenge: Challenge = {
  id: 'challenge-today',
  date: today.toISOString().slice(0, 10),
  title: '167. Two Sum II - Input Array Is Sorted',
  problemLink: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
  playerAId: 'player-1',
  playerBId: 'player-2',
}

export const resultsOneComplete: Result[] = [
  {
    id: 'challenge-today_player-1',
    userId: 'player-1',
    challengeId: challenge.id,
    runtime: 52,
    memory: 44.1,
    completedAt: new Date(today.setHours(today.getHours() - 1)).toISOString(),
  },
]

export const resultsBothComplete: Result[] = [
  ...resultsOneComplete,
  {
    id: 'challenge-today_player-2',
    userId: 'player-2',
    challengeId: challenge.id,
    runtime: 62,
    memory: 46.0,
    completedAt: new Date().toISOString(),
  },
]
