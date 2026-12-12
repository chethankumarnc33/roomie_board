import api from './api';

export const groceryService = {
  async getGroceries() {
    const response = await api.get('/groceries');
    return response.data.data || [];
  },

  async createGrocery(payload) {
    const response = await api.post('/groceries', payload);
    return response.data.data;
  },

  async updateGrocery(groceryId, payload) {
    const response = await api.put(`/groceries/${groceryId}`, payload);
    return response.data.data;
  },

  async deleteGrocery(groceryId) {
    const response = await api.delete(`/groceries/${groceryId}`);
    return response.data.data;
  },
};
