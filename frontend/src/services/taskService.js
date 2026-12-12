import api from './api';

export const taskService = {
  async getTasks(status) {
    const params = status && status !== 'All' ? { status } : undefined;
    const response = await api.get('/tasks', { params });
    return response.data.data || [];
  },

  async getTaskById(taskId) {
    const response = await api.get(`/tasks/${taskId}`);
    return response.data.data;
  },

  async createTask(payload) {
    const response = await api.post('/tasks', payload);
    return response.data.data;
  },

  async updateTask(taskId, payload) {
    const response = await api.put(`/tasks/${taskId}`, payload);
    return response.data.data;
  },

  async deleteTask(taskId) {
    const response = await api.delete(`/tasks/${taskId}`);
    return response.data.data;
  },
};
