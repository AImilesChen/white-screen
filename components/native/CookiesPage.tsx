import type { NativeRouteProps } from './registry';
import {SiteHeader,SiteFooter} from '../site/NativeSiteChrome';
import {Section, inline} from '../Layout';

export default function CookiesPage({config,route,content}:NativeRouteProps){
  return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="[&_p]:max-w-lg">
    <Section level={1} title={content.h1} lead={content.heroText}/>
    {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title} lead={s.body} band={s.id==='cookies'}/>)}
  </main><SiteFooter config={config}/></>;
}
