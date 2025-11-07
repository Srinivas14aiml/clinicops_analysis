import { Hospital } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2 p-2">
      <Hospital className="h-8 w-8 text-primary" />
      <h1 className="text-xl font-bold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
        ClinicOps
      </h1>
    </div>
  );
}
