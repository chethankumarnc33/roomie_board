import api from './api';

export const fridgeService = {
  async getItems() {
    const response = await api.get('/fridge');
    return response.data.data || [];
  },

  async takeOne(itemId) {
    const response = await api.post(`/fridge/${itemId}/take`, { delta: -1 });
    return response.data.data;
  },

  async removeOutOfStock(itemId) {
    const response = await api.delete(`/fridge/${itemId}`);
    return response.data.data;
  },
};
