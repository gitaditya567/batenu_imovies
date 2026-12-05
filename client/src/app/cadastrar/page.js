'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import clsx from 'clsx';
import { Briefcase, Home, Search } from 'lucide-react';
import AuthShell from '@/components/forms/AuthShell';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Alert } from '@/components/ui/misc';
import { useAuth } from '@/context/AuthContext';
import { formatPhone } from '@/lib/format';

const ROLES = [
  { value: 'user', label: 'Quero comprar ou alugar', icon: Search },
  { value: 'owner', label: 'Sou proprietário', icon: Home },
  { value: 'broker', label: 'Sou corretor', icon: Briefcase },
];

function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get('next');
  const [form, setForm] = useState({ role: 'user', name: '', email: '', phone: '', password: '', creci: '', agency: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    setForm({ ...form, [k]: k === 'phone' ? formatPhone(e.target.value) : e.target.value });
    setErrors({ ...errors, [k]: undefined });
  };

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = { ...form, phone: form.phone.replace(/\D/g, '') };
      if (form.role !== 'broker') {
        delete payload.creci;
        delete payload.agency;
      }
      const user = await register(payload);
      router.replace(next || (user.role === 'user' ? '/' : '/planos'));
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid grid-cols-3 gap-2">
        {ROLES.map((r) => (
          <button
            key={r.value}
            type="button"
            onClick={() => setForm({ ...form, role: r.value })}
            className={clsx('flex flex-col items-center gap-2 rounded-xl border p-3 text-center text-xs font-semibold transition', form.role === r.value ? 'border-brand-blue bg-soft text-brand-blue' : 'border-line bg-white')}
            aria-pressed={form.role === r.value}
          >
            <r.icon className="h-5 w-5" />
            {r.label}
          </button>
        ))}
      </div>
      {error && <Alert>{error}</Alert>}
      <Input label="Nome completo" name="name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
      <Input label="E-mail" type="email" name="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
      <Input label="Celular" hint={form.role === 'user' ? 'opcional' : 'aparece no seu anúncio'} name="phone" inputMode="tel" placeholder="(11) 90000-0000" value={form.phone} onChange={set('phone')} error={errors.phone} />
      {form.role === 'broker' && (
        <div className="grid grid-cols-2 gap-3">
          <Input label="CRECI" name="creci" value={form.creci} onChange={set('creci')} error={errors.creci} />
          <Input label="Imobiliária" hint="opcional" name="agency" value={form.agency} onChange={set('agency')} />
        </div>
      )}
      <Input label="Senha" type="password" name="password" autoComplete="new-password" hint="mínimo 6 caracteres" value={form.password} onChange={set('password')} error={errors.password} />
      <Button type="submit" full loading={loading}>
        Criar conta
      </Button>
      <p className="text-center text-xs text-mute">
        Ao criar sua conta você concorda com os <Link href="/termos" className="underline">Termos de uso</Link> e a <Link href="/privacidade" className="underline">Política de privacidade</Link>.
      </p>
      <p className="text-center text-sm text-mute">
        Já tem conta? <Link href="/entrar" className="font-semibold text-brand-blue">Entrar</Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <AuthShell title="Criar conta" subtitle="Leva menos de um minuto.">
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
