// Real auth backed by FastAPI. JWT stored in localStorage.
import { api, getToken, setToken, type UserOut } from "@/lib/api";

const USER_KEY = "dm_user";

export type AuthUser = UserOut;

export function getUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function setUser(user: AuthUser | null) {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const res = await api.login(email, password);
  setToken(res.access_token);
  setUser(res.user);
  return res.user;
}

export async function signup(payload: {
  shop_name: string;
  owner_name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AuthUser> {
  const res = await api.signup(payload);
  setToken(res.access_token);
  setUser(res.user);
  return res.user;
}

export function logout() {
  setToken(null);
  setUser(null);
}

export function isAuthed(): boolean {
  return !!getToken();
}

export async function refreshMe(): Promise<AuthUser | null> {
  if (!getToken()) return null;
  try {
    const user = await api.me();
    setUser(user);
    return user;
  } catch {
    logout();
    return null;
  }
}
