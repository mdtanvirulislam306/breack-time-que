import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { guest: true },
  },
  {
    path: '/',
    component: () => import('../layouts/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'Dashboard', component: () => import('../views/DashboardView.vue') },
      { path: 'employees', name: 'Employees', component: () => import('../views/EmployeesView.vue') },
      { path: 'employees/:id', name: 'EmployeeProfile', component: () => import('../views/EmployeeProfileView.vue') },
      { path: 'bookings', name: 'Bookings', component: () => import('../views/BookingsView.vue') },
      { path: 'live-queue', name: 'LiveQueue', component: () => import('../views/LiveQueueView.vue') },
      { path: 'history', name: 'History', component: () => import('../views/HistoryView.vue') },
      { path: 'reports', name: 'Reports', component: () => import('../views/ReportsView.vue') },
      { path: 'daily-summary', name: 'DailySummary', component: () => import('../views/DailySummaryView.vue') },
      { path: 'timeline', name: 'Timeline', component: () => import('../views/TimelineView.vue') },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth) {
    if (!auth.isAuthenticated) return { name: 'Login' };
    if (!auth.user) await auth.verify();
  }
  if (to.meta.guest && auth.isAuthenticated) return { name: 'Dashboard' };
});

export default router;
