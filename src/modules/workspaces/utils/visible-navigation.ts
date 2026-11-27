import { navigation } from '../constants/navigation';
import { type NavItem } from '../types/workspace-shell.types';

export function visibleNavigation(
  can: (permission: string) => boolean,
  feature: (feature: string) => boolean,
) {
  return navigation
    .map((group) => ({
      label: group.label,
      icon: group.icon,
      standalone: group.standalone,
      links: (group.links as readonly NavItem[]).filter(
        (link) =>
          (!link.permission || can(link.permission)) && (!link.feature || feature(link.feature)),
      ),
    }))
    .filter((group) => group.links.length);
}
