'use client'

import { Suspense, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isRegistered = searchParams.get('registered')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (res?.error) {
        setError('Неверный email или пароль')
      } else {
        router.push('/')
        router.refresh()
      }
    } catch {
      setError('Произошла ошибка при входе')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-6 shadow-lg'>
      <div className='space-y-2 text-center'>
        <h1 className='text-2xl font-bold tracking-tight'>Добро пожаловать</h1>
        <p className='text-sm text-muted-foreground'>
          Войдите в свой аккаунт для продолжения
        </p>
      </div>

      {isRegistered && (
        <div className='rounded-md bg-emerald-500/15 p-3 text-sm text-emerald-600 dark:text-emerald-400'>
          Регистрация прошла успешно! Теперь войдите в аккаунт.
        </div>
      )}

      {error && (
        <div className='rounded-md bg-destructive/15 p-3 text-sm text-destructive'>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className='space-y-4'>
        <div>
          <label className='block text-sm font-medium mb-1'>Email</label>
          <input
            type='email'
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring'
            placeholder='alex@example.com'
          />
        </div>

        <div>
          <label className='block text-sm font-medium mb-1'>Пароль</label>
          <input
            type='password'
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring'
            placeholder='••••••••'
          />
        </div>

        <button
          type='submit'
          disabled={loading}
          className='w-full rounded-md bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors'
        >
          {loading ? 'Вход...' : 'Войти'}
        </button>
      </form>

      <div className='relative my-4'>
        <div className='absolute inset-0 flex items-center'>
          <span className='w-full border-t border-border' />
        </div>
        <div className='relative flex justify-center text-xs uppercase'>
          <span className='bg-card px-2 text-muted-foreground'>
            Или войти через
          </span>
        </div>
      </div>

      <div className='grid grid-cols-2 gap-3'>
        <button
          type='button'
          onClick={() => signIn('github', { callbackUrl: '/' })}
          className='flex items-center justify-center rounded-md border border-input bg-background py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors'
        >
          GitHub
        </button>
        <button
          type='button'
          onClick={() => signIn('google', { callbackUrl: '/' })}
          className='flex items-center justify-center rounded-md border border-input bg-background py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors'
        >
          Google
        </button>
      </div>

      <p className='text-center text-sm text-muted-foreground'>
        Нет аккаунта?{' '}
        <Link
          href='/register'
          className='font-medium text-primary underline underline-offset-4'
        >
          Зарегистрироваться
        </Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className='flex min-h-screen items-center justify-center bg-background p-4'>
      <Suspense
        fallback={
          <div className='text-sm text-muted-foreground'>Загрузка...</div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  )
}
