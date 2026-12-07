import type { DashboardSnapshot } from '@/lib/dashboard';
declare global {
  interface Window {
    __prlsDashboard?: DashboardSnapshot;
    PRLS: { canonical(id: string): string; resolve(id: string): string; area(id: string): string };
  }
}
