const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const request = async (path, body) => {
	const response = await fetch(`${API_URL}${path}`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		credentials: "include",
		body: JSON.stringify(body),
	});

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Request failed");
	}

	return data;
};

export const signupUser = (user) => request("/auth/signup", user);
export const loginUser = (credentials) => request("/auth/login", credentials);
export const verifyLoginOtp = (credentials) => request("/auth/login/verify", credentials);
export const resendLoginOtp = (email) => request("/auth/login/resend", { email });
export const requestPasswordReset = (email) => request("/auth/password/forgot", { email });
export const resetPassword = (token, password) => request("/auth/password/reset", { token, password });

export const getCurrentUser = async () => {
	const response = await fetch(`${API_URL}/auth/me`, {
		credentials: "include",
	});

	if (!response.ok) {
		throw new Error("Not authenticated");
	}

	return response.json();
};

export const logoutUser = () => request("/auth/logout", {});

export const getGithubLoginUrl = () => `${API_URL}/auth/github`;
