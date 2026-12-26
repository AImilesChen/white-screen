"use client";
import { usePathname } from "next/navigation";
import { Header, Footer } from '../Layout';
import type { SiteConfig } from '../../lib/site-config';
import { uiStringsFor } from '../../lib/ui-strings';

type Props = {config:Pick<SiteConfig,"language" | "brandLogo" | "brandName" | "nav">; currentPath?:string};
export function SiteHeader({config}:Props) {
  const currentPath = usePathname();
  const t = uiStringsFor(config.language);
  const brand = <a className="screen-brand" href="/" aria-current={currentPath==='/'?'page':undefined}>
    {config.brandLogo && <img className="brand-logo" src={config.brandLogo} width={40} height={40} alt=""/>}{config.brandName}
  </a>;
  return <><a href="#main" className="screen-skip">{t.skip}</a>
    <Header brand={brand} menuLabel={t.menu} links={config.nav.filter(link=>link.href!=='/').map(link=><a key={link.href} href={link.href} aria-current={link.href===currentPath?'page':undefined}>{link.label}</a>)}/>
  </>;
}
export function SiteFooter({config}:{config:Pick<SiteConfig,"language" | "footerNote" | "footerGroups">}) {
  const t = uiStringsFor(config.language);
  return <Footer smallprint={<>{config.footerNote} <a href="https://shipsite.ai">{t.credit}</a></>}>
    {(config.footerGroups ?? []).map(group=><div key={group.title} className="foot-group"><strong>{group.title}</strong>{group.links.map(link=><a key={link.href} href={link.href}>{link.label}</a>)}</div>)}
  </Footer>;
}
