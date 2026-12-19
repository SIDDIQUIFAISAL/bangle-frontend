import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useController, useFieldArray, useForm, useWatch, type Control, type UseFormRegister, type FieldErrors } from 'react-hook-form'
import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, ImagePlusIcon, PlusIcon, SaveIcon, Trash2Icon, TriangleAlertIcon, XIcon } from 'lucide-react'
import { toast } from 'sonner'
import { DEPARTMENTS, PRODUCT_STATUSES, can, slugify } from '@maison-ora/shared'
import { ApiError } from '@/lib/api'
import { meQuery } from '@/features/auth/auth'
import { categoriesQuery, productQuery, uploadImage, useSaveProduct, type Product } from '@/features/products/products'
import {
  NO_CATEGORY,
  emptyVariant,
  formToBody,
  makeSku,
  newProductValues,
  productFormResolver,
  productToForm,
  type ProductFormValues,
} from '@/features/products/product-form'
import { usePageTitle } from '@/layouts/page-title'
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { DEPARTMENT_LABELS, PRODUCT_STATUS_LABELS } from '@/lib/format'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { FullPageLoader } from '@/components/full-page-state'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

export function ProductFormPage() {
  const { id } = useParams()
  const product = useQuery({ ...productQuery(id ?? ''), enabled: !!id })

  if (id && product.isPending) return <FullPageLoader />
  if (id && product.error) {
    return (
      <Alert variant="destructive" className="mx-auto max-w-xl">
        <TriangleAlertIcon />
        <AlertTitle>Couldn't open this product</AlertTitle>
        <AlertDescription>{product.error.message}</AlertDescription>
      </Alert>
    )
  }
  // key: a fresh form when switching between products
  return <ProductForm key={id ?? 'new'} product={product.data} />
}

