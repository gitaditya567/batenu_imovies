import Link from 'next/link';
import Logo from './Logo';

// Decorative city skyline (tall buildings behind, houses with roofs in front), drawn in the brand blue at low opacity
const SKYLINE_BACK =
  'M0 21h30V140H0ZM32 35h39V140H32ZM75 34h44V140H75ZM125 39h53V140H125ZM183 72h64V140H183ZM250 38h60V140H250ZM310 55h59V140H310ZM376 81h64V140H376ZM444 38h69V140H444ZM518 22h54V140H518ZM579 65h46V140H579ZM632 79h44V140H632ZM678 68h48V140H678ZM733 35h53V140H733ZM793 69h32V140H793ZM829 58h51V140H829ZM882 86h68V140H882ZM953 40h44V140H953ZM1004 78h52V140H1004ZM1059 63h42V140H1059ZM1104 50h44V140H1104ZM1153 22h40V140H1153ZM1197 42h66V140H1197ZM1268 52h52V140H1268ZM1326 60h69V140H1326ZM1401 46h41V140H1401Z';
const SKYLINE_FRONT =
  'M0 93h26V140H0ZM32 100h34V140H32ZM68 93L96.5 67L125 93V140H68ZM129 113h34V140H129ZM170 96h55V140H170ZM227 109L244 94L261 109V140H227ZM264 79h29V140H264ZM297 83h53V140H297ZM351 112L372.5 93L394 112V140H351ZM401 95h41V140H401ZM446 117h33V140H446ZM479 74L508 48L537 74V140H479ZM543 81h44V140H543ZM592 100h37V140H592ZM631 87L649.5 70L668 87V140H631ZM671 93h28V140H671ZM700 102h41V140H700ZM743 71L757 58L771 71V140H743ZM775 70h29V140H775ZM807 109h48V140H807ZM859 109L888 83L917 109V140H859ZM922 97h39V140H922ZM967 79h32V140H967ZM1005 117L1019.5 104L1034 117V140H1005ZM1035 100h46V140H1035ZM1083 93h42V140H1083ZM1126 101L1154.5 75L1183 101V140H1126ZM1189 86h34V140H1189ZM1230 97h41V140H1230ZM1278 71L1298.5 53L1319 71V140H1278ZM1322 76h51V140H1322ZM1379 78h44V140H1379ZM1427 102L1445 86L1463 102V140H1427Z';

const COLS = [
  { title: 'Bateu', links: [['Sobre nós', '/sobre'], ['Central de ajuda', '/ajuda'], ['Contato', '/ajuda#contato']] },
  { title: 'Para você', links: [['Comprar', '/busca?transaction=venda'], ['Alugar', '/busca?transaction=aluguel'], ['Lançamentos', '/busca?transaction=venda&launch=true'], ['Simulador de financiamento', '/ferramentas/financiamento']] },
  { title: 'Anunciantes', links: [['Anunciar imóvel', '/anunciar'], ['Planos e preços', '/planos'], ['Painel do corretor', '/painel']] },
  { title: 'Legal', links: [['Termos de uso', '/termos'], ['Privacidade', '/privacidade']] },
];

export default function Footer() {
  return (
    <footer className="relative isolate mt-16 overflow-hidden border-t border-line bg-elevated">
      {/* Texture: a faint dot grid that fades in towards the bottom, then the skyline along the bottom edge */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(rgba(15,127,255,0.14)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom,transparent,black_75%)]"
      />
      <svg aria-hidden viewBox="0 0 1440 140" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-14 w-full text-brand-blue md:h-20">
        <path d={SKYLINE_BACK} fill="currentColor" opacity="0.06" />
        <path d={SKYLINE_FRONT} fill="currentColor" opacity="0.1" />
      </svg>
      <div className="container pb-14 pt-10 md:pb-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="col-span-2 md:col-span-1">
            <Logo full height={84} />
            <p className="mt-3 max-w-xs text-sm text-mute">A forma mais simples de encontrar, anunciar e fechar negócio com imóveis.</p>
          </div>
          {COLS.map((c) => (
            <div key={c.title}>
              <h3 className="mb-3 font-bold">{c.title}</h3>
              <ul className="space-y-2.5 text-sm text-mute">
                {c.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="hover:text-brand-blue">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-line pt-5 text-xs text-mute">
          <span>© {new Date().getFullYear()} Bateu Imóveis · Todos os direitos reservados</span>
          <span className="uppercase tracking-[0.3em]">Imóveis na palma da sua mão</span>
        </div>
      </div>
    </footer>
  );
}
