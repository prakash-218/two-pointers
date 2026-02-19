import { Clock3, ExternalLink, Flag } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { PathProblem } from '../../lib/types'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Input } from '../ui/Input'

type Phase = 'pending' | 'focus' | 'input'

type DailyChallengeCardProps = {
  problem: PathProblem
  pathName: string
  currentStep: number
  totalSteps: number
  alreadySubmitted: boolean
  isSubmitting: boolean
  onSubmitResult: (input: { runtime: number; memory: number }) => Promise<void>
}

function formatElapsed(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function DailyChallengeCard({
  problem,
  pathName,
  currentStep,
  totalSteps,
  alreadySubmitted,
  isSubmitting,
  onSubmitResult,
}: DailyChallengeCardProps) {
  const [phase, setPhase] = useState<Phase>('pending')
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [runtime, setRuntime] = useState('')
  const [memory, setMemory] = useState('')
  const [submitted, setSubmitted] = useState(alreadySubmitted)
  const [error, setError] = useState('')

  useEffect(() => {
    setSubmitted(alreadySubmitted)
  }, [alreadySubmitted])

  useEffect(() => {
    if (phase !== 'focus') return

    const interval = window.setInterval(() => {
      setElapsedSeconds((current) => current + 1)
    }, 1000)

    return () => window.clearInterval(interval)
  }, [phase])

  const stepLabel = useMemo(() => `Step ${currentStep}/${totalSteps}`, [currentStep, totalSteps])

  const handleSubmit = async () => {
    if (!runtime || !memory) {
      setError('Runtime and memory are required.')
      return
    }

    setError('')

    try {
      await onSubmitResult({
        runtime: Number(runtime),
        memory: Number(memory),
      })
      setSubmitted(true)
    } catch {
      setError('Failed to submit result. Check Firestore rules and challenge participants.')
    }
  }

  return (
    <Card className="h-full space-y-5 md:col-span-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">{pathName}</p>
          <h2 className="mt-1 text-xl font-semibold text-zinc-100">Current Problem</h2>
        </div>
        <span className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-400">
          {stepLabel}
        </span>
      </div>

      {phase === 'pending' && (
        <div className="space-y-4">
          {submitted ? (
            <p className="inline-flex items-center gap-2 text-sm text-zinc-400">
              <Flag className="h-4 w-4 text-accent-soft" />
              You already submitted today. Waiting for your opponent.
            </p>
          ) : (
            <>
              <p className="text-sm text-zinc-400">Begin together. Timer starts when you enter focus mode.</p>
              <Button onClick={() => setPhase('focus')} className="w-full sm:w-auto">
                Start Problem
              </Button>
            </>
          )}
        </div>
      )}

      {phase === 'focus' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-zinc-200">
            <Clock3 className="h-4 w-4 text-zinc-400" />
            <span className="font-mono text-lg">{formatElapsed(elapsedSeconds)}</span>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">Problem</p>
            <a
              href={problem.problemLink}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-2 text-sm text-zinc-100 hover:text-zinc-300"
            >
              {problem.title}
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
          <Button variant="secondary" onClick={() => setPhase('input')} className="w-full sm:w-auto">
            I&apos;m Done
          </Button>
        </div>
      )}

      {phase === 'input' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-xs uppercase tracking-[0.12em] text-zinc-500">Runtime (ms)</span>
              <Input
                value={runtime}
                onChange={(event) => setRuntime(event.target.value)}
                inputMode="numeric"
                placeholder="52"
                disabled={submitted}
              />
            </label>
            <label className="space-y-2">
              <span className="text-xs uppercase tracking-[0.12em] text-zinc-500">Memory (MB)</span>
              <Input
                value={memory}
                onChange={(event) => setMemory(event.target.value)}
                inputMode="decimal"
                placeholder="44.1"
                disabled={submitted}
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={handleSubmit} disabled={submitted || isSubmitting}>
              {submitted ? 'Submitted' : 'Submit Result'}
            </Button>
            {submitted && (
              <p className="inline-flex items-center gap-2 text-sm text-zinc-400">
                <Flag className="h-4 w-4 text-accent-soft" />
                Saved. Waiting for your opponent.
              </p>
            )}
          </div>
          {error && <p className="text-sm text-red-300">{error}</p>}
        </div>
      )}
    </Card>
  )
}
