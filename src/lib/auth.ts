// Simple mock auth using localStorage. No backend.
const KEY = "dhanmitra_user";

export type MockUser = {
  name: string;
  email: string;
  shop: string;
};

export function getUser(): MockUser | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MockUser) : null;
  } catch {
    return null;
  }
}

export function login(email: string, name?: string): MockUser {
  const user: MockUser = {
    email,
    name: name || email.split("@")[0].replace(/\b\w/g, (c) => c.toUpperCase()),
    shop: "Shri Lakshmi Gold & Pawn — Coimbatore",
  };
  localStorage.setItem(KEY, JSON.stringify(user));
  return user;
}

export function logout() {
  localStorage.removeItem(KEY);
}

export function isAuthed(): boolean {
  return !!getUser();
}
