import type { SiteConfig } from '../../lib/site-config';
import { SiteHeader as ClientHeader, SiteFooter as ClientFooter } from './SiteChrome';

// Only send fields used by the chrome across the client boundary.
export function SiteHeader({config, currentPath}: {config:SiteConfig; currentPath?:string}) {
  const {language, brandLogo, brandName, nav} = config;
  return <ClientHeader config={{language, brandLogo, brandName, nav}} currentPath={currentPath}/>;
}

export function SiteFooter({config}: {config:SiteConfig}) {
  const {language, footerNote, footerGroups} = config;
  return <ClientFooter config={{language, footerNote, footerGroups}}/>;
}
