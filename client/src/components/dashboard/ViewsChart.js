'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { num } from '@/lib/format';

export default function ViewsChart({ data }) {
  const rows = data.map((d) => ({ label: new Date(d.week).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }), views: d.views }));
  return (
    <div className="h-60">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 0, left: -18, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#E2E6EB" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#5F6B76' }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#5F6B76' }} allowDecimals={false} />
          <Tooltip cursor={{ fill: '#F1F3F6' }} formatter={(v) => [num(v), 'Visualizações']} contentStyle={{ borderRadius: 12, border: '1px solid #E2E6EB', fontSize: 13 }} />
          <Bar dataKey="views" fill="#0F7FFF" radius={[6, 6, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
