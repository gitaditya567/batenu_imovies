import Image from 'next/image';
import { asset } from '@/lib/constants';
import Logo from '@/components/layout/Logo';

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-[calc(100vh-88px)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-black lg:block">
        <Image src={asset('/images/login-fachada.jpg')} alt="" fill sizes="50vw" className="object-cover opacity-40" priority />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Logo variant="color" full />
          <div>
            <h2 className="text-4xl font-bold leading-tight tracking-tight">Seu próximo endereço está a um clique.</h2>
            <p className="mt-3 max-w-md text-brand-silver">Salve favoritos, receba alertas de novos imóveis e fale direto com corretores e proprietários.</p>
            <p className="mt-6 text-xs uppercase tracking-[0.3em] text-brand-silver">Imóveis na palma da sua mão</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center bg-white px-5 py-12">
        <div className="w-full max-w-[420px]">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-mute">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
