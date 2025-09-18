<template>
  <div class="p-6 max-w-md mx-auto">
    <h1 class="text-2xl font-semibold mb-4">Register</h1>
    <form @submit.prevent="onSubmit" class="space-y-3">
      <input v-model="email" type="email" placeholder="Email" class="border p-2 w-full" required />
      <input v-model="password" type="password" placeholder="Password" class="border p-2 w-full" required />
      <button class="bg-green-600 text-white px-4 py-2 rounded">Create Account</button>
    </form>
    <p class="mt-4">Have an account? <NuxtLink to="/login" class="text-blue-700 underline">Login</NuxtLink></p>
  </div>
</template>

<script setup lang="ts">
const email = ref('');
const password = ref('');
const { register, user } = useAuth();
const router = useRouter();

watchEffect(() => {
  if (user.value) router.push('/dashboard');
});

async function onSubmit() {
  await register(email.value, password.value);
}
</script>