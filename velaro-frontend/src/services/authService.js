import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080",
});

export const login = async (email, password) => {
  try {
    const response = await API.post("/api/auth/login", {
      email,
      password,
    });

    return response.data;
  } catch (error) {
    console.error("Login error:", error.response?.data || error.message);
    throw error;
  }
};

export const register = async (formData) => {
  try {
    const response = await API.post("/api/auth/register", formData);
    return response.data;
  } catch (error) {
    console.error("Register error:", error.response?.data || error.message);
    throw error;
  }
};