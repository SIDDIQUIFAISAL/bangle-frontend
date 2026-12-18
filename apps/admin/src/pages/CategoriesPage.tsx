import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useController, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FolderTreeIcon, PencilIcon, PlusIcon, Trash2Icon, TriangleAlertIcon } from 'lucide-react'
import { toast } from 'sonner'
import type { z } from 'zod'
import { DEPARTMENTS, can, categoryInputSchema } from '@maison-ora/shared'
import { api, ApiError } from '@/lib/api'
import { meQuery } from '@/features/auth/auth'
import { categoriesQuery, type Category } from '@/features/products/products'
import { usePageTitle } from '@/layouts/page-title'
import { DEPARTMENT_LABELS } from '@/lib/format'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'

type CategoryForm = z.input<typeof categoryInputSchema>
type CategoryValues = z.output<typeof categoryInputSchema>

export function CategoriesPage() {
  usePageTitle('Categories')
  const { data: me } = useQuery(meQuery)
  const canWrite = !!me && can(me.role, 'products:write')
  const categories = useQuery(categoriesQuery)
  const [editing, setEditing] = useState<Category | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Category | null>(null)
  const queryClient = useQueryClient()

  const remove = useMutation({
    mutationFn: (id: string) => api<void>(`/admin/categories/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categories'] }),
  })

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Categories</h2>
          <p className="text-sm text-muted-foreground">How products are grouped in each department of the store.</p>
        </div>
        {canWrite && <Button onClick={() => setEditing('new')}><PlusIcon /> New category</Button>}
      </div>

      {categories.error ? (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>Couldn't load categories</AlertTitle>
          <AlertDescription>{categories.error.message}</AlertDescription>
        </Alert>
      ) : !categories.data ? (
        <Skeleton className="h-64 w-full" />
      ) : categories.data.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><FolderTreeIcon /></EmptyMedia>
            <EmptyTitle>No categories yet</EmptyTitle>
            <EmptyDescription>Create categories like Sarees or Necklaces to group products.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        DEPARTMENTS.map((department) => {
          const rows = categories.data.filter((c) => c.department === department)
          if (rows.length === 0) return null
          return (
            <Card key={department} className="gap-0 py-0">
              <CardHeader className="border-b py-4"><CardTitle>{DEPARTMENT_LABELS[department]}</CardTitle></CardHeader>
              <CardContent className="px-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-6">Name</TableHead>
                      <TableHead className="text-right">Products</TableHead>
                      <TableHead className="hidden sm:table-cell">Shown in store</TableHead>
                      <TableHead className="w-24 pr-6"><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="pl-6 font-medium">{category.name}</TableCell>
                        <TableCell className="text-right tabular-nums">{category.productCount}</TableCell>
                        <TableCell className="hidden sm:table-cell">
                          {category.isActive ? <Badge variant="secondary">Shown</Badge> : <Badge variant="outline">Hidden</Badge>}
                        </TableCell>
                        <TableCell className="pr-6">
                          {canWrite && (
                            <div className="flex justify-end gap-1">
                              <Button variant="ghost" size="icon-sm" onClick={() => setEditing(category)} aria-label={`Edit ${category.name}`}><PencilIcon /></Button>
                              <Button variant="ghost" size="icon-sm" onClick={() => setDeleting(category)} aria-label={`Delete ${category.name}`}><Trash2Icon /></Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )
        })
      )}

      {editing && <CategoryDialog category={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? 'category'}?`}
        description={
          deleting && deleting.productCount > 0
            ? `It still has ${deleting.productCount} product${deleting.productCount === 1 ? '' : 's'}. Move them to another category first, or edit the category and hide it instead.`
            : 'This can’t be undone.'
        }
        confirmLabel="Delete category"
        destructive
        pending={remove.isPending}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => { toast.success(`${deleting.name} was deleted.`); setDeleting(null) },
            onError: (e) => { toast.error(e.message); setDeleting(null) },
          })
        }
      />
    </div>
  )
}

function CategoryDialog({ category, onClose }: { category: Category | null; onClose: () => void }) {
  const queryClient = useQueryClient()
  const form = useForm<CategoryForm, unknown, CategoryValues>({
    resolver: zodResolver(categoryInputSchema),
    defaultValues: category
      ? { name: category.name, department: category.department, description: category.description ?? '', image: category.image ?? '', sortOrder: category.sortOrder, isActive: category.isActive }
      : { name: '', department: 'WOMEN', description: '', image: '', sortOrder: 0, isActive: true },
  })
  const { errors } = form.formState
  const department = useController({ control: form.control, name: 'department' }).field
  const isActive = useController({ control: form.control, name: 'isActive' }).field

  const save = useMutation({
    mutationFn: (body: CategoryValues) =>
      category ? api<Category>(`/admin/categories/${category.id}`, { method: 'PUT', body }) : api<Category>('/admin/categories', { method: 'POST', body }),
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: ['categories'] })
      toast.success(category ? 'Category saved.' : `${saved.name} was created.`)
      onClose()
    },
    onError: (error) => {
      if (error instanceof ApiError && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) form.setError(field as keyof CategoryForm, { message })
      } else toast.error(error.message)
    },
  })

  return (
    <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <DialogContent>
        <form onSubmit={form.handleSubmit((values) => save.mutate(values))} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>{category ? `Edit ${category.name}` : 'New category'}</DialogTitle>
            <DialogDescription>Categories group products within a department.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="cat-name">Name</FieldLabel>
              <Input id="cat-name" autoFocus aria-invalid={!!errors.name} {...form.register('name')} />
              <FieldError errors={[errors.name]} />
            </Field>
            <Field data-invalid={!!errors.department}>
              <FieldLabel htmlFor="cat-department">Department</FieldLabel>
              <Select value={department.value} onValueChange={department.onChange}>
                <SelectTrigger id="cat-department" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{DEPARTMENT_LABELS[d]}</SelectItem>)}
                </SelectContent>
              </Select>
              <FieldError errors={[errors.department]} />
            </Field>
            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor="cat-description">Description</FieldLabel>
              <Textarea id="cat-description" rows={3} {...form.register('description')} />
              <FieldError errors={[errors.description]} />
            </Field>
            <Field data-invalid={!!errors.sortOrder}>
              <FieldLabel htmlFor="cat-order">Order in the store</FieldLabel>
              <Input id="cat-order" type="number" min={0} className="w-32" {...form.register('sortOrder', { valueAsNumber: true })} />
              <FieldError errors={[errors.sortOrder]} />
            </Field>
            <label className="flex items-center gap-3 text-sm">
              <Switch checked={isActive.value} onCheckedChange={isActive.onChange} />
              Show this category in the store
            </label>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>Cancel</Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Spinner />}
              {category ? 'Save' : 'Create category'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
