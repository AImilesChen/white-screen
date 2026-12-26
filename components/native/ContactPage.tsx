import type { NativeRouteProps } from './registry';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {Section, inline} from '../Layout';
import {ContactForm} from './ContactForm'; import {uiStringsFor} from '../../lib/ui-strings';

export default function ContactPage({config,route,content}:NativeRouteProps){
  return <><SiteHeader config={config} currentPath={route.path}/><main id="main">
    <Section level={1} title={content.h1} lead={content.heroText}>
      <ContactForm t={uiStringsFor(config.language)}/>
    </Section>
    {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title} band={s.id==='report-a-problem'}><p>{inline(s.body)}</p></Section>)}
  </main><SiteFooter config={config}/></>;
}
