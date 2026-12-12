import { Loader2 } from 'lucide-react';

function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-14 px-6 shadow-xs">
      <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
      <p className="mt-3 text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
}

export default LoadingState;
