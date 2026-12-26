import type { NativeRouteProps } from './registry';
import {SiteHeader,SiteFooter} from '../site/NativeSiteChrome';
import {Section, inline} from '../Layout';

export default function TermsPage({config,route,content}:NativeRouteProps){
  return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="[&_p]:max-w-lg">
    <Section level={1} title={content.h1} lead={content.heroText}>
      <nav className="terms-index" aria-label={content.h1}>{content.sections.map(s=><a key={s.id} href={'#'+s.id}>{s.title}</a>)}</nav>
    </Section>
    {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title} band={s.id==='liability'}><p>{inline(s.body)}</p></Section>)}
  </main><SiteFooter config={config}/></>;
}
