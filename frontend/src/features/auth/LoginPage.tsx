import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Loader2Icon, LockIcon, MailIcon } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { ErrorAlert } from '@/components/feedback/ErrorAlert'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '../../lib/apiError'
import { useAuth } from './useAuth'
import { AuthCard } from './AuthCard'
import { loginSchema, type LoginValues } from './schemas'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [apiError, setApiError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  // RequireAuth records the page the visitor wanted; go back there after logging in.
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const onSubmit = handleSubmit(async (values) => {
    setApiError(null)
    try {
      await login(values)
      navigate(from, { replace: true })
    } catch (error) {
      setApiError(getErrorMessage(error))
    }
  })

  return (
    <AuthCard
      title="Log in to your account"
      description="Welcome back! Enter your details to find and book events."
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-medium text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <ErrorAlert message={apiError} />
        <FormField label="Email" type="email" icon={MailIcon} placeholder="you@example.com" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <FormField
          label="Password"
          type="password"
          icon={LockIcon}
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" size="lg" className="h-10 w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2Icon className="animate-spin" aria-hidden="true" />}
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </AuthCard>
  )
}
