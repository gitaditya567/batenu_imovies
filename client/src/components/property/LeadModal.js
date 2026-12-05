'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { Alert } from '@/components/ui/misc';
import { api } from '@/lib/api';
import { formatPhone } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';

const TITLES = { formulario: 'Enviar mensagem', visita: 'Agendar visita' };

export default function LeadModal({ open, onClose, property, channel = 'formulario' }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '', visitDate: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (open) {
      setStatus('idle');
      setErrors({});
      setForm({
        name: user?.name || '',
        email: user?.email || '',
        phone: formatPhone(user?.phone || ''),
        message: `Olá! Tenho interesse no imóvel "${property.title}". Ainda está disponível?`,
        visitDate: '',
      });
    }
  }, [open, user, property.title]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: k === 'phone' ? formatPhone(e.target.value) : e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    const local = {};
    if (form.name.trim().length < 2) local.name = 'Informe seu nome';
    if (form.phone.replace(/\D/g, '').length < 10) local.phone = 'Informe um celular com DDD';
    if (channel === 'visita' && !form.visitDate) local.visitDate = 'Escolha uma data';
    if (Object.keys(local).length) return setErrors(local);

    setStatus('sending');
    try {
      await api(`/properties/${property._id}/leads`, {
        method: 'POST',
        body: { ...form, channel, visitDate: form.visitDate || undefined },
      });
      setStatus('sent');
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setErrorMsg(err.message);
      setStatus('error');
    }
  }

  const minDate = new Date(Date.now() + 864e5).toISOString().slice(0, 10);

  return (
    <Modal open={open} onClose={onClose} title={TITLES[channel] || TITLES.formulario}>
      {status === 'sent' ? (
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <p className="mt-3 font-bold">Pronto! Seu contato foi enviado.</p>
          <p className="mt-1 text-sm text-mute">{property.owner?.name?.split(' ')[0] || 'O anunciante'} vai falar com você pelo telefone informado.</p>
          <Button className="mt-6" full onClick={onClose}>
            Fechar
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <p className="-mt-2 text-sm text-mute">{property.title}</p>
          {status === 'error' && <Alert>{errorMsg}</Alert>}
          <Input label="Seu nome" name="name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
          <Input label="Celular com DDD" name="phone" inputMode="tel" placeholder="(11) 90000-0000" value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
          <Input label="E-mail" hint="opcional" name="email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
          {channel === 'visita' && <Input label="Data preferida" name="visitDate" type="date" min={minDate} value={form.visitDate} onChange={set('visitDate')} error={errors.visitDate} />}
          <Textarea label="Mensagem" name="message" rows={3} value={form.message} onChange={set('message')} />
          <Button type="submit" full loading={status === 'sending'}>
            Enviar
          </Button>
          <p className="text-center text-xs text-mute">Ao enviar, você concorda em ser contatado pelo anunciante sobre este imóvel.</p>
        </form>
      )}
    </Modal>
  );
}
