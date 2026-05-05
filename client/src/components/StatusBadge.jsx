export default function StatusBadge({ status }) {
  const map = {
    PENDING:   'badge-grey',
    QUALIFIED: 'badge-blue',
    CONVERTED: 'badge-green',
    REJECTED:  'badge-red',
  };
  return <span className={map[status] ?? 'badge-grey'}>{status}</span>;
}
