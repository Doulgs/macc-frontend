import { Search } from 'lucide-react';
export function SearchIcon() {
  return (
    <Search
      size={18}
      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
      aria-hidden="true"
    />
  );
}
