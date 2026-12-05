import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import MobileTabBar from '@/components/layout/MobileTabBar';
import { SITE_URL } from '@/lib/constants';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Bateu Imóveis — Imóveis na palma da sua mão', template: '%s | Bateu Imóveis' },
  description: 'Apartamentos, casas e lançamentos para comprar ou alugar. Fotos verificadas, mapa e contato direto com o anunciante.',
  openGraph: { siteName: 'Bateu Imóveis', locale: 'pt_BR', type: 'website' },
};

export const viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="overflow-x-clip flex min-h-screen flex-col pb-20 md:pb-0">
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileTabBar />
        </AuthProvider>
      </body>
    </html>
  );
}
