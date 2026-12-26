import type { NativeRouteProps } from './registry';
import { SiteHeader, SiteFooter } from '../site/SiteChrome';
import { HeroTool, Section, Points, Closing, Faq } from '../Layout';
import { uiStringsFor } from '../../lib/ui-strings';
import { WhiteView } from './WhiteView';

export default function HomePage({config,content,route}:NativeRouteProps){
  const t=uiStringsFor(config.language);
  const returnAction = <a className="ss-primary" href="#tool">{t.toolStart}</a>;
  return <><SiteHeader config={config} currentPath={route.path}/><main id="main">
    <HeroTool title={content.h1} intro={content.heroText}>
      <WhiteView t={t}/>
    </HeroTool>
    {content.sections.map(s=>s.id==='back-to-tool'?<div key={s.id}>
      {content.faq?.length?<Section title={t.faq}><Faq items={content.faq}/></Section>:null}
      <Closing id={s.id} title={s.title} line={s.body} action={returnAction}/>
    </div>:<Section key={s.id} id={s.id==='tool'?'white-surface':s.id} title={s.title} lead={s.body} band={!!s.steps}>
      <Points ordered={!!s.steps} items={(s.items??s.steps??[]).map(item=>({title:item.title,text:item.body}))}/>
    </Section>)}
  </main><SiteFooter config={config}/></>;
}