function ProductForm({ product }: { product?: Product }) {
  usePageTitle(product ? product.name : 'New product')
  const navigate = useNavigate()
  const { data: me } = useQuery(meQuery)
  const canWrite = !!me && can(me.role, 'products:write')
  const categories = useQuery(categoriesQuery)
  const save = useSaveProduct(product?.id)
  const queryClient = useQueryClient()
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<ProductFormValues>({
    resolver: productFormResolver,
    defaultValues: product ? productToForm(product) : newProductValues(),
    mode: 'onTouched',
  })
  const { register, control, handleSubmit, formState, setValue, getValues, reset } = form

  /**
   * After "stock changed while you were editing": take the current stock as the new
   * starting point, so the next save goes through. Rows whose stock the admin didn't
   * touch also show the new figure; edited rows keep what they typed.
   */
  const catchUpStock = async (productId: string) => {
    const fresh = await queryClient.fetchQuery({ ...productQuery(productId), staleTime: 0 })
    getValues('variants').forEach((row, i) => {
      const now = fresh.variants.find((v) => v.id === row.id)
      if (!now || row.stockSeen === undefined) return
      if (row.stock.trim() === String(row.stockSeen)) setValue(`variants.${i}.stock`, String(now.stock))
      setValue(`variants.${i}.stockSeen`, now.stock)
    })
  }
  const { errors, isDirty } = formState
  const department = useWatch({ control, name: 'department' })
  const name = useWatch({ control, name: 'name' })
  const categoryId = useWatch({ control, name: 'categoryId' })

  const blocker = useUnsavedChanges(isDirty && !save.isPending)
  const departmentCategories = (categories.data ?? []).filter((c) => c.department === department)

  // A category from another department can't be kept when the department changes.
  useEffect(() => {
    if (categoryId !== NO_CATEGORY && categories.data && !departmentCategories.some((c) => c.id === categoryId)) {
      setValue('categoryId', NO_CATEGORY, { shouldDirty: true })
    }
  }, [department, categoryId, categories.data, departmentCategories, setValue])

  const onSubmit = handleSubmit(
    (values) => {
      setFormError(null)
      save.mutate(formToBody(values), {
        onSuccess: (saved) => {
          reset(productToForm(saved))
          toast.success(product ? 'Changes saved.' : `${saved.name} was created.`)
          if (!product) navigate(`/products/${saved.id}`, { replace: true })
        },
        onError: (error) => {
          if (error instanceof ApiError && error.fields) {
            for (const [field, message] of Object.entries(error.fields)) {
              form.setError(field as keyof ProductFormValues, { message })
            }
          }
          if (error instanceof ApiError && error.code === 'STOCK_CHANGED' && product) void catchUpStock(product.id)
          setFormError(error.message)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        },
      })
    },
    (invalid) => {
      const where = fieldsToFix(invalid)
      setFormError(`Some details need fixing${where.length ? `: ${where.join(', ')}` : ''}. They are marked in red below.`)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
  )

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Button variant="ghost" size="icon-sm" asChild>
            <Link to="/products" aria-label="Back to products"><ArrowLeftIcon /></Link>
          </Button>
          <h2 className="truncate text-2xl font-semibold tracking-tight">{product ? product.name : 'New product'}</h2>
        </div>
        {canWrite && (
          <div className="flex gap-2">
            <Button type="button" variant="outline" disabled={!isDirty || save.isPending} onClick={() => reset()}>
              Discard changes
            </Button>
            <Button type="submit" disabled={save.isPending || (!!product && !isDirty)}>
              {save.isPending ? <Spinner /> : <SaveIcon />}
              {save.isPending ? 'Saving…' : product ? 'Save changes' : 'Create product'}
            </Button>
          </div>
        )}
      </div>

      {!canWrite && (
        <Alert>
          <AlertTitle>View only</AlertTitle>
          <AlertDescription>Your role can look at products but not change them.</AlertDescription>
        </Alert>
      )}
      {formError && (
        <Alert variant="destructive" aria-live="assertive">
          <TriangleAlertIcon />
          <AlertTitle>Couldn't save</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <fieldset disabled={!canWrite || save.isPending} className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={!!errors.name}>
                  <FieldLabel htmlFor="name">Name</FieldLabel>
                  <Input id="name" maxLength={120} aria-invalid={!!errors.name} {...register('name')} />
                  <FieldError errors={[errors.name]} />
                </Field>
                <Field data-invalid={!!errors.slug}>
                  <FieldLabel htmlFor="slug">Web address</FieldLabel>
                  <Input id="slug" placeholder={slugify(name) || 'made-from-the-name'} aria-invalid={!!errors.slug} {...register('slug')} />
                  <FieldDescription>The end of the product's link in the store. Leave empty to make it from the name.</FieldDescription>
                  <FieldError errors={[errors.slug]} />
                </Field>
                <Field data-invalid={!!errors.description}>
                  <FieldLabel htmlFor="description">Description</FieldLabel>
                  <Textarea id="description" rows={5} maxLength={5000} aria-invalid={!!errors.description} {...register('description')} />
                  <FieldError errors={[errors.description]} />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>

          <PhotosCard control={control} disabled={!canWrite} error={errors.images?.message ?? errors.images?.root?.message} />
          <VariantsCard control={control} register={register} errors={errors} department={department} />
        </div>

        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Visibility</CardTitle>
              <CardDescription>Only live products appear in the store.</CardDescription>
            </CardHeader>
            <CardContent>
              <ControlledSelect control={control} name="status" label="Status"
                options={PRODUCT_STATUSES.map((s) => ({ value: s, label: PRODUCT_STATUS_LABELS[s] }))} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Price</CardTitle></CardHeader>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={!!errors.price}>
                  <FieldLabel htmlFor="price">Selling price (₹)</FieldLabel>
                  <Input id="price" inputMode="decimal" placeholder="4299" aria-invalid={!!errors.price} {...register('price')} />
                  <FieldError errors={[errors.price]} />
                </Field>
                <Field data-invalid={!!errors.compareAtPrice}>
                  <FieldLabel htmlFor="compareAtPrice">Original price (₹)</FieldLabel>
                  <Input id="compareAtPrice" inputMode="decimal" placeholder="Optional" aria-invalid={!!errors.compareAtPrice} {...register('compareAtPrice')} />
                  <FieldDescription>Shown crossed out when the product is on sale.</FieldDescription>
                  <FieldError errors={[errors.compareAtPrice]} />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Organisation</CardTitle></CardHeader>
            <CardContent>
              <FieldGroup>
                <ControlledSelect control={control} name="department" label="Department"
                  options={DEPARTMENTS.map((d) => ({ value: d, label: DEPARTMENT_LABELS[d] }))} />
                <ControlledSelect control={control} name="categoryId" label="Category" error={errors.categoryId?.message}
                  options={[{ value: NO_CATEGORY, label: 'No category' }, ...departmentCategories.map((c) => ({ value: c.id, label: c.name }))]} />
                <Field data-invalid={!!errors.badge}>
                  <FieldLabel htmlFor="badge">Badge</FieldLabel>
                  <Input id="badge" placeholder="New, Bestseller…" maxLength={30} aria-invalid={!!errors.badge} {...register('badge')} />
                  <FieldError errors={[errors.badge]} />
                </Field>
                <Field data-invalid={!!errors.occasion}>
                  <FieldLabel htmlFor="occasion">Occasion</FieldLabel>
                  <Input id="occasion" placeholder="Wedding, Festive…" maxLength={40} aria-invalid={!!errors.occasion} {...register('occasion')} />
                  <FieldError errors={[errors.occasion]} />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        </div>
      </fieldset>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => !open && blocker.reset?.()}
        title="Leave without saving?"
        description="Your changes to this product will be lost."
        confirmLabel="Leave page"
        destructive
        onConfirm={() => blocker.proceed?.()}
      />
    </form>
  )
}

function ControlledSelect({
  control,
  name,
  label,
  options,
  error,
}: {
  control: Control<ProductFormValues>
  name: 'status' | 'department' | 'categoryId'
  label: string
  options: { value: string; label: string }[]
  error?: string
}) {
  const { field } = useController({ control, name })
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Select value={field.value} onValueChange={field.onChange}>
        <SelectTrigger id={name} className="w-full" onBlur={field.onBlur}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}

function PhotosCard({ control, disabled, error }: { control: Control<ProductFormValues>; disabled: boolean; error?: string }) {
  const { fields, append, remove, move } = useFieldArray({ control, name: 'images' })
  const input = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(0)
  const [dragging, setDragging] = useState(false)

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).slice(0, 10 - fields.length)
    setUploading((n) => n + list.length)
    for (const file of list) {
      try {
        const { url } = await uploadImage(file)
        append({ url, alt: '' })
      } catch (e) {
        toast.error(`${file.name}: ${(e as Error).message}`)
      } finally {
        setUploading((n) => n - 1)
      }
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Photos</CardTitle>
        <CardDescription>The first photo is the main one. JPG, PNG, WebP or AVIF up to 8 MB; up to 10 photos.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {fields.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {fields.map((field, i) => (
              <li key={field.id} className="group relative overflow-hidden rounded-lg border bg-muted">
                <img src={field.url} alt="" className="aspect-square w-full object-cover" />
                {i === 0 && <span className="absolute top-2 left-2 rounded-md bg-primary px-2 py-0.5 text-xs text-primary-foreground">Main</span>}
                {!disabled && (
                  <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-background/90 p-1">
                    <div className="flex gap-1">
                      <Button type="button" variant="ghost" size="icon-xs" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label="Move earlier"><ArrowUpIcon /></Button>
                      <Button type="button" variant="ghost" size="icon-xs" disabled={i === fields.length - 1} onClick={() => move(i, i + 1)} aria-label="Move later"><ArrowDownIcon /></Button>
                    </div>
                    <Button type="button" variant="ghost" size="icon-xs" onClick={() => remove(i)} aria-label="Remove photo"><XIcon /></Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {!disabled && fields.length < 10 && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); void addFiles(e.dataTransfer.files) }}
            className={`flex w-full flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-sm text-muted-foreground transition-colors hover:bg-muted ${dragging ? 'border-ring bg-muted' : ''}`}
          >
            {uploading > 0 ? <Spinner /> : <ImagePlusIcon className="size-6" />}
            {uploading > 0 ? `Uploading ${uploading} photo${uploading === 1 ? '' : 's'}…` : 'Drop photos here, or click to choose'}
          </button>
        )}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden
          onChange={(e) => { if (e.target.files) void addFiles(e.target.files); e.target.value = '' }} />
        {error && <p className="text-sm text-destructive">{error}</p>}
      </CardContent>
    </Card>
  )
}

function VariantsCard({
  control,
  register,
  errors,
  department,
}: {
  control: Control<ProductFormValues>
  register: UseFormRegister<ProductFormValues>
  errors: FieldErrors<ProductFormValues>
  department: ProductFormValues['department']
}) {
  const { fields, append, remove } = useFieldArray({ control, name: 'variants' })
  const variants = useWatch({ control, name: 'variants' })
  const [colors, setColors] = useState('')
  const [sizes, setSizes] = useState('')
  const [seed] = useState(() => Math.floor(1000 + Math.random() * 9000))
  const totalStock = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0)

  const addCombinations = () => {
    const colorList = colors.split(',').map((s) => s.trim()).filter(Boolean)
    const sizeList = sizes.split(',').map((s) => s.trim()).filter(Boolean)
    if (!colorList.length || !sizeList.length) {
      toast.error('Enter at least one colour and one size, separated by commas.')
      return
    }
    const existing = new Set(variants.map((v) => `${v.color.toLowerCase()}|${v.size.toLowerCase()}`))
    let n = variants.length
    let added = 0
    for (const color of colorList) {
      for (const size of sizeList) {
        if (existing.has(`${color.toLowerCase()}|${size.toLowerCase()}`)) continue
        n += 1
        added += 1
        append({ ...emptyVariant(makeSku(department, n, seed)), color, size })
      }
    }
    toast.success(added ? `Added ${added} combination${added === 1 ? '' : 's'}.` : 'Those combinations are already listed.')
    setColors('')
    setSizes('')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Colours, sizes and stock</CardTitle>
        <CardDescription>
          Each row is one thing a customer can buy, with its own stock. {totalStock} in stock in total.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 rounded-lg bg-muted/60 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field>
            <FieldLabel htmlFor="quick-colors">Colours</FieldLabel>
            <Input id="quick-colors" value={colors} onChange={(e) => setColors(e.target.value)} placeholder="Ivory, Gold" />
          </Field>
          <Field>
            <FieldLabel htmlFor="quick-sizes">Sizes</FieldLabel>
            <Input id="quick-sizes" value={sizes} onChange={(e) => setSizes(e.target.value)} placeholder="S, M, L" />
          </Field>
          <Button type="button" variant="secondary" onClick={addCombinations}>Add all combinations</Button>
        </div>

        {/* Rows follow the card's own width (it shares the screen with the sidebar and settings column) */}
        <div className="@container/variants space-y-3">
          {fields.map((field, i) => {
            const e = errors.variants?.[i]
            return (
              <div key={field.id} className={`grid grid-cols-2 gap-2 rounded-lg border p-3 @2xl/variants:grid-cols-12 ${variants[i]?.isActive === false ? 'opacity-60' : ''}`}>
                <Field data-invalid={!!e?.color} className="col-span-2 min-w-0 @2xl/variants:col-span-3">
                  <FieldLabel htmlFor={`v${i}-color`} className="text-xs">Colour</FieldLabel>
                  <div className="flex gap-1">
                    <ColorSwatch control={control} index={i} />
                    <Input id={`v${i}-color`} maxLength={40} aria-invalid={!!e?.color} {...register(`variants.${i}.color`)} />
                  </div>
                  <FieldError errors={[e?.color, e?.colorHex]} />
                </Field>
                <Field data-invalid={!!e?.size} className="min-w-0 @2xl/variants:col-span-2">
                  <FieldLabel htmlFor={`v${i}-size`} className="text-xs">Size</FieldLabel>
                  <Input id={`v${i}-size`} maxLength={30} aria-invalid={!!e?.size} {...register(`variants.${i}.size`)} />
                  <FieldError errors={[e?.size]} />
                </Field>
                <Field data-invalid={!!e?.sku} className="min-w-0 @2xl/variants:col-span-3">
                  <FieldLabel htmlFor={`v${i}-sku`} className="text-xs">SKU</FieldLabel>
                  <Input id={`v${i}-sku`} className="font-mono uppercase" aria-invalid={!!e?.sku} {...register(`variants.${i}.sku`)} />
                  <FieldError errors={[e?.sku]} />
                </Field>
                <Field data-invalid={!!e?.stock} className="min-w-0 @2xl/variants:col-span-2">
                  <FieldLabel htmlFor={`v${i}-stock`} className="text-xs">Stock</FieldLabel>
                  <Input id={`v${i}-stock`} inputMode="numeric" aria-invalid={!!e?.stock} {...register(`variants.${i}.stock`)} />
                  <FieldError errors={[e?.stock]} />
                </Field>
                <div className="flex items-end justify-between gap-2 @2xl/variants:col-span-2">
                  <label className="flex items-center gap-2 pb-2 text-xs text-muted-foreground">
                    <ActiveSwitch control={control} index={i} />
                    On sale
                  </label>
                  <Button type="button" variant="ghost" size="icon-sm" className="mb-0.5" disabled={fields.length === 1}
                    onClick={() => remove(i)} aria-label={`Remove ${variants[i]?.color || 'variant'} ${variants[i]?.size || ''}`}>
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
        {errors.variants?.root?.message || errors.variants?.message ? (
          <p className="text-sm text-destructive">{errors.variants?.root?.message ?? errors.variants?.message}</p>
        ) : null}
        <Button type="button" variant="outline" size="sm"
          onClick={() => append(emptyVariant(makeSku(department, fields.length + 1, seed)))}>
          <PlusIcon /> Add a row
        </Button>
      </CardContent>
    </Card>
  )
}

function ColorSwatch({ control, index }: { control: Control<ProductFormValues>; index: number }) {
  const { field } = useController({ control, name: `variants.${index}.colorHex` })
  return (
    <input
      type="color"
      aria-label="Colour swatch"
      className="h-9 w-9 shrink-0 cursor-pointer rounded-md border bg-transparent p-1"
      value={field.value || '#ffffff'}
      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
      onBlur={field.onBlur}
    />
  )
}

function ActiveSwitch({ control, index }: { control: Control<ProductFormValues>; index: number }) {
  const { field } = useController({ control, name: `variants.${index}.isActive` })
  return <Switch checked={field.value} onCheckedChange={field.onChange} onBlur={field.onBlur} aria-label="On sale" />
}

const FIELD_NAMES: Partial<Record<keyof ProductFormValues, string>> = {
  name: 'Name', slug: 'Web address', description: 'Description', price: 'Selling price', compareAtPrice: 'Original price',
  categoryId: 'Category', badge: 'Badge', occasion: 'Occasion', images: 'Photos', department: 'Department', status: 'Status',
}

/** Plain names of the parts of the form that have errors, in page order ("Badge", "Colour row 2"). */
function fieldsToFix(errors: FieldErrors<ProductFormValues>) {
  const names: string[] = []
  for (const key of Object.keys(errors) as (keyof ProductFormValues)[]) {
    if (key === 'variants') {
      const rows = errors.variants
      if (Array.isArray(rows)) rows.forEach((row, i) => row && names.push(`colour and size row ${i + 1}`))
      if (rows?.message || rows?.root?.message) names.push('colours and sizes')
    } else {
      names.push(FIELD_NAMES[key] ?? key)
    }
  }
  return names
}
