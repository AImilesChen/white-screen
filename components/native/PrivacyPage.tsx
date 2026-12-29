import type { NativeRouteProps } from './registry';
import {SiteHeader,SiteFooter} from '../site/NativeSiteChrome';
import {Section, inline} from '../Layout';

function RetentionTable(){
  return <div className="ss-scroll"><table className="policy-table">
      <caption>When records are deleted</caption>
      <thead><tr><th scope="col">Record</th><th scope="col">Cleared</th></tr></thead>
      <tbody>
        <tr><th scope="row">Message and email</th><td>After the request and any follow-up</td></tr>
        <tr><th scope="row" className="whitespace-nowrap">Submission count</th><td>After the ten-minute window</td></tr>
      </tbody>
    </table></div>;
}

export default function PrivacyPage({config,route,content}:NativeRouteProps){
  return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="[&_p:not(.ss-lead)]:max-w-lg">
    <Section className="ss-display-intro" level={1} title={content.h1} lead={content.heroText}/>
    {content.sections.map((s,index)=>{
      const aside = s.id==='retention' ? <RetentionTable/> : undefined;
      return <Section key={s.id} id={s.id} title={s.title} band={index===0||s.id==='rights-contact'} aside={aside}><p>{inline(s.body)}</p></Section>;
    })}
  </main><SiteFooter config={config}/></>;
}
