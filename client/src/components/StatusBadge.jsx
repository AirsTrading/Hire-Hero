import React from 'react';

const map = {
  Qualified:         { cls: 'badge-qualified', dot: 'bg-green-500' },
  Pending:           { cls: 'badge-pending',   dot: 'bg-yellow-500' },
  Converted:         { cls: 'badge-converted', dot: 'bg-blue-500' },
  Rejected:          { cls: 'badge-rejected',  dot: 'bg-red-500' },
  'Review Required': { cls: 'badge-review',    dot: 'bg-orange-500' },
  Ineligible:        { cls: 'badge-rejected',  dot: 'bg-red-500' },
};

export default function StatusBadge({ status }) {
  const { cls, dot } = map[status] || map.Pending;
  return (
    <span className={cls}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot} inline-block mr-1.5`} />
      {status}
    </span>
  );
}
