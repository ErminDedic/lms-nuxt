<template>
  <div class="p-6 max-w-md mx-auto">
    <h1 class="text-2xl font-semibold mb-4">Login</h1>
    <form @submit.prevent="onSubmit" class="space-y-3">
      <input v-model="email" type="email" placeholder="Email" class="border p-2 w-full" required />
      <input v-model="password" type="password" placeholder="Password" class="border p-2 w-full" required />
      <button class="bg-blue-600 text-white px-4 py-2 rounded">Login</button>
    </form>
    <p class="mt-4">No account? <NuxtLink to="/register" class="text-blue-700 underline">Register</NuxtLink></p>
  </div>
</template>

<script setup lang="ts">
const email = ref('');
const password = ref('');
const { login, user } = useAuth();
const router = useRouter();

watchEffect(() => {
  if (user.value) router.push('/dashboard');
});

async function onSubmit() {
  await login(email.value, password.value);
}
</script>