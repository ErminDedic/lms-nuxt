<template></template>
<script setup>
const { user } = useAuth();
const router = useRouter();
watchEffect(() => {
  router.replace(user.value ? '/dashboard' : '/login');
});
</script>
