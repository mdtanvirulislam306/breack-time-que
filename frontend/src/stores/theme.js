import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useThemeStore = defineStore('theme', () => {
  const dark = ref(localStorage.getItem('theme') === 'dark');

  function init() {
    applyTheme();
  }

  function applyTheme() {
    if (dark.value) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', dark.value ? 'dark' : 'light');
  }

  function toggle() {
    dark.value = !dark.value;
    applyTheme();
  }

  return { dark, init, toggle };
});
