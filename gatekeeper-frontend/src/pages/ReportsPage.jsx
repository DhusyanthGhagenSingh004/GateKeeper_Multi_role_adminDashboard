import { useDashboardSummary } from '../queries/useDashboardSummary';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCardSkeleton } from '../components/ui/StatCardSkeleton';
import { ErrorState } from '../components/ui/ErrorState';

const STATUS_COLORS = {
  PENDING:    { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', dot: 'bg-yellow-400' },
  PROCESSING: { bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-800',   dot: 'bg-blue-400'   },
  COMPLETED:  { bg: 'bg-green-50',  border: 'border-green-200',  text: 'text-green-800',  dot: 'bg-green-500'  },
  CANCELLED:  { bg: 'bg-red-50',    border: 'border-red-200',    text: 'text-red-800',    dot: 'bg-red-400'    },
};

function SummaryMetricCard({ label, value, colorClass }) {
  return (
    <div className={`bg-white rounded-lg border shadow-sm p-6 flex flex-col gap-1 ${colorClass}`}>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value ?? '—'}</p>
    </div>
  );
}

export function ReportsPage() {
  const { data, isLoading, isError, error, refetch } = useDashboardSummary();

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Reports" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <StatCardSkeleton /><StatCardSkeleton /><StatCardSkeleton />
        </div>
      </div>
    );
  }

  if (isError) {
    return <ErrorState message={error?.message} onRetry={() => refetch()} />;
  }

  const total     = data?.totalOrders     ?? 0;
  const pending   = data?.pendingOrders   ?? 0;
  const completed = data?.completedOrders ?? 0;
  const processing = total - pending - completed - (data?.cancelledOrders ?? 0);
  const cancelled  = total - pending - completed - Math.max(processing, 0);

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const statusRows = [
    { status: 'PENDING',    count: pending,            pct: total > 0 ? Math.round((pending / total) * 100) : 0 },
    { status: 'COMPLETED',  count: completed,          pct: total > 0 ? Math.round((completed / total) * 100) : 0 },
    { status: 'PROCESSING', count: Math.max(processing, 0), pct: total > 0 ? Math.round((Math.max(processing, 0) / total) * 100) : 0 },
    { status: 'CANCELLED',  count: Math.max(cancelled, 0),  pct: total > 0 ? Math.round((Math.max(cancelled, 0) / total) * 100) : 0 },
  ];

  return (
    <div>
      <PageHeader title="Reports" />

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <SummaryMetricCard label="Total Orders"     value={total} />
        <SummaryMetricCard label="Pending Orders"   value={pending} />
        <SummaryMetricCard label="Completed Orders" value={completed} />
        <SummaryMetricCard label="Completion Rate"  value={`${completionRate}%`} />
      </div>

      {/* Order Status Breakdown */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-8">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Order Status Breakdown</h2>
        <div className="space-y-4">
          {statusRows.map(({ status, count, pct }) => {
            const colors = STATUS_COLORS[status] || { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-800', dot: 'bg-gray-400' };
            return (
              <div key={status}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className={`inline-block h-2.5 w-2.5 rounded-full ${colors.dot}`} />
                    <span className="text-sm font-medium text-gray-700">{status}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-500">{count} orders</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors.bg} ${colors.text} border ${colors.border}`}>
                      {pct}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className={`${colors.dot} h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Orders */}
      {data?.recentOrders && data.recentOrders.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Recent Orders</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {data.recentOrders.map((order) => {
                  const sc = STATUS_COLORS[order.status] || {};
                  return (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-gray-900">{order.orderNumber}</td>
                      <td className="px-4 py-3 text-gray-700">{order.customerName}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${sc.bg} ${sc.text}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-gray-900">
                        {Number(order.amount).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
