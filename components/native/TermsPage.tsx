import type { NativeRouteProps } from './registry';
import {SiteHeader,SiteFooter} from '../site/NativeSiteChrome';
import {Section, inline} from '../Layout';

function WhiteViewPreview(){
  return <figure className="policy-preview">
      <div aria-hidden="true"/>
      <figcaption>The white view: a surface to inspect by eye, not a diagnosis.</figcaption>
    </figure>;
}

function BrowserPreview(){
  return <figure className="policy-preview">
      <svg viewBox="0 0 160 56" width="160" height="56" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="20" y="4" width="120" height="48" rx="4"/><path d="M20 16h120"/><rect x="54" y="23" width="52" height="22" rx="2" fill="white"/>
      </svg>
      <figcaption>The test stays in your browser without uploading your content.</figcaption>
    </figure>;
}

export default function TermsPage({config,route,content}:NativeRouteProps){
  return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="[&_p]:max-w-lg">
    <Section level={1} title={content.h1} lead={content.heroText}>
      <nav className="terms-index" aria-label={content.h1}>{content.sections.map(s=><a key={s.id} href={'#'+s.id}>{s.title}</a>)}</nav>
    </Section>
    {content.sections.map(s=>{
      const aside = s.id==='warranty-boundary' ? <WhiteViewPreview/> : s.id==='your-content' ? <BrowserPreview/> : undefined;
      return <Section key={s.id} id={s.id} title={s.title} band={s.id==='liability'} aside={aside}><p>{inline(s.body)}</p></Section>;
    })}
  </main><SiteFooter config={config}/></>;
}
