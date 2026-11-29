import { z } from 'zod'

export const userFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  role: z.enum(['admin', 'analyst', 'editor', 'viewer']),
  status: z.enum(['active', 'inactive', 'pending']),
  company: z.string().trim().max(80).optional(),
})

export type UserFormValues = z.infer<typeof userFormSchema>
