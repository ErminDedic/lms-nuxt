<template>
  <div class="p-6 max-w-2xl mx-auto">
    <NuxtLink to="/dashboard" class="text-blue-700 underline">&larr; Back</NuxtLink>
    <h1 class="text-2xl font-semibold my-4">{{ title }}</h1>

    <div v-if="state === 'idle'">
      <button @click="start" class="bg-blue-600 text-white px-4 py-2 rounded">Start Quiz</button>
    </div>

    <div v-else-if="state === 'question' && question">
      <div class="mb-4">{{ question.prompt }}</div>
      <div class="space-y-2">
        <button
          v-for="(c, idx) in [question.choice0, question.choice1, question.choice2, question.choice3]"
          :key="idx"
          @click="answer(idx)"
          class="block w-full text-left border p-2 rounded hover:bg-gray-50"
        >
          {{ String.fromCharCode(65 + idx) }}) {{ c }}
        </button>
      </div>
      <div class="mt-4 text-sm text-gray-600">Question {{ question.order + 1 }}</div>
    </div>

    <div v-else-if="state === 'done'">
      <div class="text-lg mb-2">All done!</div>
      <div class="text-gray-700 mb-4">Score: {{ score }}/{{ total }}</div>
      <button @click="reset" class="underline text-blue-700">Start another session</button>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const router = useRouter();
const slug = route.params.slug as string;

const sessionId = ref<string | null>(null);
const question = ref<any | null>(null);
const state = ref<'idle' | 'question' | 'done'>('idle');
const score = ref(0);
const total = ref(0);
const title = ref(slug);

onMounted(async () => {
  const cats = await $fetch('/api/categories');
  const cat = cats.find((c: any) => c.slug === slug);
  if (!cat) return router.replace('/dashboard');
  title.value = cat.title;
});

async function start() {
  const cats = await $fetch('/api/categories');
  const cat = cats.find((c: any) => c.slug === slug);
  if (!cat) return;

  // Ensure enrolled
  try { await $fetch('/api/enroll', { method: 'POST', body: { categoryId: cat.id } }); } catch {}

  const res = await $fetch('/api/quiz/start', { method: 'POST', body: { categoryId: cat.id, numQuestions: 5 } });
  sessionId.value = res.sessionId;
  question.value = res.question;
  state.value = 'question';
  score.value = 0;
  total.value = 5;
}

async function getNext() {
  if (!sessionId.value) return;
  const res = await $fetch('/api/quiz/next', { query: { sessionId: sessionId.value } });
  if (res.done) {
    state.value = 'done';
    score.value = res.score;
    total.value = res.total;
  } else {
    question.value = res.question;
  }
}

async function answer(idx: number) {
  if (!sessionId.value || !question.value) return;
  const res = await $fetch('/api/quiz/answer', {
    method: 'POST',
    body: { sessionId: sessionId.value, questionId: question.value.id, selectedIndex: idx }
  });
  if (res.done) {
    state.value = 'done';
    score.value = res.score;
    total.value = res.total;
  } else {
    score.value = res.score ?? score.value;
    question.value = res.question;
  }
}

function reset() {
  state.value = 'idle';
  sessionId.value = null;
  question.value = null;
  score.value = 0;
  total.value = 0;
}
</script>