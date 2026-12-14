import { AlertCircle, RefreshCw, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  icon: Icon = Compass,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#E7E5E0] bg-white/70 p-10 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F2EFE9] text-[#9C948B]">
        <Icon className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <h3 className="text-base font-semibold text-[#1C1917]">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-[#6B655E]">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  message = "Terjadi kendala saat memuat data.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-xl border border-[#E7E5E0] bg-white p-8 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
        <AlertCircle className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <h3 className="text-base font-semibold text-[#1C1917]">Gagal Memuat Data</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-[#6B655E]">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />
          Coba Lagi
        </Button>
      )}
    </div>
  );
}
