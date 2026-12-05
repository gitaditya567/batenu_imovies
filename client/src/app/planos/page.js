import PlansClient from './PlansClient';
import { apiSafe } from '@/lib/api';

export const metadata = { title: 'Planos para anunciar', description: 'Anuncie seu imóvel na Bateu. Planos para proprietários e corretores.' };

export default async function PlansPage() {
  const { data } = await apiSafe('/plans', { data: [] }, 300);
  return (
    <div className="container py-12">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Planos para anunciar</h1>
        <p className="mt-2 text-mute">Seu anúncio aparece para quem está procurando agora, com contato direto pelo WhatsApp.</p>
      </div>
      <PlansClient plans={data} />
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          ['Quanto tempo leva para o anúncio entrar no ar?', 'Depois do pagamento e da revisão da nossa equipe, em até 24 horas.'],
          ['Posso editar o anúncio depois?', 'Sim. Preço, fotos e descrição podem ser alterados a qualquer momento pelo painel.'],
          ['Como recebo os contatos?', 'Pelo WhatsApp e telefone informados, e todos ficam registrados no painel.'],
        ].map(([q, a]) => (
          <div key={q}>
            <h3 className="font-bold">{q}</h3>
            <p className="mt-1.5 text-sm text-mute">{a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
