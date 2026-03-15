const API_BASE = 'http://localhost:3001/api';

function getHeaders(): HeadersInit {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: getHeaders(),
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Anfrage fehlgeschlagen' }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }

  return res.json();
}

// Auth
export const api = {
  register: (data: { email: string; password: string; firstName: string; lastName: string; zipCode?: string }) =>
    request<{ user: any; token: string }>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  login: (data: { email: string; password: string }) =>
    request<{ user: any; token: string }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),

  getProfile: (userId?: string) =>
    request<any>(userId ? `/auth/profile/${userId}` : '/auth/profile'),

  updateProfile: (data: { firstName?: string; lastName?: string; bio?: string; zipCode?: string }) =>
    request<any>('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),

  // Tasks
  getTasks: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any[]>(`/tasks${query}`);
  },

  getTask: (taskId: string) => request<any>(`/tasks/${taskId}`),

  getMyTasks: () => request<any[]>('/tasks/mine'),

  createTask: (data: { title: string; description: string; category: string; type: string; price?: number; zipCode?: string }) =>
    request<any>('/tasks', { method: 'POST', body: JSON.stringify(data) }),

  acceptTask: (taskId: string) =>
    request<any>(`/tasks/${taskId}/accept`, { method: 'POST' }),

  completeTask: (taskId: string) =>
    request<any>(`/tasks/${taskId}/complete`, { method: 'POST' }),

  // Reviews
  createReview: (data: { taskId: string; rating: number; comment?: string }) =>
    request<any>('/reviews', { method: 'POST', body: JSON.stringify(data) }),

  getReviewsForUser: (userId: string) => request<any[]>(`/reviews/user/${userId}`),

  // Stripe
  createCheckoutSession: (taskId: string) =>
    request<{ url: string }>('/stripe/create-checkout-session', { method: 'POST', body: JSON.stringify({ taskId }) }),
};
