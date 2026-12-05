export const metadata = { title: 'Central de ajuda' };

export default function Page() {
  return (
    <div className="container max-w-3xl py-12">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Central de ajuda</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-mute"><h2 className="text-lg font-bold text-ink">Como falo com o anunciante?</h2><p>Na página do imóvel, use os botões de WhatsApp, telefone ou agende uma visita.</p><h2 className="text-lg font-bold text-ink">Quanto tempo meu anúncio leva para aparecer?</h2><p>Após o pagamento, nossa equipe revisa em até 24 horas.</p><h2 id="contato" className="text-lg font-bold text-ink">Contato</h2><p>suporte@bateu.com.br</p></div>
    </div>
  );
}
