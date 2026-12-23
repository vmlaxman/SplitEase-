
import { Pencil, Trash2 } from 'lucide-react';

function ExpenseCard({
  expense,
  group,
  currentUser,
  formatCurrency,
  onEdit,
  onDelete,
}) {
  const payer = group?.members?.find(
    (member) => member.id === expense.paidBy
  );

  const isGroupCreator =
    group?.createdBy === currentUser?.id;

  const splitLabels = {
    equal: 'Equal Split',
    exact: 'Exact Split',
    percentage: 'Percentage Split',
  };

  const splitLabel =
    splitLabels[expense.splitType] || 'Equal Split';

  return (
    <article className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">

      {/* Expense Details */}
      <div className="min-w-0 flex-1">
        <h3 className="break-words font-semibold text-gray-900">
          {expense.description}
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          {group?.name || 'Unknown Group'} · Paid by{' '}
          {payer?.name || 'Unknown'}
        </p>

        <p className="mt-1 text-xs text-gray-400">
          {expense.participants?.length || 0} participants
          {' · '}
          {splitLabel}
        </p>

        {/* Individual Split Details */}
        {expense.splitDetails?.length > 0 && (
          <div className="mt-3 space-y-2 rounded-lg bg-gray-50 p-3">
            {expense.splitDetails.map((share) => {
              const member = group?.members?.find(
                (item) => item.id === share.memberId
              );

              return (
                <div
                  key={share.memberId}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-xs text-gray-600">
                    {member?.name || 'Member'}
                  </span>

                  <span className="text-xs font-medium text-gray-700">
                    {formatCurrency(share.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Amount and Actions */}
      <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-3 sm:min-w-36 sm:flex-col sm:items-end sm:border-0 sm:pt-0">

        <span className="text-lg font-bold text-emerald-600">
          {formatCurrency(expense.amount)}
        </span>

        {isGroupCreator && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onEdit(expense)}
              title="Edit expense"
              aria-label="Edit expense"
              className="rounded-lg p-2 text-blue-500 transition-colors hover:bg-blue-50 hover:text-blue-700"
            >
              <Pencil size={19} />
            </button>

            <button
              type="button"
              onClick={() => onDelete(expense.id)}
              title="Delete expense"
              aria-label="Delete expense"
              className="rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 size={19} />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default ExpenseCard;
