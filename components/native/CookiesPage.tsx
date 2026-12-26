import type { NativeRouteProps } from './registry';
import {SiteHeader,SiteFooter} from '../site/NativeSiteChrome';
import {Section} from '../Layout';

export default function CookiesPage({config,route,content}:NativeRouteProps){
  return <><SiteHeader config={config} currentPath={route.path}/><main id="main">
    <Section className="ss-display-intro" level={1} title={content.h1} lead={content.heroText}/>
    {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title} lead={s.body} className="[&_.ss-lead]:max-w-prose" band={s.id==='cookies'}/>)}
  </main><SiteFooter config={config}/></>;
}
