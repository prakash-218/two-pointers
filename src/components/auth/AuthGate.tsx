import { LogIn, LogOut, ShieldAlert } from 'lucide-react'
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { allowedUids, auth, googleProvider, hasFirebaseConfig } from '../../lib/firebase'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

type AuthGateProps = {
  children: ReactNode
}

type ViewState = 'loading' | 'signed-out' | 'authorized' | 'unauthorized' | 'misconfigured'

export function AuthGate({ children }: AuthGateProps) {
  const isConfigured = hasFirebaseConfig && Boolean(auth)
  const [user, setUser] = useState<User | null>(null)
  const [viewState, setViewState] = useState<ViewState>(isConfigured ? 'loading' : 'misconfigured')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const isAllowedUser = useMemo(() => {
    return user ? allowedUids.includes(user.uid) : false
  }, [user])

  useEffect(() => {
    if (!isConfigured || !auth) {
      return
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setErrorMessage(null)
      setUser(nextUser)

      if (!nextUser) {
        setViewState('signed-out')
        return
      }

      setViewState(allowedUids.includes(nextUser.uid) ? 'authorized' : 'unauthorized')
    })

    return unsubscribe
  }, [isConfigured])

  const handleSignIn = async () => {
    if (!auth) return
    try {
      setErrorMessage(null)
      await signInWithPopup(auth, googleProvider)
    } catch (error) {
      setErrorMessage('Sign-in failed. Please try again.')
      console.error(error)
    }
  }

  const handleSignOut = async () => {
    if (!auth) return
    await signOut(auth)
  }

  if (viewState === 'authorized' && isAllowedUser) {
    return <>{children}</>
  }

  if (viewState === 'loading') {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas p-4">
        <p className="text-sm text-zinc-400">Checking session...</p>
      </main>
    )
  }

  if (viewState === 'misconfigured') {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas p-4">
        <Card className="w-full max-w-md space-y-3 text-center">
          <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Auth Setup Required</p>
          <h1 className="text-xl font-semibold text-zinc-100">Firebase config is missing</h1>
          <p className="text-sm text-zinc-400">
            Add your Firebase keys in a local `.env` file before signing in.
          </p>
        </Card>
      </main>
    )
  }

  if (viewState === 'unauthorized') {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas p-4">
        <Card className="w-full max-w-md space-y-4">
          <div className="flex items-center gap-2 text-zinc-300">
            <ShieldAlert className="h-4 w-4 text-accent-soft" />
            <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Restricted Access</p>
          </div>
          <h1 className="text-xl font-semibold text-zinc-100">This dashboard is private</h1>
          <p className="text-sm text-zinc-400">
            Signed in as {user?.email ?? user?.uid}. Your account is not in the allowed UID list.
          </p>
          <Button variant="secondary" onClick={handleSignOut} className="w-full">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </Card>
      </main>
    )
  }

  return (
    <main className="grid min-h-screen place-items-center bg-canvas p-4">
      <Card className="w-full max-w-md space-y-5 text-center">
        <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Two Pointers</p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">Sign in to continue</h1>
        <p className="text-sm text-zinc-400">
          Private head-to-head workspace for two specific accounts.
        </p>
        <Button onClick={handleSignIn} className="w-full">
          <LogIn className="mr-2 h-4 w-4" />
          Sign In with Google
        </Button>
        {errorMessage && <p className="text-sm text-red-300">{errorMessage}</p>}
      </Card>
    </main>
  )
}
