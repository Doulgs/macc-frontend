export type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  permission?: string;
  feature?: string;
  disabled?: boolean;
};
