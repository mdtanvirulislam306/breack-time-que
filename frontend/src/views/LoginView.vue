<template>
  <div class="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-600 to-primary-900 p-4">
    <div class="w-full max-w-md">
      <div class="mb-8 text-center">
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-2xl font-bold text-primary-600 shadow-lg">BT</div>
        <h1 class="text-3xl font-bold text-white">BreakTimeQueue</h1>
        <p class="mt-2 text-primary-200">Employee Break Management System</p>
      </div>

      <form class="card !bg-white/95 backdrop-blur" @submit.prevent="handleLogin">
        <h2 class="mb-6 text-xl font-semibold text-gray-900">Admin Login</h2>

        <div class="mb-4">
          <label class="label">Username</label>
          <input v-model="username" class="input" type="text" placeholder="admin" required />
        </div>
        <div class="mb-6">
          <label class="label">Password</label>
          <input v-model="password" class="input" type="password" placeholder="••••••••" required />
        </div>

        <p v-if="error" class="mb-4 text-sm text-red-600">{{ error }}</p>

        <button type="submit" class="btn-primary w-full" :disabled="loading">
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>

        <p class="mt-4 text-center text-xs text-gray-400">Default: admin / admin123</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const auth = useAuthStore();
const username = ref('admin');
const password = ref('admin123');
const loading = ref(false);
const error = ref('');

async function handleLogin() {
  loading.value = true;
  error.value = '';
  try {
    await auth.login(username.value, password.value);
    router.push('/');
  } catch (e) {
    error.value = e.response?.data?.error || 'Login failed';
  } finally {
    loading.value = false;
  }
}
</script>
