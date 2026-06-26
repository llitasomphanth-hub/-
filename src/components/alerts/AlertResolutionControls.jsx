import { AlertTriangle, Archive, CheckCircle2, RefreshCw, RotateCcw, Save } from 'lucide-react';

export default function AlertResolutionControls({ alert, saving, onSave, onRetry, onEscalate, onDismiss, onReopen, onHandled }) {
  const isHandled = alert.status === 'handled';

  return (
    <div className="grid grid-cols-2 gap-2">
      <button onClick={onSave} disabled={saving} className="col-span-2 flex items-center justify-center gap-2 px-3 py-2 text-[12px] border border-border rounded-md hover:bg-muted disabled:opacity-60">
        <Save className="w-4 h-4" /> Save Investigation
      </button>
      <button onClick={onRetry} disabled={saving || isHandled} className="flex items-center justify-center gap-2 px-3 py-2 text-[12px] bg-orange-50 text-orange-700 border border-orange-200 rounded-md hover:bg-orange-100 disabled:opacity-60">
        <RefreshCw className="w-4 h-4" /> Retry
      </button>
      <button onClick={onEscalate} disabled={saving || isHandled} className="flex items-center justify-center gap-2 px-3 py-2 text-[12px] bg-red-50 text-red-700 border border-red-200 rounded-md hover:bg-red-100 disabled:opacity-60">
        <AlertTriangle className="w-4 h-4" /> Escalate
      </button>
      <button onClick={onDismiss} disabled={saving || isHandled} className="flex items-center justify-center gap-2 px-3 py-2 text-[12px] border border-border rounded-md hover:bg-muted disabled:opacity-60">
        <Archive className="w-4 h-4" /> Dismiss
      </button>
      <button onClick={onReopen} disabled={saving || alert.status === 'active'} className="flex items-center justify-center gap-2 px-3 py-2 text-[12px] border border-border rounded-md hover:bg-muted disabled:opacity-60">
        <RotateCcw className="w-4 h-4" /> Reopen
      </button>
      <button onClick={onHandled} disabled={saving || isHandled} className="col-span-2 flex items-center justify-center gap-2 px-3 py-2 text-[12px] bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-60">
        <CheckCircle2 className="w-4 h-4" /> Mark as Handled
      </button>
    </div>
  );
}