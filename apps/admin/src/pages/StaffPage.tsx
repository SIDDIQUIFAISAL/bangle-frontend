import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useController, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRoundIcon, MoreHorizontalIcon, PlusIcon, PowerIcon, ShieldIcon, UserCogIcon } from 'lucide-react'
import { toast } from 'sonner'
import type { z } from 'zod'
import { ADMIN_ROLES, createAdminSchema, resetAdminPasswordSchema, type AdminRole } from '@maison-ora/shared'
import { meQuery, ROLE_LABELS } from '@/features/auth/auth'
import { staffQuery, useStaffMutation, type StaffAccount } from '@/features/people/people'
import { usePageTitle } from '@/layouts/page-title'
import { api, ApiError } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { LoadError, PageHeader } from '@/components/list-parts'
import { PasswordInput } from '@/components/password-input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const ROLE_HELP: Record<AdminRole, string> = {
  OWNER: 'Everything, including staff accounts.',
  MANAGER: 'Products, orders, customers and messages.',
  STAFF: 'Handles orders and messages; can view products.',
}

export function StaffPage() {
  usePageTitle('Staff')
  const { data: me } = useQuery(meQuery)
  const staff = useQuery(staffQuery)
  const [creating, setCreating] = useState(false)
  const [resetting, setResetting] = useState<StaffAccount | null>(null)
  const [switchingOff, setSwitchingOff] = useState<StaffAccount | null>(null)
  const update = useStaffMutation(({ id, ...body }: { id: string; role?: AdminRole; isActive?: boolean }) =>
    api<StaffAccount>(`/admin/admins/${id}`, { method: 'PATCH', body }),
  )

  const change = (account: StaffAccount, body: { role?: AdminRole; isActive?: boolean }, done: string) =>
    update.mutate(
      { id: account.id, ...body },
      {
        onSuccess: () => toast.success(done),
        onError: (e) => toast.error(e.message),
        onSettled: () => setSwitchingOff(null),
      },
    )

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        title="Staff"
        description="Who can sign in to this admin panel, and what they can do."
        actions={
          <Button onClick={() => setCreating(true)}>
            <PlusIcon /> Add a person
          </Button>
        }
      />

      {staff.error ? (
        <LoadError what="staff" error={staff.error} />
      ) : !staff.data ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Person</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="hidden md:table-cell">Last sign-in</TableHead>
                <TableHead className="w-12 pr-4">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.data.map((a) => {
                const isMe = a.id === me?.id
                return (
                  <TableRow key={a.id} className={a.isActive ? undefined : 'opacity-60'}>
                    <TableCell className="max-w-0 pl-4">
                      <p className="truncate font-medium">
                        {a.name}
                        {isMe && <span className="font-normal text-muted-foreground"> (you)</span>}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{a.email}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant={a.role === 'OWNER' ? 'default' : 'secondary'}>{ROLE_LABELS[a.role]}</Badge>
                        {!a.isActive && <Badge variant="outline">Switched off</Badge>}
                        {a.isLocked && <Badge variant="destructive">Locked</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{a.lastLoginAt ? formatDateTime(a.lastLoginAt) : 'Never'}</TableCell>
                    <TableCell className="pr-4 text-right">
                      {!isMe && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${a.name}`}>
                              <MoreHorizontalIcon />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuLabel>Role</DropdownMenuLabel>
                            <DropdownMenuRadioGroup
                              value={a.role}
                              onValueChange={(role) => change(a, { role: role as AdminRole }, `${a.name} is now ${ROLE_LABELS[role as AdminRole].toLowerCase()}.`)}
                            >
                              {ADMIN_ROLES.map((r) => (
                                <DropdownMenuRadioItem key={r} value={r}>
                                  {ROLE_LABELS[r]}
                                </DropdownMenuRadioItem>
                              ))}
                            </DropdownMenuRadioGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onSelect={() => setResetting(a)}>
                              <KeyRoundIcon /> Set a new password
                            </DropdownMenuItem>
                            {a.isActive ? (
                              <DropdownMenuItem variant="destructive" onSelect={() => setSwitchingOff(a)}>
                                <PowerIcon /> Switch off account
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onSelect={() => change(a, { isActive: true }, `${a.name} can sign in again.`)}>
                                <PowerIcon /> Switch account back on
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {ADMIN_ROLES.map((r) => (
          <div key={r} className="flex gap-2 rounded-lg border p-3 text-sm">
            {r === 'OWNER' ? <ShieldIcon className="mt-0.5 size-4 shrink-0" /> : <UserCogIcon className="mt-0.5 size-4 shrink-0" />}
            <div>
              <p className="font-medium">{ROLE_LABELS[r]}</p>
              <p className="text-muted-foreground">{ROLE_HELP[r]}</p>
            </div>
          </div>
        ))}
      </div>

      {creating && <CreateDialog onClose={() => setCreating(false)} />}
      {resetting && <ResetDialog account={resetting} onClose={() => setResetting(null)} />}
      <ConfirmDialog
        open={!!switchingOff}
        onOpenChange={(open) => !open && setSwitchingOff(null)}
        title={`Switch off ${switchingOff?.name ?? ''}'s account?`}
        description="They are signed out straight away and can't sign in until you switch the account back on. Their history stays."
        confirmLabel="Switch off"
        destructive
        pending={update.isPending}
        onConfirm={() => switchingOff && change(switchingOff, { isActive: false }, `${switchingOff.name} can no longer sign in.`)}
      />
    </div>
  )
}

type CreateForm = z.input<typeof createAdminSchema>
type CreateValues = z.output<typeof createAdminSchema>

function CreateDialog({ onClose }: { onClose: () => void }) {
  const form = useForm<CreateForm, unknown, CreateValues>({
    resolver: zodResolver(createAdminSchema),
    defaultValues: { name: '', email: '', role: 'STAFF', password: '' },
  })
  const { errors } = form.formState
  const role = useController({ control: form.control, name: 'role' }).field
  const create = useStaffMutation((body: CreateValues) => api<StaffAccount>('/admin/admins', { method: 'POST', body }))

  const submit = form.handleSubmit((values) =>
    create.mutate(values, {
      onSuccess: (account) => {
        toast.success(`${account.name} can now sign in. Share the password with them privately.`)
        onClose()
      },
      onError: (error) => {
        if (error instanceof ApiError && error.fields) {
          for (const [field, message] of Object.entries(error.fields)) form.setError(field as keyof CreateForm, { message })
        } else toast.error(error.message)
      },
    }),
  )

  return (
    <Dialog open onOpenChange={(open) => !open && !create.isPending && onClose()}>
      <DialogContent>
        <form onSubmit={submit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>Add a person</DialogTitle>
            <DialogDescription>They sign in with this email and password. They can change the password later.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="staff-name">Name</FieldLabel>
              <Input id="staff-name" autoFocus aria-invalid={!!errors.name} {...form.register('name')} />
              <FieldError errors={[errors.name]} />
            </Field>
            <Field data-invalid={!!errors.email}>
              <FieldLabel htmlFor="staff-email">Email</FieldLabel>
              <Input id="staff-email" type="email" autoComplete="off" aria-invalid={!!errors.email} {...form.register('email')} />
              <FieldError errors={[errors.email]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="staff-role">Role</FieldLabel>
              <Select value={role.value} onValueChange={role.onChange}>
                <SelectTrigger id="staff-role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ADMIN_ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>{ROLE_HELP[role.value]}</FieldDescription>
            </Field>
            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor="staff-password">Password</FieldLabel>
              <PasswordInput id="staff-password" autoComplete="new-password" aria-invalid={!!errors.password} {...form.register('password')} />
              <FieldDescription>At least 10 characters with an uppercase letter, a lowercase letter and a number.</FieldDescription>
              <FieldError errors={[errors.password]} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={create.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Spinner />}
              Add person
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type ResetValues = z.output<typeof resetAdminPasswordSchema>

function ResetDialog({ account, onClose }: { account: StaffAccount; onClose: () => void }) {
  const form = useForm<ResetValues>({ resolver: zodResolver(resetAdminPasswordSchema), defaultValues: { password: '' } })
  const reset = useStaffMutation((body: ResetValues) => api<StaffAccount>(`/admin/admins/${account.id}/password`, { method: 'POST', body }))
  const error = form.formState.errors.password

  const submit = form.handleSubmit((values) =>
    reset.mutate(values, {
      onSuccess: () => {
        toast.success(`New password set for ${account.name}. Share it with them privately.`)
        onClose()
      },
      onError: (e) => toast.error(e.message),
    }),
  )

  return (
    <Dialog open onOpenChange={(open) => !open && !reset.isPending && onClose()}>
      <DialogContent>
        <form onSubmit={submit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>New password for {account.name}</DialogTitle>
            <DialogDescription>This also unlocks the account and signs them out on every device.</DialogDescription>
          </DialogHeader>
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="reset-password">New password</FieldLabel>
            <PasswordInput id="reset-password" autoFocus autoComplete="new-password" aria-invalid={!!error} {...form.register('password')} />
            <FieldError errors={[error]} />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={reset.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={reset.isPending}>
              {reset.isPending && <Spinner />}
              Set password
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
