import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2Icon, LockIcon, MailIcon, UserIcon } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { ErrorAlert } from '@/components/feedback/ErrorAlert'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '../../lib/apiError'
import { useAuth } from './useAuth'
import { AuthCard } from './AuthCard'
import { registerSchema, type RegisterValues } from './schemas'

export function RegisterPage() {
  const { register: createAccount } = useAuth()
  const navigate = useNavigate()
  const [apiError, setApiError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setApiError(null)
    try {
      await createAccount(values)
      navigate('/', { replace: true })
    } catch (error) {
      setApiError(getErrorMessage(error))
    }
  })

  return (
    <AuthCard
      title="Create your account"
      description="It takes less than a minute. Start booking right away."
      footer={
        <>
          Already registered?{' '}
          <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <ErrorAlert message={apiError} />
        <FormField label="Name" icon={UserIcon} placeholder="Your full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <FormField label="Email" type="email" icon={MailIcon} placeholder="you@example.com" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <FormField
          label="Password"
          type="password"
          icon={LockIcon}
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" size="lg" className="h-10 w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2Icon className="animate-spin" aria-hidden="true" />}
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthCard>
  )
}
