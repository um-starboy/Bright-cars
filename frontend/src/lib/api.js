import { supabase } from './supabaseClient.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function getAuthHeaders() {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse(res) {
  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    throw new Error(body?.error || `Request failed with status ${res.status}`);
  }
  return body;
}

export const api = {
  // ---- Public: Cars ----
  async getCars(filters = {}) {
    const params = new URLSearchParams(
      Object.entries(filters).filter(([, v]) => v !== undefined && v !== '')
    );
    const res = await fetch(`${API_URL}/cars?${params.toString()}`);
    return handleResponse(res);
  },

  async getCarFilters() {
    const res = await fetch(`${API_URL}/cars/filters`);
    return handleResponse(res);
  },

  async getCarById(id) {
    const res = await fetch(`${API_URL}/cars/${id}`);
    return handleResponse(res);
  },

  // ---- Admin: Cars ----
  async createCar(carData) {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/cars`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(carData),
    });
    return handleResponse(res);
  },

  async updateCar(id, carData) {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/cars/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(carData),
    });
    return handleResponse(res);
  },

  async deleteCar(id) {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/cars/${id}`, {
      method: 'DELETE',
      headers,
    });
    return handleResponse(res);
  },

  async addCarImage(carId, imageData) {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/cars/${carId}/images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(imageData),
    });
    return handleResponse(res);
  },

  async deleteCarImage(carId, imageId) {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/cars/${carId}/images/${imageId}`, {
      method: 'DELETE',
      headers,
    });
    return handleResponse(res);
  },

  // ---- Admin: Image upload ----
  async uploadImage(file) {
    const headers = await getAuthHeaders();
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      headers, // don't set Content-Type manually — browser sets multipart boundary
      body: formData,
    });
    return handleResponse(res);
  },

  // ---- Public: Inquiries ----
  async submitInquiry(inquiryData) {
    const res = await fetch(`${API_URL}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inquiryData),
    });
    return handleResponse(res);
  },

  // ---- Admin: Inquiries ----
  async getInquiries() {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/inquiries`, { headers });
    return handleResponse(res);
  },

  async updateInquiryStatus(id, status) {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/inquiries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({ status }),
    });
    return handleResponse(res);
  },

  // ---- Public: Sell Your Car ----
  async uploadSellImages(files) {
    const formData = new FormData();
    for (const file of files) {
      formData.append('images', file);
    }
    const res = await fetch(`${API_URL}/upload/sell`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse(res);
  },

  async submitSellRequest(payload) {
    const res = await fetch(`${API_URL}/sell`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  // ---- Admin: Sell submissions ----
  async getSellSubmissions() {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/sell`, { headers });
    return handleResponse(res);
  },

  async updateSellSubmissionStatus(id, status) {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/sell/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({ status }),
    });
    return handleResponse(res);
  },
};
