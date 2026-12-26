import type { NativeRouteProps } from './registry';
import {SiteHeader,SiteFooter} from '../site/NativeSiteChrome';
import {Section, inline} from '../Layout';

export default function PrivacyPage({config,route,content}:NativeRouteProps){
  return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="[&_p]:max-w-lg">
    <Section level={1} title={content.h1} lead={content.heroText}/>
    {content.sections.map((s,index)=><Section key={s.id} id={s.id} title={s.title} band={index===0||s.id==='rights-contact'}><p>{inline(s.body)}</p></Section>)}
  </main><SiteFooter config={config}/></>;
}
