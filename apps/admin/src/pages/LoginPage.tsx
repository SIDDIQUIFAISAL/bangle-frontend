import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeOffIcon, LockKeyholeIcon, TriangleAlertIcon } from 'lucide-react'
import type { z } from 'zod'
import { adminLoginSchema } from '@maison-ora/shared'
import { ApiError } from '@/lib/api'
import { meQuery, useLogin } from '@/features/auth/auth'
import { BrandMark } from '@/components/brand-mark'
import { FullPageLoader } from '@/components/full-page-state'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'

type LoginForm = z.input<typeof adminLoginSchema>
type LoginValues = z.output<typeof adminLoginSchema>

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const me = useQuery(meQuery)
  const login = useLogin()
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<LoginForm, unknown, LoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  })
  const { errors } = form.formState

  useEffect(() => {
    document.title = 'Sign in · Maison Ora Admin'
  }, [])

  if (me.isPending) return <FullPageLoader />
  if (me.data) return <Navigate to={from} replace />

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    login.mutate(values, {
      onSuccess: () => navigate(from, { replace: true }),
      onError: (error) => {
        if (error instanceof ApiError && error.fields) {
          for (const [field, message] of Object.entries(error.fields)) {
            if (field === 'email' || field === 'password') form.setError(field, { message })
          }
        }
        setFormError(error.message)
        form.setValue('password', '')
        form.setFocus('password')
      },
    })
  })

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <BrandMark className="text-lg" />
        <div className="max-w-md space-y-3">
          <p className="text-3xl font-semibold leading-tight">Everything behind the store, in one calm place.</p>
          <p className="text-primary-foreground/70">Products, stock and orders for Maison Ora.</p>
        </div>
        <p className="text-xs text-primary-foreground/50">Staff only. Every sign-in is recorded.</p>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm space-y-6">
          <BrandMark className="block text-center text-lg lg:hidden" />
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Sign in to the admin panel</CardTitle>
              <CardDescription>Use the email and password your store owner set up for you.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmit} noValidate>
                <FieldGroup>
                  {formError && (
                    <Alert variant="destructive" aria-live="assertive">
                      <TriangleAlertIcon />
                      <AlertTitle>Couldn't sign you in</AlertTitle>
                      <AlertDescription>{formError}</AlertDescription>
                    </Alert>
                  )}

                  <Field data-invalid={!!errors.email}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      autoComplete="username"
                      inputMode="email"
                      autoFocus
                      aria-invalid={!!errors.email}
                      {...form.register('email')}
                    />
                    <FieldError errors={[errors.email]} />
                  </Field>

                  <Field data-invalid={!!errors.password}>
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        className="pr-10"
                        aria-invalid={!!errors.password}
                        {...form.register('password')}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                      >
                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                      </Button>
                    </div>
                    <FieldError errors={[errors.password]} />
                  </Field>

                  <Button type="submit" size="lg" className="w-full" disabled={login.isPending}>
                    {login.isPending ? <Spinner /> : <LockKeyholeIcon />}
                    {login.isPending ? 'Signing in…' : 'Sign in'}
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>
          <p className="text-center text-xs text-muted-foreground">
            Forgot your password? Ask the store owner to reset it.
          </p>
        </div>
      </main>
    </div>
  )
}
