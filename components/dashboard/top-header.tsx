'use client'

import Link from 'next/link'
import { LogIn, User } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { ThemeToggle } from './theme-toggle'

interface TopHeaderProps {
  masteryPercent?: number
}

export function TopHeader({ masteryPercent = 0 }: TopHeaderProps) {
  const { data: session, status } = useSession()

  return (
    <header className='flex h-14 shrink-0 items-center gap-4 border-b border-border px-4 md:px-6'>
      <div className='ml-auto flex items-center gap-4'>
        <div className='hidden items-center gap-3 sm:flex'>
          <div
            role='progressbar'
            aria-valuenow={masteryPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label='Stack mastery'
            className='h-1.5 w-32 overflow-hidden rounded-full bg-secondary md:w-44'
          >
            <div
              className='h-full rounded-full bg-gradient-to-r from-success via-info to-ai transition-all duration-300'
              style={{ width: `${masteryPercent}%` }}
            />
          </div>
          <p className='whitespace-nowrap text-xs text-muted-foreground'>
            <span className='font-mono font-medium text-foreground'>
              {masteryPercent}%
            </span>{' '}
            Stack Mastered
          </p>
        </div>

        <ThemeToggle />

        {status !== 'loading' &&
          (session?.user ? (
            <Link
              href='/profile'
              className='inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:border-indigo-500/50 hover:text-indigo-400 transition-colors'
            >
              {session.user.image ? (
                <img
                  src={session.user.image}
                  alt={session.user.name ?? 'Профиль'}
                  className='size-4 rounded-full object-cover'
                />
              ) : (
                <User className='size-3.5 text-indigo-400' />
              )}
              <span className='hidden sm:inline max-w-28 truncate'>
                {session.user.name || 'Профиль'}
              </span>
            </Link>
          ) : (
            <Link
              href='/login'
              className='inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white transition-colors'
            >
              <LogIn className='size-3.5' />
              <span>Войти</span>
            </Link>
          ))}
      </div>
    </header>
  )
}
