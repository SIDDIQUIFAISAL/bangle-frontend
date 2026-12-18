import { NavLink, useLocation } from 'react-router'
import { ExternalLinkIcon, FolderTreeIcon, LayoutDashboardIcon, ReceiptTextIcon, ShirtIcon } from 'lucide-react'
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
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'

const STORE_URL = import.meta.env.VITE_STORE_URL ?? 'http://localhost:5173'

// Each section is added here as it is built (products, orders, customers, messages).
const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboardIcon, end: true },
  { to: '/orders', label: 'Orders', icon: ReceiptTextIcon, end: false },
  { to: '/products', label: 'Products', icon: ShirtIcon, end: false },
  { to: '/categories', label: 'Categories', icon: FolderTreeIcon, end: false },
]

export function AppSidebar() {
  const { setOpenMobile } = useSidebar()
  const { pathname } = useLocation()
  const isCurrent = (to: string, end: boolean) => (end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`))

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
        <SidebarGroup>
          <SidebarGroupLabel>Manage</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <SidebarMenuItem key={to}>
                  <SidebarMenuButton asChild isActive={isCurrent(to, end)} tooltip={label}>
                    <NavLink to={to} end={end} onClick={() => setOpenMobile(false)}>
                      <Icon />
                      <span>{label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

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
