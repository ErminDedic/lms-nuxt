export function useAuth() {
  const user = useState<{ id: string; email: string } | null>('auth:user', () => null);

  async function fetchMe() {
    try {
      user.value = await $fetch('/api/auth/me');
    } catch {
      user.value = null;
    }
  }

  async function login(email: string, password: string) {
    await $fetch('/api/auth/login', { method: 'POST', body: { email, password } });
    await fetchMe();
  }

  async function register(email: string, password: string) {
    await $fetch('/api/auth/register', { method: 'POST', body: { email, password } });
    await fetchMe();
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' });
    user.value = null;
  }

  onMounted(fetchMe);

  return { user, fetchMe, login, register, logout };
}