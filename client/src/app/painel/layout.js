import DashboardShell from '@/components/dashboard/DashboardShell';

export const metadata = { title: 'Painel', robots: { index: false } };

export default function PainelLayout({ children }) {
  return <DashboardShell>{children}</DashboardShell>;
}
