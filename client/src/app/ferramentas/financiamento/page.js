import FinancingCalculator from './FinancingCalculator';

export const metadata = { title: 'Simulador de financiamento', description: 'Calcule a parcela do financiamento imobiliário pelas tabelas SAC e Price.' };

export default function FinancingPage() {
  return (
    <div className="container py-12">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Simulador de financiamento</h1>
      <p className="mt-2 max-w-2xl text-mute">Veja quanto ficaria a parcela pelas tabelas SAC e Price. A simulação é uma estimativa: o banco considera sua renda, idade e seguros obrigatórios.</p>
      <FinancingCalculator />
    </div>
  );
}
