<script setup lang="ts">
definePageMeta({ layout: 'auth' });

const { login } = useAuth();
const email = ref('');
const password = ref('');
const rememberMe = ref(true);
const loading = ref(false);
const error = ref('');
const infoMessage = ref('');

const handleSubmit = async () => {
  loading.value = true;
  error.value = '';
  infoMessage.value = '';
  try {
    const res = await login(email.value, password.value);
    if (!res.ok) {
      error.value = res.error || 'Gagal masuk ke sistem.';
      return;
    }
    await navigateTo('/dashboard');
  } catch {
    error.value = 'Gagal terhubung ke server autentikasi.';
  } finally {
    loading.value = false;
  }
};

const handleResetInfo = () => {
  error.value = '';
  infoMessage.value =
    'Pengaturan ulang kata sandi dikelola oleh Administrator Gudang melalui menu Manajemen User.';
};
</script>

<template>
  <SignInView
    v-model:email="email"
    v-model:password="password"
    v-model:remember-me="rememberMe"
    :loading="loading"
    :error="error"
    :info-message="infoMessage"
    @submit="handleSubmit"
    @reset-password="handleResetInfo"
  />
</template>
