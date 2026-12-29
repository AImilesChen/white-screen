import type { NativeRouteProps } from './registry';
import { SiteHeader, SiteFooter } from '../site/NativeSiteChrome';
import { Section, inline, Closing, Faq } from '../Layout';
import { uiStringsFor } from '../../lib/ui-strings';
import CheekExample from './CheekExample';
import { WhiteView } from './WhiteView';

export default function HomePage({config,content,route}:NativeRouteProps){
  const t=uiStringsFor(config.language);
  const returnAction = <a className="ss-primary" href="#tool">{t.toolStart}</a>;
  return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="[&_p]:max-w-prose">
    <section className="ss-hero ss-lines ss-display-intro">
      <div className="ss-hero-head">
        <h1>{content.h1}</h1>
        <p className="ss-hint">Open a plain white view to check your display.</p>
      </div>
      <div className="ss-hero-tool"><WhiteView t={t}/></div>
      <div className="ss-hero-intro"><p>{inline(content.heroText)}</p></div>
    </section>
    <Section id="lighting" title="White Screen for Light">
      <div className="ss-switcher">
        <div className="ss-flow">
          <h3>Place the light beside your camera</h3>
          <p>To use a white screen as a light source, prop a second device beside your webcam at eye level. Face the display toward you. For a white screen as a Zoom key light, start with the largest spare display you have and sit about an arm’s length away.</p>
          <h3>Compare the shadow on one cheek</h3>
          <p>Open your camera preview on the call device. With the second screen dark, look for a shadow beside your nose.</p>
          <CheekExample/>
          <p>Stay in the same spot. Open this page on the second device and select Show white screen. Compare that cheek in the preview. If the shadow still looks sharp, bring the light closer. If you lose detail in your skin, lower the display brightness.</p>
        </div>
        <div className="ss-flow">
          <h3>Reduce glare on glasses</h3>
          <p>Look into the camera. If a white rectangle covers your eyes in the preview, raise the light slightly and tilt it down. Move it farther to the side until the reflection clears.</p>
          <h3>What if you have only one screen?</h3>
          <p>Full screen hides your call. On a computer, exit the white view and put a small call window beside a blank white document. On a phone, face a window instead so you can keep the call visible.</p>
          <h3>Try the white light again</h3>
          <p><a href="#tool">Return to the white screen tool</a> on the device you want to light up. It tries full screen first on this device. If unavailable, only the visible browser area turns white. Tap or press Escape to return.</p>
          <p><a href="https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen">MDN: How browser fullscreen works</a></p>
        </div>
      </div>
    </Section>
    {content.sections.map(s=>s.id==='back-to-tool'?<div key={s.id}>
      {content.faq?.length?<Section title={t.faq}><Faq items={content.faq}/></Section>:null}
      <Closing id={s.id} title={s.title} line={s.body} action={returnAction}/>
    </div>:s.id==='display-check'?<Section key={s.id} id={s.id} title={s.title}>
      <p>{inline(s.body)}</p>
      <div className="ss-switcher">
        <div className="ss-flow">
          <div className="ss-field">
            <label className="ss-field-label" htmlFor="spot-location">Spot location (replace this example with yours)</label>
            <div className="ss-field-control">
              <textarea id="spot-location" className="rounded border border-current p-2" rows={2} defaultValue="A thumb’s width from the right edge, halfway down."/>
            </div>
          </div>
          <ol className="ss-flow list-decimal ps-6">
            {s.steps?.map((item,index)=><li key={index}><strong>{inline(item.title)}.</strong> {inline(item.body)}</li>)}
          </ol>
          <p><a href="#tool">Return to the white screen tool</a></p>
        </div>
        <div className="ss-flow">
          {/* The sweep illustrates the path already described by the steps. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/sweep.png" alt="" width={900} height={300} loading="lazy"/>
          <p><a href="https://www.eizo.be/monitor-test/">EIZO Monitor Test</a></p>
        </div>
      </div>
    </Section>:<Section key={s.id} id={s.id==='tool'?'white-surface':s.id} title={s.title}>
      <p>{inline(s.body??"" )}</p>
      <figure><div className="ss-scroll"><table aria-label={s.title}>
        <tbody>{(s.items??s.steps??[]).map((item,index)=><tr key={index}>
          <td><strong>{s.steps ? `${index+1}. ` : null}{inline(item.title)}</strong> {inline(item.body)}</td>
        </tr>)}</tbody>
      </table></div></figure>
    </Section>)}
  </main><SiteFooter config={config}/></>;
}
