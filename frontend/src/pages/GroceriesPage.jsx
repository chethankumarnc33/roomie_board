import { useState } from 'react';
import {
  Minus,
  Package,
  Check,
  Plus,
  Refrigerator,
  RotateCcw,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import LoadingState from '../components/common/LoadingState';
import StatusBadge from '../components/common/StatusBadge';
import GroceryFormModal from '../components/modals/GroceryFormModal';
import { useBoard } from '../hooks/useBoard';

function GroceriesPage() {
  const {
    groceries,
    fridgeItems,
    stats,
    isLoading,
    pendingActionIds,
    addGrocery,
    toggleGroceryPurchased,
    deleteGrocery,
    takeFridgeItem,
    removeOutOfStockFridgeItem,
  } = useBoard();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const purchasedCount = stats.totalGroceries - stats.pendingGroceries;
  const availableFridgeUnits = fridgeItems.reduce((total, item) => total + item.quantity, 0);
  const inStockFridgeItems = fridgeItems.filter((item) => item.quantity > 0).length;

  if (isLoading) {
    return <LoadingState message="Loading grocery list..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-xl bg-slate-100 px-3 py-1.5 font-medium text-slate-700 tabular-nums">
            {stats.totalGroceries} Total Items
          </span>
          <span className="rounded-xl bg-amber-50 px-3 py-1.5 font-medium text-amber-700 tabular-nums">
            {stats.pendingGroceries} Needed
          </span>
          <span className="rounded-xl bg-emerald-50 px-3 py-1.5 font-medium text-emerald-700 tabular-nums">
            {purchasedCount} Purchased
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Grocery
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Refrigerator className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Fridge</h2>
              <p className="text-sm text-slate-500">
                {availableFridgeUnits} available units across {inStockFridgeItems} in-stock items
              </p>
            </div>
          </div>
        </div>

        {fridgeItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Package className="h-8 w-8 text-slate-300" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900">Nothing in the fridge yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              Mark a shopping-list item as purchased to add it to the fridge.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {fridgeItems.map((item) => {
              const actionId = `fridge-${item._id}`;
              const isPending = pendingActionIds.includes(actionId);

              return (
                <div
                  key={item._id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-sm font-semibold text-slate-900">{item.name}</h3>
                      {item.quantity === 0 && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                          Stock over
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      Available count:{' '}
                      <span className="font-semibold tabular-nums text-slate-700">
                        {item.quantity}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.quantity > 0 ? (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => takeFridgeItem(item._id)}
                        aria-label={`Take one ${item.name} from the fridge`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => removeOutOfStockFridgeItem(item._id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">Shopping List</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Items the household needs to buy; this list is separate from the fridge.
          </p>
        </div>
        {groceries.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <ShoppingCart className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              Your grocery list is empty
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Add shared food, drinks, or household supplies to keep everyone in sync.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {groceries.map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3
                      className={`text-sm font-semibold ${
                        item.purchased
                          ? 'text-slate-400 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {item.name}
                    </h3>
                    <StatusBadge status={item.purchased ? 'Purchased' : 'Needed'} />
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Quantity: <span className="text-slate-700">{item.quantity}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pendingActionIds.includes(item._id)}
                    onClick={() => toggleGroceryPurchased(item._id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium disabled:opacity-50 transition-colors ${
                      item.purchased
                        ? 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {item.purchased ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Undo Purchased
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Mark Purchased
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={pendingActionIds.includes(item._id)}
                    onClick={() => deleteGrocery(item._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100 disabled:opacity-50 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <GroceryFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={addGrocery}
      />
    </div>
  );
}

export default GroceriesPage;
