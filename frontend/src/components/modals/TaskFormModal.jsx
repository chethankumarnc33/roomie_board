import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal';
import { BASIC_TASKS, HOUSEHOLD_INFO } from '../../utils/householdConfig';

function getInitialTaskState(initialTask) {
  if (!initialTask) {
    return {
      title: '',
      description: '',
      assignedTo: HOUSEHOLD_INFO.members[0] || '',
      dueDate: '',
      status: 'Pending',
    };
  }

  return {
    title: initialTask.title || '',
    description: initialTask.description || '',
    assignedTo: initialTask.assignedTo || '',
    dueDate: initialTask.dueDate ? initialTask.dueDate.slice(0, 10) : '',
    status: initialTask.status || 'Pending',
  };
}

function TaskFormBody({ initialTask, onClose, onSubmit }) {
  const [formData, setFormData] = useState(() => getInitialTaskState(initialTask));
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const selectedAssignee = HOUSEHOLD_INFO.members.includes(formData.assignedTo)
    ? formData.assignedTo
    : formData.assignedTo
      ? 'custom'
      : '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!formData.title.trim()) {
      setError('Please enter a task title.');
      return;
    }

    if (!formData.assignedTo.trim()) {
      setError('Please specify an assigned household member.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await onSubmit(formData);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save task.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      {!initialTask && (
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">
            Quick basic task
          </p>
          <div className="flex flex-wrap gap-2">
            {BASIC_TASKS.map((taskName) => (
              <button
                key={taskName}
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    title: taskName,
                  }))
                }
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  formData.title === taskName
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700'
                }`}
              >
                {taskName}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="task-title" className="block text-sm font-medium text-slate-700 mb-1.5">
          Task Title
        </label>
        <input
          id="task-title"
          type="text"
          placeholder="e.g., Wipe kitchen counters"
          value={formData.title}
          onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      <div>
        <label
          htmlFor="task-description"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Description <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="task-description"
          rows={2}
          placeholder="Add brief notes for roommates..."
          value={formData.description}
          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="task-assignee"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Assigned To
          </label>
          <select
            id="task-assignee"
            value={selectedAssignee}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                assignedTo: e.target.value === 'custom' ? '' : e.target.value,
              }))
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="" disabled>
              Select a household member
            </option>
            {HOUSEHOLD_INFO.members.map((member) => (
              <option key={member} value={member}>
                {member}
              </option>
            ))}
            <option value="custom">Other (enter a name)</option>
          </select>
          {selectedAssignee === 'custom' && (
            <input
              type="text"
              placeholder="Enter assignee name"
              value={formData.assignedTo}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, assignedTo: e.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          )}
        </div>

        <div>
          <label
            htmlFor="task-due-date"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Due Date
          </label>
          <input
            id="task-due-date"
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData((prev) => ({ ...prev, dueDate: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      <div>
        <label htmlFor="task-status" className="block text-sm font-medium text-slate-700 mb-1.5">
          Status
        </label>
        <select
          id="task-status"
          value={formData.status}
          onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        >
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting
            ? initialTask
              ? 'Saving...'
              : 'Adding...'
            : initialTask
              ? 'Save Changes'
              : 'Add Task'}
        </button>
      </div>
    </form>
  );
}

function TaskFormModal({ isOpen, onClose, onSubmit, initialTask = null }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialTask ? 'Edit Task' : 'Add Household Task'}
      subtitle={
        initialTask
          ? 'Update chore details, assignee, or completion status.'
          : 'Assign a new chore or reminder to a roommate.'
      }
    >
      {isOpen && (
        <TaskFormBody
          key={initialTask?._id || 'new-task'}
          initialTask={initialTask}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Modal>
  );
}

export default TaskFormModal;
