import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  user: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: 'pending' | 'in-progress' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
}

export interface UpdateTaskInput extends Partial<CreateTaskInput> {}

export const taskService = {
  async getTasks(token: string): Promise<Task[]> {
    const response = await axios.get(`${API_URL}/tasks`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  async getTask(token: string, id: string): Promise<Task> {
    const response = await axios.get(`${API_URL}/tasks/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  async createTask(token: string, task: CreateTaskInput): Promise<Task> {
    const response = await axios.post(`${API_URL}/tasks`, task, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  async updateTask(token: string, id: string, task: UpdateTaskInput): Promise<Task> {
    const response = await axios.put(`${API_URL}/tasks/${id}`, task, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  async deleteTask(token: string, id: string): Promise<void> {
    await axios.delete(`${API_URL}/tasks/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};