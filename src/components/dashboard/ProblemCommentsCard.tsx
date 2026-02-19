import { MessageSquare, Send } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { PathComment, User } from '../../lib/types'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Input } from '../ui/Input'

type ProblemCommentsCardProps = {
  users: User[]
  comments: PathComment[]
  currentUserId: string
  isSending: boolean
  onSendComment: (text: string) => Promise<void>
}

function shortTime(isoDateTime: string) {
  return new Date(isoDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function ProblemCommentsCard({
  users,
  comments,
  currentUserId,
  isSending,
  onSendComment,
}: ProblemCommentsCardProps) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const userById = useMemo(() => new Map(users.map((user) => [user.uid, user])), [users])

  const handleSend = async () => {
    const value = text.trim()
    if (!value) {
      setError('Write a message first.')
      return
    }
    setError('')
    try {
      await onSendComment(value)
      setText('')
    } catch {
      setError('Failed to send comment.')
    }
  }

  return (
    <Card className="space-y-4 md:col-span-2">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-accent-soft" />
        <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Problem Comments</p>
      </div>

      <div className="max-h-44 space-y-2 overflow-auto rounded-lg border border-zinc-800 bg-zinc-900/20 p-3">
        {comments.length === 0 ? (
          <p className="text-sm text-zinc-500">No comments yet. Start the discussion.</p>
        ) : (
          comments.map((comment) => {
            const author = userById.get(comment.userId)?.name ?? 'Player'
            const isSelf = comment.userId === currentUserId
            return (
              <div key={comment.id} className="space-y-0.5">
                <p className="text-xs text-zinc-500">
                  {isSelf ? 'You' : author} • {shortTime(comment.createdAt)}
                </p>
                <p className={`text-sm ${isSelf ? 'text-zinc-100' : 'text-zinc-300'}`}>{comment.text}</p>
              </div>
            )
          })
        )}
      </div>

      <div className="flex gap-2">
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Share hint, edge case, or approach..."
        />
        <Button onClick={handleSend} disabled={isSending} className="shrink-0">
          <Send className="h-4 w-4" />
        </Button>
      </div>
      {error && <p className="text-sm text-red-300">{error}</p>}
    </Card>
  )
}
