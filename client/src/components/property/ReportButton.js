'use client';

import { useState } from 'react';
import { Flag } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { Select, Textarea } from '@/components/ui/Field';
import { Alert } from '@/components/ui/misc';
import { api } from '@/lib/api';

const REASONS = [
  { value: 'vendido', label: 'Já foi vendido ou alugado' },
  { value: 'preco_errado', label: 'Preço ou dados errados' },
  { value: 'fotos', label: 'Fotos não correspondem ao imóvel' },
  { value: 'fraude', label: 'Suspeita de golpe' },
  { value: 'outro', label: 'Outro motivo' },
];

export default function ReportButton({ propertyId }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('vendido');
  const [comment, setComment] = useState('');
  const [state, setState] = useState('idle');

  async function submit(e) {
    e.preventDefault();
    setState('sending');
    try {
      await api(`/properties/${propertyId}/report`, { method: 'POST', body: { reason, comment } });
      setState('sent');
    } catch {
      setState('error');
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 text-sm font-semibold text-mute hover:text-danger">
        <Flag className="h-4 w-4" /> Denunciar anúncio
      </button>
      <Modal open={open} onClose={() => { setOpen(false); setState('idle'); }} title="Denunciar anúncio">
        {state === 'sent' ? (
          <Alert tone="success">Obrigado. Nossa equipe vai revisar este anúncio.</Alert>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {state === 'error' && <Alert>Não foi possível enviar agora. Tente novamente.</Alert>}
            <Select label="Motivo" value={reason} onChange={(e) => setReason(e.target.value)} options={REASONS} />
            <Textarea label="Detalhes" hint="opcional" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
            <Button type="submit" full loading={state === 'sending'}>
              Enviar denúncia
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
}
