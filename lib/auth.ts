"use client";

import axios from "axios";
import type { Admin } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API;

export interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  data: { access_token: string; admin: Admin };
}

export async function login(credentials: LoginCredentials) {
  if (!API_URL) throw new Error("Adresse de l’API non configurée.");
  const response = await axios.post<LoginResponse>(API_URL + "/auth/admin/login", credentials);
  const { access_token, admin } = response.data.data;
  if (!access_token || !admin) throw new Error("La réponse de connexion est incomplète.");
  localStorage.setItem("admin", JSON.stringify(admin));
  localStorage.setItem("token", access_token);
}

export function logout() {
  localStorage.removeItem("admin");
  localStorage.removeItem("token");
  document.cookie = "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  window.location.replace("/login");
}

export function getToken() {
  return typeof window === "undefined" ? null : localStorage.getItem("token");
}

export function getAdmin(): Admin | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("admin") || "null");
  } catch {
    return null;
  }
}

export function getRole() {
  return getAdmin()?.role ?? null;
}

export function isAuthenticated() {
  return Boolean(getToken());
}
