const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Application request failed");
  }

  return data;
};

export const getApplications = () => request("/dashboard/applications");
export const createApplication = (application) =>
  request("/dashboard/applications", {
    method: "POST",
    body: JSON.stringify(application),
  });
export const updateApplication = (id, application) =>
  request(`/dashboard/applications/${id}`, {
    method: "PUT",
    body: JSON.stringify(application),
  });
export const deleteApplication = (id) =>
  request(`/dashboard/applications/${id}`, { method: "DELETE" });
