import { cn } from '@/lib/utils';

/** Etiqueta «Pro» para las opciones que solo están en ContratarVE Pro. */
export function ProBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold leading-none text-amber-700',
        className
      )}
    >
      Pro
    </span>
  );
}
