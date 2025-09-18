<template>
  <div class="p-6 max-w-3xl mx-auto">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-semibold">Dashboard</h1>
      <div class="space-x-3">
        <span v-if="user" class="text-gray-600">{{ user.email }}</span>
        <button @click="onLogout" class="text-red-600 underline">Logout</button>
      </div>
    </div>

    <h2 class="text-xl font-semibold mb-2">Categories</h2>
    <div class="grid gap-3 md:grid-cols-2">
      <div v-for="cat in categories" :key="cat.id" class="border p-4 rounded">
        <div class="font-medium">{{ cat.title }}</div>
        <div class="text-sm text-gray-600 mb-3">{{ cat.description }}</div>
        <div class="space-x-3">
          <button @click="enroll(cat.id)" class="text-blue-700 underline">Enroll</button>
          <NuxtLink :to="`/category/${cat.slug}`" class="text-green-700 underline">Start / Continue</NuxtLink>
        </div>
      </div>
    </div>

    <h2 class="text-xl font-semibold mt-8 mb-2">Progress</h2>
    <div class="space-y-2">
      <div v-for="p in progress" :key="p.category.id" class="border p-3 rounded">
        <div class="font-medium">{{ p.category.title }}</div>
        <div class="text-sm text-gray-600">Attempts: {{ p.attempts }} | Score: {{ p.correct }}/{{ p.total }} ({{ p.percent }}%)</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { user, logout } = useAuth();
const categories = ref<any[]>([]);
const progress = ref<any[]>([]);
const router = useRouter();

onMounted(async () => {
  try {
    categories.value = await $fetch('/api/categories');
    progress.value = await $fetch('/api/progress');
  } catch (e) {
    router.replace('/login');
  }
});

async function enroll(categoryId: string) {
  await $fetch('/api/enroll', { method: 'POST', body: { categoryId } });
  progress.value = await $fetch('/api/progress');
}

async function onLogout() {
  await logout();
  router.replace('/login');
}
</script>