const API_BASE = "http://localhost:8000";

export interface User {
  id: number;
  nome: string;
  email: string;
  senha?: string;
}

export interface CreateUserPayload {
  nome: string;
  email: string;
  senha: string;
}

export interface UpdateUserPayload {
  nome: string;
  email: string;
  senha: string;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorMessage = `Erro ${res.status}`;
    try {
      const errorData = await res.json();
      if (errorData.detail) {
        errorMessage = errorData.detail;
      } else if (typeof errorData === 'string') {
        errorMessage = errorData;
      }
    } catch {
      // If response is not JSON, try text
      const errorText = await res.text();
      if (errorText) errorMessage = errorText;
    }
    throw new Error(errorMessage);
  }
  return res.json();
}

export async function getUsers(): Promise<User[]> {
  const res = await fetch(`${API_BASE}/usuarios`);
  return handleResponse<User[]>(res);
}

export async function createUser(data: CreateUserPayload): Promise<User> {
  const res = await fetch(`${API_BASE}/usuarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<User>(res);
}

export async function updateUser(id: number, data: UpdateUserPayload): Promise<User> {
  const res = await fetch(`${API_BASE}/usuarios/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<User>(res);
}

export async function deleteUser(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/usuarios/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    let errorMessage = `Erro ${res.status}`;
    try {
      const errorData = await res.json();
      if (errorData.detail) errorMessage = errorData.detail;
    } catch {
      const errorText = await res.text();
      if (errorText) errorMessage = errorText;
    }
    throw new Error(errorMessage);
  }
}
