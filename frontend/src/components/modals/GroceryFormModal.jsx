import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal';

function GroceryFormBody({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({ name: '', quantity: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!formData.name.trim()) {
      setError('Please enter a grocery item name.');
      return;
    }

    const quantity = formData.quantity.trim();
    if (quantity && (!/^\d+$/.test(quantity) || !Number.isSafeInteger(Number(quantity)) || Number(quantity) < 1)) {
      setError('Quantity must be a positive whole number.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await onSubmit({
        name: formData.name,
        quantity: quantity || '1',
        purchased: false,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to add grocery item.');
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

      <div>
        <label htmlFor="grocery-name" className="block text-sm font-medium text-slate-700 mb-1.5">
          Item Name
        </label>
        <input
          id="grocery-name"
          type="text"
          placeholder="e.g., Almond Milk"
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      <div>
        <label
          htmlFor="grocery-quantity"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Quantity <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <input
          id="grocery-quantity"
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          placeholder="e.g., 2"
          value={formData.quantity}
          onChange={(e) => setFormData((prev) => ({ ...prev, quantity: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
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
          {isSubmitting ? 'Adding...' : 'Add Item'}
        </button>
      </div>
    </form>
  );
}

function GroceryFormModal({ isOpen, onClose, onSubmit }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Grocery Item"
      subtitle="Add shared household supplies or groceries to buy."
    >
      {isOpen && <GroceryFormBody onClose={onClose} onSubmit={onSubmit} />}
    </Modal>
  );
}

export default GroceryFormModal;
