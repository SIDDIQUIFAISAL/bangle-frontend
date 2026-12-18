import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ArchiveIcon, EyeIcon, MoreHorizontalIcon, PackageSearchIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon, TriangleAlertIcon } from 'lucide-react'
import { toast } from 'sonner'
import { DEPARTMENTS, PRODUCT_STATUSES, can } from '@maison-ora/shared'
import { meQuery } from '@/features/auth/auth'
import { productListQuery, useDeleteProduct, useProductStatus, type Product } from '@/features/products/products'
import { usePageTitle } from '@/layouts/page-title'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { DEPARTMENT_LABELS, PRODUCT_STATUS_LABELS, formatDate, formatPaise } from '@/lib/format'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { ListPager } from '@/components/list-pager'
import { ProductStatusBadge, StockBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const ALL = 'all'
const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'stock-asc', label: 'Least stock first' },
]

const STORE_URL = import.meta.env.VITE_STORE_URL ?? 'http://localhost:5173'

export function ProductsPage() {
  usePageTitle('Products')
  const navigate = useNavigate()
  const { data: me } = useQuery(meQuery)
  const canWrite = !!me && can(me.role, 'products:write')
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') ?? '')
  const q = useDebouncedValue(search.trim())

  // Filters live in the URL, so the back button and shared links keep them.
  const filters = {
    page: params.get('page') ?? '1',
    pageSize: '20',
    sort: params.get('sort') ?? 'newest',
    ...(q ? { q } : {}),
    ...(params.get('status') ? { status: params.get('status')! } : {}),
    ...(params.get('department') ? { department: params.get('department')! } : {}),
    ...(params.get('stock') ? { stock: params.get('stock')! } : {}),
  }
  const list = useQuery(productListQuery(filters))

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value === ALL || value === '') next.delete(key)
    else next.set(key, value)
    next.delete('page')
    setParams(next, { replace: true })
  }
  // Keep the search text in the URL once typing settles.
  useEffect(() => {
    setParams(
      (prev) => {
        if (q === (prev.get('q') ?? '')) return prev
        const next = new URLSearchParams(prev)
        if (q) next.set('q', q)
        else next.delete('q')
        next.delete('page')
        return next
      },
      { replace: true },
    )
  }, [q, setParams])

  const hasFilters = !!(q || params.get('status') || params.get('department') || params.get('stock'))

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Products</h2>
          <p className="text-sm text-muted-foreground">Everything in the catalogue, live or not.</p>
        </div>
        {canWrite && (
          <Button asChild>
            <Link to="/products/new">
              <PlusIcon /> New product
            </Link>
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-56 flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or SKU"
            className="pl-9"
            aria-label="Search products"
          />
        </div>
        <FilterSelect label="Department" value={params.get('department') ?? ALL} onChange={(v) => setFilter('department', v)}
          options={DEPARTMENTS.map((d) => ({ value: d, label: DEPARTMENT_LABELS[d] }))} />
        <FilterSelect label="Status" value={params.get('status') ?? ALL} onChange={(v) => setFilter('status', v)}
          options={PRODUCT_STATUSES.map((s) => ({ value: s, label: PRODUCT_STATUS_LABELS[s] }))} />
        <FilterSelect label="Stock" value={params.get('stock') ?? ALL} onChange={(v) => setFilter('stock', v)}
          options={[{ value: 'low', label: 'Running low' }, { value: 'out', label: 'Sold out' }]} />
        <Select value={filters.sort} onValueChange={(v) => setFilter('sort', v)}>
          <SelectTrigger className="w-48" aria-label="Sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((s) => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {list.error ? (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>Couldn't load products</AlertTitle>
          <AlertDescription>{list.error.message}</AlertDescription>
        </Alert>
      ) : list.data && list.data.items.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><PackageSearchIcon /></EmptyMedia>
            <EmptyTitle>{hasFilters ? 'No products match' : 'No products yet'}</EmptyTitle>
            <EmptyDescription>
              {hasFilters ? 'Try a different search or clear the filters.' : 'Add your first product to start selling.'}
            </EmptyDescription>
          </EmptyHeader>
          {hasFilters ? (
            <Button variant="outline" onClick={() => { setSearch(''); setParams(new URLSearchParams(), { replace: true }) }}>Clear filters</Button>
          ) : canWrite && (
            <Button asChild><Link to="/products/new"><PlusIcon /> New product</Link></Button>
          )}
        </Empty>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Product</TableHead>
                <TableHead className="hidden md:table-cell">Status</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="hidden text-right sm:table-cell">Stock</TableHead>
                <TableHead className="hidden lg:table-cell">Updated</TableHead>
                <TableHead className="w-12 pr-4"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className={list.isPlaceholderData ? 'opacity-60' : undefined}>
              {list.data
                ? list.data.items.map((product) => (
                    <TableRow key={product.id} className="cursor-pointer" onClick={() => navigate(`/products/${product.id}`)}>
                      <TableCell className="pl-4">
                        <div className="flex items-center gap-3">
                          {product.images[0] ? (
                            <img src={product.images[0].url} alt="" className="size-11 shrink-0 rounded-md object-cover" loading="lazy" />
                          ) : (
                            <span className="size-11 shrink-0 rounded-md bg-muted" />
                          )}
                          <div className="min-w-0">
                            <Link to={`/products/${product.id}`} className="block truncate font-medium hover:underline" onClick={(e) => e.stopPropagation()}>
                              {product.name}
                            </Link>
                            <p className="truncate text-xs text-muted-foreground">
                              {DEPARTMENT_LABELS[product.department]}
                              {product.category && ` · ${product.category.name}`}
                              <span className="md:hidden"> · {PRODUCT_STATUS_LABELS[product.status]}</span>
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell"><ProductStatusBadge status={product.status} /></TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatPaise(product.price)}
                        {product.compareAtPrice && (
                          <span className="block text-xs text-muted-foreground line-through">{formatPaise(product.compareAtPrice)}</span>
                        )}
                      </TableCell>
                      <TableCell className="hidden text-right sm:table-cell"><StockBadge stock={product.totalStock} /></TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">{formatDate(product.updatedAt)}</TableCell>
                      <TableCell className="pr-4" onClick={(e) => e.stopPropagation()}>
                        <RowActions product={product} canWrite={canWrite} />
                      </TableCell>
                    </TableRow>
                  ))
                : Array.from({ length: 6 }, (_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={6} className="px-4"><Skeleton className="h-11 w-full" /></TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {list.data && (
        <ListPager
          page={list.data.page}
          pageCount={list.data.pageCount}
          total={list.data.total}
          pageSize={list.data.pageSize}
          noun="product"
          onPageChange={(page) => {
            const next = new URLSearchParams(params)
            next.set('page', String(page))
            setParams(next)
            window.scrollTo({ top: 0 })
          }}
        />
      )}
    </div>
  )
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[] }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-40" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All {label.toLowerCase()}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function RowActions({ product, canWrite }: { product: Product; canWrite: boolean }) {
  const setStatus = useProductStatus()
  const remove = useDeleteProduct()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const changeStatus = (status: Product['status'], message: string) =>
    setStatus.mutate({ id: product.id, status }, { onSuccess: () => toast.success(message), onError: (e) => toast.error(e.message) })

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${product.name}`}>
            <MoreHorizontalIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to={`/products/${product.id}`}><PencilIcon /> {canWrite ? 'Edit' : 'View'}</Link>
          </DropdownMenuItem>
          {product.status === 'ACTIVE' && (
            <DropdownMenuItem asChild>
              <a href={`${STORE_URL}/product/${product.slug}`} target="_blank" rel="noreferrer"><EyeIcon /> View in store</a>
            </DropdownMenuItem>
          )}
          {canWrite && (
            <>
              <DropdownMenuSeparator />
              {product.status !== 'ACTIVE' && (
                <DropdownMenuItem onSelect={() => changeStatus('ACTIVE', `${product.name} is live in the store.`)}>
                  <EyeIcon /> Publish
                </DropdownMenuItem>
              )}
              {product.status !== 'ARCHIVED' && (
                <DropdownMenuItem onSelect={() => changeStatus('ARCHIVED', `${product.name} is hidden from the store.`)}>
                  <ArchiveIcon /> Archive
                </DropdownMenuItem>
              )}
              <DropdownMenuItem variant="destructive" onSelect={() => setConfirmDelete(true)}>
                <Trash2Icon /> Delete
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete ${product.name}?`}
        description={
          product.hasOrders
            ? 'This product is on past orders, so it can’t be deleted. Archive it instead to hide it from the store.'
            : 'It will be removed with all its colours, sizes and stock. This can’t be undone.'
        }
        confirmLabel={product.hasOrders ? 'Archive instead' : 'Delete product'}
        destructive={!product.hasOrders}
        pending={remove.isPending || setStatus.isPending}
        onConfirm={() => {
          if (product.hasOrders) {
            setStatus.mutate({ id: product.id, status: 'ARCHIVED' }, {
              onSuccess: () => { toast.success(`${product.name} is archived.`); setConfirmDelete(false) },
              onError: (e) => toast.error(e.message),
            })
            return
          }
          remove.mutate(product.id, {
            onSuccess: () => { toast.success(`${product.name} was deleted.`); setConfirmDelete(false) },
            onError: (e) => toast.error(e.message),
          })
        }}
      />
    </>
  )
}
