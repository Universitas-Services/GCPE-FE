import { Search, ArrowDownAZ } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ProviderFilterProps {
  onSearch: (value: string) => void;
  onSortAlphabetical: () => void;
}

export function ProviderFilter({
  onSearch,
  onSortAlphabetical,
}: ProviderFilterProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6 justify-between items-center">
      <div className="relative w-full sm:w-[400px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Buscar por nombre, RIF o correo..."
          className="pl-10 bg-white"
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>

      <div className="flex gap-2 w-full sm:w-auto">
        <Button
          variant="outline"
          className="gap-2 bg-white"
          onClick={onSortAlphabetical}
        >
          <ArrowDownAZ className="h-4 w-4" />
          Organizar por orden alfabético
        </Button>
      </div>
    </div>
  );
}
