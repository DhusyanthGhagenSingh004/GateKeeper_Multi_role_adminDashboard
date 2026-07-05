import { useDashboardSummary } from '../queries/useDashboardSummary';
import { SummaryCard } from '../components/dashboard/SummaryCard';
import { StatCardSkeleton } from '../components/ui/StatCardSkeleton';
import { SkeletonTable } from '../components/ui/SkeletonTable';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';

const STATUS_STYLES = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

const CARD_CONFIG = {
  totalOrders: { label: 'Total Orders', color: 'blue' },
  pendingOrders: { label: 'Pending Orders', color: 'yellow' },
  completedOrders: { label: 'Completed Orders', color: 'green' },
  totalUsers: { label: 'Total Users', color: 'purple' },
};

export function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useDashboardSummary();

  if (isLoading) {
    return (
      <div>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
        <SkeletonTable rows={5} cols={5} />
      </div>
    );
  }

  if (isError) {
    return <ErrorState message={error?.message} onRetry={function() { refetch(); }} />;
  }

  if (!data) {
    return <EmptyState title='No dashboard data' description='Unable to load dashboard summary.' />;
  }

  const summaryKeys = Object.keys(CARD_CONFIG).filter(function(key) { return key in data; });
  const recentOrders = data.recentOrders || [];

  return (
    <div>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
        {summaryKeys.map(function(key) {
          return (
            <SummaryCard
              key={key}
              title={CARD_CONFIG[key].label}
              value={data[key]}
              color={CARD_CONFIG[key].color}
            />
          );
        })}
      </div>

      {recentOrders.length === 0 ? (
        <EmptyState title='No recent orders' description='There are no orders to display yet.' />
      ) : (
        <div>
          <h2 className='text-lg font-semibold text-gray-900 mb-4'>Recent Orders</h2>
          <div className='bg-white shadow rounded-lg overflow-hidden'>
            <table className='min-w-full divide-y divide-gray-200'>
              <thead className='bg-gray-50'>
                <tr>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Order #</th>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Customer</th>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Status</th>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Amount</th>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Created</th>
                </tr>
              </thead>
              <tbody className='bg-white divide-y divide-gray-200'>
                {recentOrders.map(function(order) {
                  var statusStyle = STATUS_STYLES[order.status] || 'bg-gray-100 text-gray-800';
                  return (
                    <tr key={order.id} className='hover:bg-gray-50'>
                      <td className='px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900'>{order.orderNumber}</td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-900'>{order.customerName}</td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm'>
                        <span className={'inline-flex px-2 py-1 text-xs font-semibold rounded-full ' + statusStyle}>{order.status}</span>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-900'>{Number(order.amount).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500'>{new Date(order.createdAt).toLocaleDateString()}</td>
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

