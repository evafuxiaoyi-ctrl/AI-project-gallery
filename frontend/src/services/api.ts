import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface User {
  id: number;
  email: string;
  role: string;
  created_at: string;
}

export interface Tag {
  id: number;
  name: string;
}

export interface Project {
  id: number;
  title: string;
  summary?: string;
  cover_image_url?: string;
  details?: string;
  authors?: string;
  demo_url?: string;
  repo_url?: string;
  created_at: string;
  user_id: number;
  creator: User;
  tags: Tag[];
}

export interface Comment {
  id: number;
  project_id: number;
  content: string;
  created_at: string;
  updated_at: string;
  user: {
    id: number;
    email: string;
  };
  like_count: number;
  liked_by_me: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export const authAPI = {
  register: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/api/register', { email, password });
    return response.data;
  },
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/api/login', { email, password });
    return response.data;
  },
  getMe: async (): Promise<User> => {
    const response = await api.get('/api/me');
    return response.data;
  },
};

export const projectAPI = {
  getAll: async (search?: string, tag?: string): Promise<Project[]> => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (tag) params.append('tag', tag);
    const response = await api.get(`/api/projects?${params.toString()}`);
    return response.data;
  },
  getById: async (id: number): Promise<Project> => {
    const response = await api.get(`/api/projects/${id}`);
    return response.data;
  },
  create: async (projectData: {
    title: string;
    summary?: string;
    cover_image_url?: string;
    details?: string;
    authors?: string;
    demo_url?: string;
    repo_url?: string;
    tags?: string[];
  }): Promise<Project> => {
    const response = await api.post('/api/projects', projectData);
    return response.data;
  },
  update: async (id: number, projectData: {
    title?: string;
    summary?: string;
    cover_image_url?: string;
    details?: string;
    authors?: string;
    demo_url?: string;
    repo_url?: string;
    tags?: string[];
  }): Promise<Project> => {
    const response = await api.put(`/api/projects/${id}`, projectData);
    return response.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/projects/${id}`);
  },
};

export const commentAPI = {
  getAll: async (projectId: number): Promise<Comment[]> => {
    const response = await api.get(`/api/projects/${projectId}/comments`);
    return response.data;
  },
  create: async (projectId: number, content: string): Promise<Comment> => {
    const response = await api.post(`/api/projects/${projectId}/comments`, { content });
    return response.data;
  },
  delete: async (commentId: number): Promise<void> => {
    await api.delete(`/api/comments/${commentId}`);
  },
  like: async (commentId: number): Promise<{ like_count: number; liked_by_me: boolean }> => {
    const response = await api.post(`/api/comments/${commentId}/like`);
    return response.data;
  },
  unlike: async (commentId: number): Promise<{ like_count: number; liked_by_me: boolean }> => {
    const response = await api.delete(`/api/comments/${commentId}/like`);
    return response.data;
  },
};

export default api;
