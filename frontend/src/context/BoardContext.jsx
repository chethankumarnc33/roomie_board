import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BoardContext } from './boardContextObject';
import { extractApiError } from '../services/api';
import { fridgeService } from '../services/fridgeService';
import { groceryService } from '../services/groceryService';
import { taskService } from '../services/taskService';

export function BoardProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [groceries, setGroceries] = useState([]);
  const [fridgeItems, setFridgeItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendingActionIds, setPendingActionIds] = useState([]);
  const [notification, setNotification] = useState(null);

  const toastTimerRef = useRef(null);
  const pendingIdsRef = useRef(new Set());

  const showNotification = useCallback((type, message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    setNotification({ id: Date.now(), type, message });

    toastTimerRef.current = setTimeout(() => {
      setNotification(null);
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  const dismissNotification = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setNotification(null);
  }, []);

  const markActionPending = useCallback((id, active) => {
    if (active) {
      pendingIdsRef.current.add(id);
    } else {
      pendingIdsRef.current.delete(id);
    }
    setPendingActionIds(Array.from(pendingIdsRef.current));
  }, []);

  const fetchBoardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [fetchedTasks, fetchedGroceries, fetchedFridgeItems] = await Promise.all([
        taskService.getTasks(),
        groceryService.getGroceries(),
        fridgeService.getItems(),
      ]);
      setTasks(fetchedTasks);
      setGroceries(fetchedGroceries);
      setFridgeItems(fetchedFridgeItems);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load household data.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      taskService.getTasks(),
      groceryService.getGroceries(),
      fridgeService.getItems(),
    ])
      .then(([fetchedTasks, fetchedGroceries, fetchedFridgeItems]) => {
        if (!active) return;
        setTasks(fetchedTasks);
        setGroceries(fetchedGroceries);
        setFridgeItems(fetchedFridgeItems);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, 'Failed to load household data.'));
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const addTask = useCallback(
    async (taskData) => {
      try {
        const payload = {
          title: taskData.title.trim(),
          description: taskData.description?.trim() || '',
          assignedTo: taskData.assignedTo.trim(),
          dueDate: taskData.dueDate || null,
          status: taskData.status || 'Pending',
        };

        const created = await taskService.createTask(payload);
        setTasks((prev) => [created, ...prev]);
        showNotification('success', `Task "${created.title}" added.`);
        return created;
      } catch (err) {
        const message = extractApiError(err, 'Failed to add task.');
        showNotification('error', message);
        throw new Error(message);
      }
    },
    [showNotification]
  );

  const updateTask = useCallback(
    async (taskId, updates) => {
      try {
        const payload = {
          title: updates.title.trim(),
          description: updates.description?.trim() || '',
          assignedTo: updates.assignedTo.trim(),
          dueDate: updates.dueDate || null,
          status: updates.status || 'Pending',
        };

        const updated = await taskService.updateTask(taskId, payload);
        setTasks((prev) =>
          prev.map((task) => (task._id === taskId ? updated : task))
        );
        showNotification('success', `Task "${updated.title}" updated.`);
        return updated;
      } catch (err) {
        const message = extractApiError(err, 'Failed to update task.');
        showNotification('error', message);
        throw new Error(message);
      }
    },
    [showNotification]
  );

  const toggleTaskStatus = useCallback(
    async (taskId) => {
      if (pendingIdsRef.current.has(taskId)) return;

      const target = tasks.find((task) => task._id === taskId);
      if (!target) return;

      const nextStatus = target.status === 'Completed' ? 'Pending' : 'Completed';
      markActionPending(taskId, true);

      try {
        const updated = await taskService.updateTask(taskId, { status: nextStatus });
        setTasks((prev) =>
          prev.map((task) => (task._id === taskId ? updated : task))
        );
        showNotification('success', `Task marked as ${updated.status}.`);
      } catch (err) {
        showNotification('error', extractApiError(err, 'Failed to update task status.'));
      } finally {
        markActionPending(taskId, false);
      }
    },
    [tasks, markActionPending, showNotification]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      if (pendingIdsRef.current.has(taskId)) return;

      markActionPending(taskId, true);

      try {
        await taskService.deleteTask(taskId);
        setTasks((prev) => prev.filter((task) => task._id !== taskId));
        showNotification('success', 'Task deleted successfully.');
      } catch (err) {
        showNotification('error', extractApiError(err, 'Failed to delete task.'));
      } finally {
        markActionPending(taskId, false);
      }
    },
    [markActionPending, showNotification]
  );

  const addGrocery = useCallback(
    async (groceryData) => {
      try {
        const payload = {
          name: groceryData.name.trim(),
          quantity: groceryData.quantity?.trim() || '1',
          purchased: Boolean(groceryData.purchased),
        };

        const created = await groceryService.createGrocery(payload);
        setGroceries((prev) => [created, ...prev]);
        showNotification('success', `Added "${created.name}" to groceries.`);
        return created;
      } catch (err) {
        const message = extractApiError(err, 'Failed to add grocery item.');
        showNotification('error', message);
        throw new Error(message);
      }
    },
    [showNotification]
  );

  const toggleGroceryPurchased = useCallback(
    async (groceryId) => {
      if (pendingIdsRef.current.has(groceryId)) return;

      const target = groceries.find((item) => item._id === groceryId);
      if (!target) return;

      markActionPending(groceryId, true);

      try {
        const updated = await groceryService.updateGrocery(groceryId, {
          purchased: !target.purchased,
        });
        setGroceries((prev) =>
          prev.map((item) => (item._id === groceryId ? updated : item))
        );
        let updatedFridgeItems;
        try {
          updatedFridgeItems = await fridgeService.getItems();
        } catch (err) {
          showNotification(
            'error',
            `Purchase status changed, but the fridge could not refresh: ${extractApiError(
              err,
              'Please reload the page.'
            )}`
          );
          return;
        }
        setFridgeItems(updatedFridgeItems);
        showNotification(
          'success',
          updated.purchased
            ? `"${updated.name}" marked as purchased.`
            : `"${updated.name}" marked as needed.`
        );
      } catch (err) {
        showNotification('error', extractApiError(err, 'Failed to update grocery item.'));
      } finally {
        markActionPending(groceryId, false);
      }
    },
    [groceries, markActionPending, showNotification]
  );

  const deleteGrocery = useCallback(
    async (groceryId) => {
      if (pendingIdsRef.current.has(groceryId)) return;

      markActionPending(groceryId, true);

      try {
        await groceryService.deleteGrocery(groceryId);
        setGroceries((prev) => prev.filter((item) => item._id !== groceryId));
        showNotification('success', 'Grocery item deleted.');
      } catch (err) {
        showNotification('error', extractApiError(err, 'Failed to delete grocery item.'));
      } finally {
        markActionPending(groceryId, false);
      }
    },
    [markActionPending, showNotification]
  );

  const takeFridgeItem = useCallback(
    async (itemId) => {
      const actionId = `fridge-${itemId}`;
      if (pendingIdsRef.current.has(actionId)) return;

      markActionPending(actionId, true);

      try {
        const updated = await fridgeService.takeOne(itemId);
        setFridgeItems((prev) =>
          prev.map((item) => (item._id === itemId ? updated : item))
        );
        showNotification(
          'success',
          updated.quantity === 0
            ? `"${updated.name}" is now out of stock.`
            : `One "${updated.name}" taken from the fridge.`
        );
      } catch (err) {
        showNotification('error', extractApiError(err, 'Failed to update fridge quantity.'));
      } finally {
        markActionPending(actionId, false);
      }
    },
    [markActionPending, showNotification]
  );

  const removeOutOfStockFridgeItem = useCallback(
    async (itemId) => {
      const actionId = `fridge-${itemId}`;
      if (pendingIdsRef.current.has(actionId)) return;

      markActionPending(actionId, true);

      try {
        await fridgeService.removeOutOfStock(itemId);
        setFridgeItems((prev) => prev.filter((item) => item._id !== itemId));
        showNotification('success', 'Out-of-stock item removed from the fridge.');
      } catch (err) {
        showNotification(
          'error',
          extractApiError(err, 'Failed to remove out-of-stock fridge item.')
        );
      } finally {
        markActionPending(actionId, false);
      }
    },
    [markActionPending, showNotification]
  );

  const stats = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const pendingTasks = totalTasks - completedTasks;
    const totalGroceries = groceries.length;
    const pendingGroceries = groceries.filter((g) => !g.purchased).length;

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      totalGroceries,
      pendingGroceries,
    };
  }, [tasks, groceries]);

  const value = {
    tasks,
    groceries,
    fridgeItems,
    stats,
    isLoading,
    error,
    pendingActionIds,
    notification,
    dismissNotification,
    refreshBoard: fetchBoardData,
    addTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    addGrocery,
    toggleGroceryPurchased,
    deleteGrocery,
    takeFridgeItem,
    removeOutOfStockFridgeItem,
  };

  return <BoardContext.Provider value={value}>{children}</BoardContext.Provider>;
}
