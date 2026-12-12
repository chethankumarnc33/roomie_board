import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Plus,
  ShoppingBasket,
  User,
} from 'lucide-react';
import LoadingState from '../components/common/LoadingState';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import GroceryFormModal from '../components/modals/GroceryFormModal';
import TaskFormModal from '../components/modals/TaskFormModal';
import { useBoard } from '../hooks/useBoard';
import { formatDisplayDate } from '../utils/dateUtils';

function DashboardPage() {
  const {
    tasks,
    groceries,
    stats,
    isLoading,
    pendingActionIds,
    addTask,
    toggleTaskStatus,
    addGrocery,
    toggleGroceryPurchased,
  } = useBoard();

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isGroceryModalOpen, setIsGroceryModalOpen] = useState(false);

  const recentTasks = tasks.slice(0, 4);
  const pendingGroceries = groceries.filter((item) => !item.purchased).slice(0, 4);

  if (isLoading) {
    return <LoadingState message="Loading RoomieBoard dashboard..." />;
  }

  return (
    <div className="space-y-6">
      <section aria-label="Household summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tasks"
          value={stats.totalTasks}
          subtitle="Shared chores across household"
          icon={ClipboardList}
          tone="slate"
        />
        <StatCard
          title="Completed Tasks"
          value={stats.completedTasks}
          subtitle="Finished and checked off"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          title="Pending Tasks"
          value={stats.pendingTasks}
          subtitle="Waiting to be completed"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Grocery Items"
          value={stats.totalGroceries}
          subtitle={`${stats.pendingGroceries} needed on next trip`}
          icon={ShoppingBasket}
          tone="teal"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Tasks */}
        <div className="flex flex-col rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Tasks</h2>
              <p className="text-xs text-slate-500">Latest household chores and deadlines</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsTaskModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-emerald-700 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Quick Add Task
              </button>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="flex-1 divide-y divide-slate-100 px-6">
            {recentTasks.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No tasks added yet. Use Quick Add Task to create one.
              </p>
            ) : (
              recentTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      disabled={pendingActionIds.includes(task._id)}
                      onClick={() => toggleTaskStatus(task._id)}
                      aria-label={`Toggle ${task.title}`}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors disabled:opacity-50 ${
                        task.status === 'Completed'
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white hover:border-emerald-500'
                      }`}
                    >
                      {task.status === 'Completed' && <Check className="h-3.5 w-3.5" />}
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm font-medium ${
                          task.status === 'Completed'
                            ? 'text-slate-400 line-through'
                            : 'text-slate-800'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          {task.assignedTo}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {formatDisplayDate(task.dueDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <StatusBadge status={task.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Grocery Items */}
        <div className="flex flex-col rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Pending Grocery Items
              </h2>
              <p className="text-xs text-slate-500">Supplies still waiting to be picked up</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsGroceryModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-emerald-700 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Quick Add Grocery
              </button>
              <Link
                to="/groceries"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="flex-1 divide-y divide-slate-100 px-6">
            {pendingGroceries.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                {groceries.length === 0
                  ? 'No grocery items added yet. Use Quick Add Grocery to add one.'
                  : 'All grocery items have been purchased!'}
              </p>
            ) : (
              pendingGroceries.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{item.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>

                  <button
                    type="button"
                    disabled={pendingActionIds.includes(item._id)}
                    onClick={() => toggleGroceryPurchased(item._id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 transition-colors"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark Purchased
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <TaskFormModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={addTask}
      />

      <GroceryFormModal
        isOpen={isGroceryModalOpen}
        onClose={() => setIsGroceryModalOpen(false)}
        onSubmit={addGrocery}
      />
    </div>
  );
}

export default DashboardPage;
