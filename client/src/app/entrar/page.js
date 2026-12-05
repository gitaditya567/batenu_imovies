'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail } from 'lucide-react';
import AuthShell from '@/components/forms/AuthShell';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Alert } from '@/components/ui/misc';
import { useAuth } from '@/context/AuthContext';

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get('next');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!form.email || !form.password) return setError('Informe e-mail e senha.');
    setLoading(true);
    setError('');
    try {
      const user = await login(form.email, form.password);
      router.replace(next || (['owner', 'broker'].includes(user.role) ? '/painel' : user.role === 'admin' ? '/admin' : '/'));
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {error && <Alert>{error}</Alert>}
      <Input label="E-mail" type="email" name="email" icon={Mail} autoComplete="email" placeholder="voce@email.com" value={form.email} onChange={set('email')} />
      <Input label="Senha" type="password" name="password" icon={Lock} autoComplete="current-password" value={form.password} onChange={set('password')} />
      <Button type="submit" full loading={loading}>
        Entrar
      </Button>
      <p className="pt-2 text-center text-sm text-mute">
        Ainda não tem conta?{' '}
        <Link href={`/cadastrar${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-brand-blue">
          Criar conta grátis
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell title="Entrar na Bateu" subtitle="Bem-vindo de volta! Acesse sua conta.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
