import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

export default function EligibilityBadge({ verdict, score, size = 'sm' }) {
  const config = {
    GREEN: { cls: 'bg-green-100 text-green-800 border-green-200', Icon: CheckCircle, label: 'Eligible' },
    AMBER: { cls: 'bg-amber-100 text-amber-800 border-amber-200', Icon: AlertTriangle, label: 'Review' },
    RED:   { cls: 'bg-red-100 text-red-800 border-red-200', Icon: XCircle, label: 'Ineligible' },
  };
  const { cls, Icon, label } = config[verdict] ?? config.RED;

  if (size === 'lg') {
    return (
      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-semibold text-sm ${cls}`}>
        <Icon size={18} />
        {label} {score !== undefined && `— ${score}/100`}
      </div>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      <Icon size={12} />
      {label}
    </span>
  );
}
