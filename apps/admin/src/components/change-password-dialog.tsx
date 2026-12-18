import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { z } from 'zod'
import { changeOwnPasswordSchema } from '@maison-ora/shared'
import { api, ApiError } from '@/lib/api'
import { PasswordInput } from '@/components/password-input'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'

type Values = z.output<typeof changeOwnPasswordSchema>

export function ChangePasswordDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const form = useForm<Values>({ resolver: zodResolver(changeOwnPasswordSchema), defaultValues: { currentPassword: '', newPassword: '' } })
  const { errors } = form.formState
  const change = useMutation({ mutationFn: (body: Values) => api<void>('/admin/auth/password', { method: 'POST', body }) })

  const close = (next: boolean) => {
    if (change.isPending) return
    if (!next) form.reset()
    onOpenChange(next)
  }

  const submit = form.handleSubmit((values) =>
    change.mutate(values, {
      onSuccess: () => {
        toast.success('Password changed. Other devices have been signed out.')
        form.reset()
        onOpenChange(false)
      },
      onError: (error) => {
        if (error instanceof ApiError && error.fields) {
          for (const [field, message] of Object.entries(error.fields)) form.setError(field as keyof Values, { message })
        } else toast.error(error.message)
      },
    }),
  )

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <form onSubmit={submit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>Change your password</DialogTitle>
            <DialogDescription>You stay signed in here. Any other device you use is signed out.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={!!errors.currentPassword}>
              <FieldLabel htmlFor="current-password">Current password</FieldLabel>
              <PasswordInput id="current-password" autoFocus autoComplete="current-password" aria-invalid={!!errors.currentPassword} {...form.register('currentPassword')} />
              <FieldError errors={[errors.currentPassword]} />
            </Field>
            <Field data-invalid={!!errors.newPassword}>
              <FieldLabel htmlFor="new-password">New password</FieldLabel>
              <PasswordInput id="new-password" autoComplete="new-password" aria-invalid={!!errors.newPassword} {...form.register('newPassword')} />
              <FieldDescription>At least 10 characters with an uppercase letter, a lowercase letter and a number.</FieldDescription>
              <FieldError errors={[errors.newPassword]} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => close(false)} disabled={change.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={change.isPending}>
              {change.isPending && <Spinner />}
              Change password
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
