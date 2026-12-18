import { NavLink, useLocation } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import {
  ExternalLinkIcon,
  FolderTreeIcon,
  InboxIcon,
  LayoutDashboardIcon,
  NewspaperIcon,
  ReceiptTextIcon,
  ShieldIcon,
  ShirtIcon,
  UsersIcon,
} from 'lucide-react'
import { can, type Permission } from '@maison-ora/shared'
import { meQuery } from '@/features/auth/auth'
import { messageListQuery } from '@/features/people/people'
import { BrandMark } from '@/components/brand-mark'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'

const STORE_URL = import.meta.env.VITE_STORE_URL ?? 'http://localhost:5173'

/** Each section shows only for roles allowed to use it; the API enforces the same rules. */
const NAV_GROUPS: { label: string; items: { to: string; label: string; icon: typeof LayoutDashboardIcon; end: boolean; permission: Permission }[] }[] = [
  {
    label: 'Store',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboardIcon, end: true, permission: 'stats:read' },
      { to: '/orders', label: 'Orders', icon: ReceiptTextIcon, end: false, permission: 'orders:read' },
      { to: '/products', label: 'Products', icon: ShirtIcon, end: false, permission: 'products:read' },
      { to: '/categories', label: 'Categories', icon: FolderTreeIcon, end: false, permission: 'products:read' },
    ],
  },
  {
    label: 'People',
    items: [
      { to: '/customers', label: 'Customers', icon: UsersIcon, end: false, permission: 'customers:read' },
      { to: '/messages', label: 'Messages', icon: InboxIcon, end: false, permission: 'messages:read' },
      { to: '/newsletter', label: 'Newsletter', icon: NewspaperIcon, end: false, permission: 'customers:read' },
      { to: '/staff', label: 'Staff', icon: ShieldIcon, end: false, permission: 'admins:manage' },
    ],
  },
]

export function AppSidebar() {
  const { setOpenMobile } = useSidebar()
  const { pathname } = useLocation()
  const isCurrent = (to: string, end: boolean) => (end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`))
  const { data: me } = useQuery(meQuery)
  const allowed = (permission: Permission) => !!me && can(me.role, permission)
  const unread = useQuery({
    ...messageListQuery({ page: '1', pageSize: '1', filter: 'unread' }),
    enabled: allowed('messages:read'),
    refetchInterval: 60_000,
  }).data?.unread

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="Maison Ora admin">
              <NavLink to="/" onClick={() => setOpenMobile(false)}>
                <span className="flex aspect-square size-8 items-center justify-center rounded-lg bg-brand text-sm font-semibold text-brand-foreground">
                  MO
                </span>
                <span className="grid leading-tight">
                  <BrandMark className="text-sm" />
                  <span className="text-xs text-muted-foreground">Admin panel</span>
                </span>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {NAV_GROUPS.map((group) => {
          const items = group.items.filter((item) => allowed(item.permission))
          if (items.length === 0) return null
          return (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map(({ to, label, icon: Icon, end }) => (
                    <SidebarMenuItem key={to}>
                      <SidebarMenuButton asChild isActive={isCurrent(to, end)} tooltip={label}>
                        <NavLink to={to} end={end} onClick={() => setOpenMobile(false)}>
                          <Icon />
                          <span>{label}</span>
                        </NavLink>
                      </SidebarMenuButton>
                      {to === '/messages' && !!unread && <SidebarMenuBadge aria-label={`${unread} unread`}>{unread}</SidebarMenuBadge>}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )
        })}

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild size="sm" tooltip="Open the store">
                  <a href={STORE_URL} target="_blank" rel="noreferrer">
                    <ExternalLinkIcon />
                    <span>Open the store</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
