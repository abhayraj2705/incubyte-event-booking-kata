import { z } from 'zod'

// Same rules and messages as the backend's auth.schemas.ts.
const email = z.string().trim().pipe(z.email('Email must be a valid email address'))

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email,
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
