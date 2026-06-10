const API = "/api";

async function request(path: string, options?: RequestInit) {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  if (res.status === 401) { localStorage.removeItem("token"); window.location.href = "/login"; }
  if (!res.ok) { const err = await res.json(); throw new Error(err.error || "Request failed"); }
  return res.json();
}

export const api = {
  login: (email: string, password: string) => request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (data: any) => request("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  
  getDashboard: () => request("/dashboard/stats"),
  getRevenue: () => request("/dashboard/revenue"),
  getPopularItems: () => request("/dashboard/popular-items"),

  getCustomers: (q?: string) => request("/customers" + (q ? `?q=${q}` : "")),
  getCustomer: (id: string) => request(`/customers/${id}`),
  createCustomer: (data: any) => request("/customers", { method: "POST", body: JSON.stringify(data) }),
  updateCustomer: (id: string, data: any) => request(`/customers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCustomer: (id: string) => request(`/customers/${id}`, { method: "DELETE" }),

  getCategories: () => request("/categories"),
  createCategory: (data: any) => request("/categories", { method: "POST", body: JSON.stringify(data) }),
  updateCategory: (id: string, data: any) => request(`/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCategory: (id: string) => request(`/categories/${id}`, { method: "DELETE" }),

  getItems: (params?: { categoryId?: string; status?: string; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.categoryId) qs.set("categoryId", params.categoryId);
    if (params?.status) qs.set("status", params.status);
    if (params?.q) qs.set("q", params.q);
    const s = qs.toString();
    return request("/items" + (s ? `?${s}` : ""));
  },
  getItem: (id: string) => request(`/items/${id}`),
  createItem: (data: any) => request("/items", { method: "POST", body: JSON.stringify(data) }),
  updateItem: (id: string, data: any) => request(`/items/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteItem: (id: string) => request(`/items/${id}`, { method: "DELETE" }),
  updateItemStatus: (id: string, status: string) => request(`/items/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),

  getRentals: (q?: string) => request("/rentals" + (q ? `?q=${q}` : "")),
  getActiveRentals: () => request("/rentals?status=ACTIVE"),
  getRental: (id: string) => request(`/rentals/${id}`),
  createRental: (data: any) => request("/rentals", { method: "POST", body: JSON.stringify(data) }),
  cancelRental: (id: string) => request(`/rentals/${id}/cancel`, { method: "PATCH" }),
  completeRental: (id: string) => request(`/rentals/${id}/complete`, { method: "PATCH" }),

  getReturns: (q?: string) => request("/returns" + (q ? `?q=${q}` : "")),
  getReturn: (id: string) => request(`/returns/${id}`),
  createReturn: (data: any) => request("/returns", { method: "POST", body: JSON.stringify(data) }),

  getPayments: (q?: string) => request("/payments" + (q ? `?q=${q}` : "")),
  createPayment: (data: any) => request("/payments", { method: "POST", body: JSON.stringify(data) }),
  deletePayment: (id: string) => request(`/payments/${id}`, { method: "DELETE" }),

  getMaintenance: (q?: string) => request("/maintenance" + (q ? `?q=${q}` : "")),
  createMaintenance: (data: any) => request("/maintenance", { method: "POST", body: JSON.stringify(data) }),
  updateMaintenance: (id: string, data: any) => request(`/maintenance/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteMaintenance: (id: string) => request(`/maintenance/${id}`, { method: "DELETE" }),
};
