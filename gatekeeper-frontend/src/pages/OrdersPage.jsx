import { useState } from 'react';
import { useOrders, useDeleteOrder } from '../queries/useOrders';
import { OrderTable } from '../components/orders/OrderTable';
import { OrderFilters } from '../components/orders/OrderFilters';
import { OrderDetailModal } from '../components/orders/OrderDetailModal';
import { OrderEditModal } from '../components/orders/OrderEditModal';
import { OrderCreateModal } from '../components/orders/OrderCreateModal';
import { OrderDeleteDialog } from '../components/orders/OrderDeleteDialog';
import { PageHeader } from '../components/ui/PageHeader';
import { SkeletonTable } from '../components/ui/SkeletonTable';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { usePermissions } from '../hooks/usePermissions';
import toast from 'react-hot-toast';

export function OrdersPage() {
  const [filters, setFilters] = useState({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' });
  const { data, isLoading, isError, error, refetch } = useOrders(filters);
  const deleteOrder = useDeleteOrder();
  const { can } = usePermissions();

  const [viewOrder, setViewOrder] = useState(null);
  const [editOrder, setEditOrder] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  async function handleDelete(order) {
    try {
      await deleteOrder.mutateAsync(order.id);
      toast.success('Order deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete order');
    }
  }

  function handleFilterChange(newFilters) {
    setFilters(newFilters);
  }

  return (
    <div>
      <PageHeader title='Orders'>
        {can('orders', 'create') && (
          <button
            onClick={() => setCreateOpen(true)}
            className='inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
          >
            + New Order
          </button>
        )}
      </PageHeader>

      <OrderFilters filters={filters} onChange={handleFilterChange} />

      {isLoading && <SkeletonTable rows={8} cols={8} />}

      {isError && <ErrorState message={error?.message} onRetry={function() { refetch(); }} />}

      {!isLoading && !isError && data && data.data && data.data.length === 0 && (
        <EmptyState
          title={filters.search || filters.status ? 'No matching orders' : 'No orders found'}
          description={filters.search || filters.status ? 'Try adjusting your search or filter criteria.' : 'Orders will appear here once they are created.'}
        />
      )}

      {!isLoading && !isError && data && data.data && data.data.length > 0 && (
        <div>
          <div className='bg-white shadow rounded-lg overflow-hidden'>
            <OrderTable
              orders={data.data}
              onView={setViewOrder}
              onEdit={setEditOrder}
              onDelete={setDeleteTarget}
            />
          </div>

          <div className='flex flex-col sm:flex-row items-center justify-between mt-4 gap-4'>
            <p className='text-sm text-gray-500'>
              Page {data.meta.page} of {data.meta.totalPages} ({data.meta.total} orders)
            </p>
            <div className='flex gap-2'>
              <button
                onClick={function() { setFilters(function(f) { return { ...f, page: f.page - 1 }; }); }}
                disabled={data.meta.page <= 1}
                className='px-3 py-1.5 text-sm font-medium border border-gray-300 rounded-md disabled:opacity-50 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500'
              >
                Previous
              </button>
              <button
                onClick={function() { setFilters(function(f) { return { ...f, page: f.page + 1 }; }); }}
                disabled={data.meta.page >= data.meta.totalPages}
                className='px-3 py-1.5 text-sm font-medium border border-gray-300 rounded-md disabled:opacity-50 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500'
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      <OrderDetailModal isOpen={!!viewOrder} onClose={function() { setViewOrder(null); }} order={viewOrder} />
      <OrderEditModal isOpen={!!editOrder} onClose={function() { setEditOrder(null); }} order={editOrder} />
      <OrderCreateModal isOpen={createOpen} onClose={function() { setCreateOpen(false); }} />
      <OrderDeleteDialog
        isOpen={!!deleteTarget}
        onClose={function() { setDeleteTarget(null); }}
        order={deleteTarget}
        onConfirm={handleDelete}
        isLoading={deleteOrder.isPending}
      />
    </div>
  );
}

