import type { Order, Customer, DashboardLayout } from "@shared/schema";

const API_BASE = "/api";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Request failed");
  }
  return response.json();
}

// Customers API
export async function fetchCustomers(): Promise<Customer[]> {
  const response = await fetch(`${API_BASE}/customers`);
  return handleResponse(response);
}

export async function createCustomer(data: Omit<Customer, "id" | "createdAt">): Promise<Customer> {
  const response = await fetch(`${API_BASE}/customers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function updateCustomer(id: string, data: Partial<Customer>): Promise<Customer> {
  const response = await fetch(`${API_BASE}/customers/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function deleteCustomer(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/customers/${id}`, { method: "DELETE" });
  return handleResponse(response);
}

// Orders API
export async function fetchOrders(dateFilter?: string): Promise<Order[]> {
  const url = dateFilter ? `${API_BASE}/orders?dateFilter=${dateFilter}` : `${API_BASE}/orders`;
  const response = await fetch(url);
  return handleResponse(response);
}

export async function fetchOrder(id: string): Promise<Order> {
  const response = await fetch(`${API_BASE}/orders/${id}`);
  return handleResponse(response);
}

export async function createOrder(data: Omit<Order, "id" | "createdAt">): Promise<Order> {
  const response = await fetch(`${API_BASE}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function updateOrder(id: string, data: Partial<Order>): Promise<Order> {
  const response = await fetch(`${API_BASE}/orders/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function deleteOrder(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/orders/${id}`, { method: "DELETE" });
  return handleResponse(response);
}

export async function fetchOrderStats(dateFilter?: string): Promise<{
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  totalQuantity: number;
  ordersByStatus: Record<string, number>;
  ordersByProduct: Record<string, number>;
  revenueByProduct: Record<string, number>;
}> {
  const url = dateFilter ? `${API_BASE}/orders/stats?dateFilter=${dateFilter}` : `${API_BASE}/orders/stats`;
  const response = await fetch(url);
  return handleResponse(response);
}

// Dashboard API
export async function loadDashboard(): Promise<DashboardLayout | null> {
  const response = await fetch(`${API_BASE}/dashboard/load`);
  return handleResponse(response);
}

export async function saveDashboard(data: { name: string; layout: any[] }): Promise<DashboardLayout> {
  const response = await fetch(`${API_BASE}/dashboard/save`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}
