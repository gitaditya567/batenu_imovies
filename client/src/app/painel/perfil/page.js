'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Alert, Card } from '@/components/ui/misc';
import { api } from '@/lib/api';
import { formatPhone } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: formatPhone(user.phone || ''), creci: user.creci || '', agency: user.agency || '' });
  const [state, setState] = useState({ status: 'idle', msg: '', errors: {} });

  async function save(e) {
    e.preventDefault();
    setState({ status: 'saving', msg: '', errors: {} });
    try {
      await api('/auth/me', { method: 'PATCH', body: { ...form, phone: form.phone.replace(/\D/g, '') } });
      await refresh();
      setState({ status: 'ok', msg: 'Dados atualizados.', errors: {} });
    } catch (err) {
      setState({ status: 'error', msg: err.message, errors: err.fieldErrors || {} });
    }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: k === 'phone' ? formatPhone(e.target.value) : e.target.value });
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Meu perfil</h1>
      <p className="mt-1 text-sm text-mute">Essas informações aparecem nos seus anúncios.</p>
      <Card className="mt-6 p-6">
        <form onSubmit={save} className="space-y-4">
          {state.msg && <Alert tone={state.status === 'ok' ? 'success' : 'danger'}>{state.msg}</Alert>}
          <Input label="Nome" value={form.name} onChange={set('name')} error={state.errors.name} />
          <Input label="E-mail" value={user.email} disabled hint="não pode ser alterado" />
          <Input label="Celular (WhatsApp)" inputMode="tel" value={form.phone} onChange={set('phone')} error={state.errors.phone} />
          {user.role === 'broker' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="CRECI" value={form.creci} onChange={set('creci')} />
              <Input label="Imobiliária" value={form.agency} onChange={set('agency')} />
            </div>
          )}
          <Button type="submit" loading={state.status === 'saving'}>Salvar</Button>
        </form>
      </Card>
    </div>
  );
}
