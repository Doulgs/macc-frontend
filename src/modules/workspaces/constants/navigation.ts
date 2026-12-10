import {
  ArrowLeftRight,
  Building2,
  Settings,
  CalendarDays,
  ContactRound,
  FileChartColumn,
  Landmark,
  Columns3,
  LayoutDashboard,
  Package,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Tags,
  Target,
  UsersRound,
  Wallet,
  Workflow,
} from 'lucide-react';

export const navigation = [
  {
    label: 'Visão geral',
    icon: LayoutDashboard,
    standalone: true,
    links: [
      {
        label: 'Visão geral',
        href: '/dashboard',
        icon: LayoutDashboard,
        permission: 'dashboard.read',
      },
      {
        label: 'Agenda',
        href: '/agenda',
        icon: CalendarDays,
      },
    ],
  },
  {
    label: 'Cadastros',
    icon: ShoppingBag,
    standalone: false,
    links: [
      {
        label: 'Produtos',
        href: '/catalogo',
        icon: Package,
        permission: 'catalog.read',
        feature: 'SALES',
      },
      {
        label: 'Clientes',
        href: '/clientes',
        icon: ContactRound,
        permission: 'customer.read',
        feature: 'SALES',
      },
    ],
  },
  {
    label: 'Carteira',
    icon: Wallet,
    standalone: false,
    links: [
      {
        label: 'Contas financeiras',
        href: '/financeiro/contas',
        icon: Landmark,
        permission: 'financial.read',
        feature: 'FINANCIAL_CORE',
      },
      {
        label: 'Movimentações',
        href: '/financeiro/movimentacoes',
        icon: ArrowLeftRight,
        permission: 'financial.read',
        feature: 'FINANCIAL_CORE',
      },
      {
        label: 'Orçamentos',
        href: '/orcamentos',
        icon: Target,
        permission: 'budget.read',
        feature: 'BUDGETS',
      },
      {
        label: 'Vendas',
        href: '/vendas',
        icon: ShoppingBag,
        permission: 'sales.read',
        feature: 'SALES',
      },
    ],
  },
  {
    label: 'Automações',
    icon: Workflow,
    standalone: false,
    links: [
      {
        label: 'Fluxos',
        href: '/automacoes',
        icon: Workflow,
        permission: 'workflows.read',
        feature: 'workflows',
      },
      {
        label: 'Kanban',
        href: '/funnels',
        icon: Columns3,
        disabled: true,
      },
      {
        label: 'Relatórios',
        href: '/relatorios',
        icon: FileChartColumn,
        permission: 'reports.read',
        feature: 'ADVANCED_REPORTS',
      },
    ],
  },
  {
    label: 'Administração',
    icon: SlidersHorizontal,
    standalone: false,
    links: [
      {
        label: 'Plataforma',
        href: '/plataforma',
        icon: ShieldCheck,
        permission: 'platform.read',
        feature: 'platform',
      },
    ],
  },
  {
    label: 'Configurações',
    icon: Settings,
    standalone: false,
    links: [
      {
        label: 'Organização',
        href: '/configuracoes/organizacao',
        icon: Building2,
        permission: 'workspaces.manage',
      },
      {
        label: 'Equipe',
        href: '/configuracoes/equipe',
        icon: UsersRound,
        permission: 'users.read',
      },
      {
        label: 'Categorias',
        href: '/configuracoes/categorias',
        icon: Tags,
        permission: 'financial.read',
        feature: 'FINANCIAL_CORE',
      },
    ],
  },
] as const;
