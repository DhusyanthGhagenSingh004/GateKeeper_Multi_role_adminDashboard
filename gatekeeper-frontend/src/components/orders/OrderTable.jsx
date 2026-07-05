import { usePermissions } from '../../hooks/usePermissions';

const STATUS_STYLES = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export function OrderTable({ orders, onView, onEdit, onDelete }) {
  const { can } = usePermissions();

  return (
    <div>
      <div className='hidden md:block overflow-x-auto'>
        <table className='min-w-full divide-y divide-gray-200'>
          <thead className='bg-gray-50'>
            <tr>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Order #</th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Customer</th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Email</th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Status</th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Amount</th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Assigned To</th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Created</th>
              <th className='px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider'>Actions</th>
            </tr>
          </thead>
          <tbody className='bg-white divide-y divide-gray-200'>
            {orders.map(function(order) {
              return (
                <tr key={order.id} className='hover:bg-gray-50'>
                  <td className='px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900'>{order.orderNumber}</td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-900'>{order.customerName}</td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500'>{order.customerEmail}</td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm'>
                    <span className={'inline-flex px-2 py-1 text-xs font-semibold rounded-full ' + (STATUS_STYLES[order.status] || 'bg-gray-100 text-gray-800')}>{order.status}</span>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-900'>{Number(order.amount).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500'>{order.assignedTo?.name || '-'}</td>
                  <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500'>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2'>
                    <button onClick={function() { onView(order); }} className='text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded'>View</button>
                    {can('orders', 'edit') && (
                      <button onClick={function() { onEdit(order); }} className='text-indigo-600 hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded'>Edit</button>
                    )}
                    {can('orders', 'delete') && (
                      <button onClick={function() { onDelete(order); }} className='text-red-600 hover:text-red-900 focus:outline-none focus:ring-2 focus:ring-red-500 rounded'>Delete</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className='md:hidden space-y-3'>
        {orders.map(function(order) {
          return (
            <div key={order.id} className='bg-white border border-gray-200 rounded-lg p-4 space-y-3'>
              <div className='flex items-start justify-between'>
                <div>
                  <p className='text-sm font-mono font-medium text-gray-900'>{order.orderNumber}</p>
                  <p className='text-sm text-gray-900'>{order.customerName}</p>
                </div>
                <span className={'inline-flex px-2 py-1 text-xs font-semibold rounded-full ' + (STATUS_STYLES[order.status] || 'bg-gray-100 text-gray-800')}>{order.status}</span>
              </div>
              <div className='grid grid-cols-2 gap-2 text-xs text-gray-500'>
                <p>Amount: <span className='text-gray-900 font-medium'>{Number(order.amount).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span></p>
                <p>Created: {new Date(order.createdAt).toLocaleDateString()}</p>
                <p>Email: {order.customerEmail}</p>
                <p>Assigned: {order.assignedTo?.name || '-'}</p>
              </div>
              <div className='flex gap-2 pt-1 border-t border-gray-100'>
                <button onClick={function() { onView(order); }} className='text-xs font-medium text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1'>View</button>
                {can('orders', 'edit') && (
                  <button onClick={function() { onEdit(order); }} className='text-xs font-medium text-indigo-600 hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1'>Edit</button>
                )}
                {can('orders', 'delete') && (
                  <button onClick={function() { onDelete(order); }} className='text-xs font-medium text-red-600 hover:text-red-900 focus:outline-none focus:ring-2 focus:ring-red-500 rounded px-2 py-1'>Delete</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

