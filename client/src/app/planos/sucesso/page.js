'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Alert, Card, Spinner } from '@/components/ui/misc';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function Success() {
  const params = useSearchParams();
  const { refresh } = useAuth();
  const [state, setState] = useState('loading');

  useEffect(() => {
    const id = params.get('payment');
    // In development (no Stripe key) the API confirms the payment here; in production the Stripe webhook does it.
    const confirm = params.get('mock') && id ? api(`/plans/payments/${id}/confirm-mock`, { method: 'POST' }) : Promise.resolve();
    confirm.then(refresh).then(() => setState('ok')).catch(() => setState('error'));
  }, [params, refresh]);

  return (
    <div className="container max-w-xl py-16">
      <Card className="p-8 text-center">
        {state === 'loading' && <Spinner className="mx-auto" />}
        {state === 'ok' && (
          <>
            <CheckCircle2 className="mx-auto h-14 w-14 text-success" />
            <h1 className="mt-4 text-2xl font-bold">Pagamento confirmado!</h1>
            <p className="mt-2 text-mute">Seu plano já está ativo. Agora é só publicar seu anúncio.</p>
            <Button className="mt-6" href="/anunciar">Anunciar meu imóvel</Button>
          </>
        )}
        {state === 'error' && <Alert>Não conseguimos confirmar o pagamento. Se o valor foi cobrado, fale com o suporte.</Alert>}
      </Card>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense>
      <Success />
    </Suspense>
  );
}
