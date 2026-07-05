import { SkeletonRow } from './SkeletonRow';

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <div className='bg-white shadow rounded-lg overflow-hidden animate-pulse'>
      <div className='bg-gray-50 px-6 py-3 flex gap-6'>
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className='h-3 bg-gray-200 rounded w-16'></div>
        ))}
      </div>
      <table className='min-w-full divide-y divide-gray-200'>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonRow key={i} cols={cols} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

