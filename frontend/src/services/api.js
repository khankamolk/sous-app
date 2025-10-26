import axios from 'axios';
import { API_BASE_URL } from '../constants/theme';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Parse recipe from URL
 */
export const parseRecipe = async (url) => {
  try {
    const response = await api.post('/recipe/parse', { url });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || 
      'Failed to parse recipe. Please check the URL and try again.'
    );
  }
};

/**
 * Get cooking context for voice assistant
 */
export const getCookingContext = async (recipe, currentStep) => {
  try {
    const response = await api.post('/recipe/cooking-context', {
      recipe,
      currentStep,
    });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || 
      'Failed to get cooking context.'
    );
  }
};

/**
 * Health check
 */
export const healthCheck = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL.replace('/api', '')}/health`);
    return response.data;
  } catch (error) {
    throw new Error('Cannot connect to server');
  }
};

export default api;
