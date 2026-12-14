import fs from 'node:fs'
const read=(p)=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8')
const fail=(m)=>{console.error('FAIL:',m);process.exitCode=1}
const pass=(m)=>console.log('PASS:',m)
const check=(ok,m)=>ok?pass(m):fail(m)

const base=read('src/layouts/Base.astro')
const worker=read('src/worker.js')
const pricing=read('src/pages/pricing/index.astro')
const home=read('src/pages/index.astro')
const sitemap=read('src/pages/sitemap.xml.ts')
const resources=read('src/data/seoResources.ts')
const resourceIndex=read('src/pages/resources/index.astro')
const resourceTemplate=read('src/pages/resources/[slug].astro')
const bestOptometry=read('src/pages/resources/best-optometry-software-guide/index.astro')
const bestOphthalmology=read('src/pages/resources/best-ophthalmology-software-guide/index.astro')
const cloudOptometry=read('src/pages/resources/cloud-based-optometry-software-guide/index.astro')
const ophthalmologyBuyer=read('src/pages/resources/ophthalmology-software-buyers-guide/index.astro')
const optometry=read('src/pages/optometry-software/index.astro')
const ophthalmology=read('src/pages/ophthalmology-software/index.astro')
const optical=read('src/pages/optical-management/index.astro')
const pkg=JSON.parse(read('package.json'))

check(base.includes('href="/pricing/">Pricing</a>'),'Pricing is linked in repository navigation')
check((base.match(/<img src="\/oculivo-brand-logo\.png"/g)||[]).length===2,'Header and footer use the identical approved Oculivo artwork')
check(!base.includes('<svg viewBox="0 0 64 44"')&&!base.includes('oculivo-word'),'No competing inline SVG or text wordmark in shared layout')
check(base.includes('href="/oculivo-favicon.png"')&&!base.includes('href="/favicon.svg"'),'Single branded eye favicon is referenced in all shared pages')
check(home.includes('home-pricing-grid')&&['$399','$599','$799'].every(x=>home.includes(x)),'Homepage prominently shows every pricing plan')
check(home.includes('href="/pricing/"'),'Homepage links directly to full pricing')
check(worker.includes("incoming.pathname === '/'")&&worker.includes("env.ASSETS.fetch(request)"),'First-party homepage bypasses legacy upstream proxy')

check(base.includes('href="/security/">Security</a>'),'Security is linked from the public site')
check(!base.includes('\\n'),'Base metadata has no literal newline escapes')
check(base.includes('schema')&&base.includes('JSON.stringify(schema)'),'Page-specific structured data can be rendered alongside site schema')
const mainLinks=(base.match(/<div class="main-links">([\s\S]*?)<\/div>/)||[])[1]||''
const mobileLinks=(base.match(/<div class="mobile-nav-panel">([\s\S]*?)<\/div>/)||[])[1]||''
check(!mainLinks.includes('/website-seo')&&!mobileLinks.includes('/website-seo'),'Website + SEO is removed from primary desktop/mobile navigation')
check(base.includes('href="/resources/">Practice resources</a>'),'SEO resource library remains internally linked from the footer')
check(base.includes('oculivo_cta_click')&&base.includes("ctaType = 'demo'")&&base.includes("ctaType = 'pricing'"),'Repository-owned pages track demo and pricing CTA clicks in GA4')
check(worker.includes("'/pricing'")&&worker.includes("'/pricing/'"),'Worker serves pricing from repository assets')
check(worker.includes("'/security'")&&worker.includes("'/security/'"),'Worker serves security from repository assets')
check(worker.includes("incoming.pathname === '/resources'")&&worker.includes("incoming.pathname.startsWith('/resources/')"),'Worker serves the SEO resource library from repository assets')
check(worker.includes('Website\\s*\\+\\s*SEO')&&worker.includes('/gi, \'\')'),'Proxied legacy navigation strips every Website + SEO nav occurrence')
check(worker.includes('HOME_SCHEMA')&&worker.includes('oculivo.com/#organization'),'Proxied homepage receives Organization/WebSite structured data when missing')
check(worker.includes('canonicalPublicUrl')&&worker.includes("canonical.hostname = 'oculivo.com'"),'Proxied public pages normalize canonical and robots signals')
check(worker.includes('index,follow,max-image-preview:large')&&worker.includes('(?:robots|googlebot|bingbot)'),'Legacy proxy robots metadata cannot reintroduce noindex')
check(worker.includes('canonicalPublicUrl(incoming)')&&worker.includes('Cloud-based eye care practice management software'),'Legacy fallback retains canonical SEO signals while main homepage is served first party')
check(worker.includes('oculivo_cta_click')&&worker.includes('taxrescrm.app/book?product=oculivo'),'Proxied legacy pages track demo/pricing/app CTA clicks in GA4')
check(worker.includes("'/oculivo-brand-logo.png'")&&worker.includes("'/oculivo-favicon.png'")&&worker.includes("'/site.webmanifest'"),'Worker serves only the approved primary logo and favicon assets')
check(worker.includes('G-WR6GGVYLXX')&&worker.includes('yguz2tkhnt'),'GA4 and Clarity injection guards are present')
check(worker.includes('BC8190C5D48F98C3E4C4A6EC29AA5CB3'),'Bing verification is preserved')
check(['$399','$599','$799'].every(x=>pricing.includes(x)),'All three published pricing tiers are present')
check(pricing.includes('AggregateOffer'),'Pricing structured data is present')
check(sitemap.includes("'pricing/'")&&sitemap.includes("'security/'"),'Pricing and security are in the sitemap')
check(!sitemap.includes("'demo/'"),'Redirect-only demo route is excluded from sitemap')
check(sitemap.includes("'resources/'")&&sitemap.includes('seoResources.map'),'SEO resource library and generated guides are in the sitemap')
check(['best-optometry-software-guide','best-ophthalmology-software-guide','cloud-based-optometry-software-guide','ophthalmology-software-buyers-guide'].every(x=>sitemap.includes(x)),'High-intent commercial SEO guides are explicitly included in sitemap')
check((resources.match(/slug:/g)||[]).length>=10,'At least ten query-focused SEO resource guides are defined')
check(resourceIndex.includes('seoResources.map'),'Resource hub links all generated SEO guides')
check(['best-optometry-software-guide','best-ophthalmology-software-guide','cloud-based-optometry-software-guide','ophthalmology-software-buyers-guide'].every(x=>resourceIndex.includes(x)),'Resource hub links all high-intent commercial guides')
check(resourceTemplate.includes("'@type':'Article'")&&resourceTemplate.includes("'@type':'FAQPage'"),'Generated resource pages include Article and FAQ structured data')
check([bestOptometry,bestOphthalmology,cloudOptometry,ophthalmologyBuyer].every(x=>x.includes('FAQPage')&&x.includes('Article')),'High-intent static guides include Article and FAQ structured data')
check(optometry.includes('Optometry Software for Scheduling, Billing & Optical')&&/["']@type["']\s*:\s*["']FAQPage["']/.test(optometry)&&optometry.includes('/resources/optometry-software-buyers-guide/')&&optometry.includes('/resources/cloud-based-optometry-software-guide/'),'Optometry pillar targets commercial cloud/practice-management intent with FAQ and buyer-guide links')
check(ophthalmology.includes('Ophthalmology Practice Management Software')&&/["']@type["']\s*:\s*["']FAQPage["']/.test(ophthalmology)&&ophthalmology.includes('/resources/ophthalmology-referral-workflow/')&&ophthalmology.includes('/resources/ophthalmology-software-buyers-guide/'),'Ophthalmology pillar targets commercial cloud/practice-management intent with FAQ and buyer-guide links')
check(optical.includes('Optical Inventory & Order Management Software')&&/["']@type["']\s*:\s*["']FAQPage["']/.test(optical)&&optical.includes('/resources/optical-inventory-management-guide/'),'Optical pillar targets inventory/order intent with FAQ and internal links')
const seo=read('src/pages/website-seo/index.astro')
check(!/reputation management|call tracking|appointment attribution|portal messages|portal conversations|automation/i.test(pricing+'\n'+seo),'Pricing and SEO pages contain no unsupported marketing claims')
check(pkg.dependencies?.astro==='4.16.18'&&pkg.devDependencies?.typescript==='5.6.3'&&pkg.devDependencies?.wrangler==='4.20.0','Website toolchain versions are pinned')
if(process.exitCode)process.exit(process.exitCode)

/* CTR and crawl coverage: protect useful, distinct search snippets and site indexability. */
const searchPages = [
 ['home',home],
 ['optometry',optometry],
 ['ophthalmology',ophthalmology],
 ['optical',optical],
 ['pricing',pricing]
]
const extracted = searchPages.map(([name,html])=>{
 const tag=html.match(/<Base\s+title="([^"]+)"\s+description="([^"]+)"/)
 check(Boolean(tag),name+' has explicit title and meta description')
 return {name,title:tag?.[1]||'',description:tag?.[2]||''}
})
check(new Set(extracted.map(x=>x.title)).size===extracted.length,'Core buyer-intent landing pages have unique titles')
check(extracted.every(x=>x.title.length>=30&&x.title.length<=67),'Core SEO titles are human-readable and fit usual search-result limits')
check(extracted.every(x=>x.description.length>=95&&x.description.length<=165),'Core SEO descriptions are informative and not excessively long')
check(base.includes('<link rel="canonical" href={canonical} />'),'Shared pages declare canonical URLs')
check(base.includes('max-image-preview:large'),'Search robots are permitted large image previews')
const robots=read('src/pages/robots.txt.ts')
check(robots.includes('User-agent: *')&&robots.includes('Allow: /')&&robots.includes('https://oculivo.com/sitemap.xml'),'robots.txt explicitly permits public crawlers and links sitemap')
check(sitemap.includes('locations/')&&sitemap.includes('resources/'),'Sitemap includes geographic and educational landing pages')



const previewComponent=read('src/components/ProductPreview.astro')
const pagePhoto=read('src/components/PagePhoto.astro')
const featuresPage=read('src/pages/features/index.astro')
const previewSurfaces=[home,pricing,featuresPage,previewComponent]
check(previewSurfaces.every(source=>!/ILLUSTRATIVE PRODUCT PREVIEW|SAMPLE INTERFACE|illustrative sample information|Illustrative Oculivo interface preview|Visual example; not live practice data|Patient overview · Example data/i.test(source)),
  'Marketing pages and preview widgets no longer display illustrative/sample-interface labels')
check(pagePhoto.includes('{eyebrow && <figcaption')&&
  featuresPage.includes('eyebrow=""')&&pricing.includes('eyebrow=""'),
  'Dashboard and billing preview image overlays can be removed without hiding preview images')
check(home.includes('<ProductPreview variant="dashboard"/>')&&
  !home.includes('class="oc-product-label"'),
  'Homepage preserves the CRM preview image without its unnecessary illustrative disclaimer')

const websiteWorkflow=read('.github/workflows/website-build-gate.yml')
const seoWorkflow=read('.github/workflows/seo-commercial-intent.yml')
check([websiteWorkflow,seoWorkflow].every(yml=>yml.includes('workflow_dispatch:')&&!/\n  (?:push|pull_request):/.test(yml)),
  'GitHub Actions remain manual-only; website publishing belongs to Cloudflare native Git integration')

const workflowOrbit=read('src/components/WorkflowOrbit.astro')
check(home.includes("data-oc-reveal")&&home.includes("IntersectionObserver")&&home.includes("observer.unobserve(entry.target)")&&home.includes("oc-motion-ready"),
  'Homepage animation uses intersection observation to progressively reveal offscreen sections')
check(home.includes("window.matchMedia('(prefers-reduced-motion: reduce)')")&&home.includes("@media (prefers-reduced-motion: reduce)")&&home.includes("opacity:1!important"),
  'Motion preferences disable animation and never hide content for reduced-motion visitors')
check(!home.includes("document.querySelector<HTMLElement>('.oc-hero-photo')")&&
  home.includes('<WorkflowOrbit/>')&&workflowOrbit.includes('oc-orbit-path-one'),
  'Obsolete hero-photo pointer effects were replaced with the interactive practice orbit')
check(home.includes("oc-hero-enter-copy")&&home.includes("oc-hero-enter-visual")&&home.includes("oc-aqua-beacon")&&home.includes("oc-hero2-primary:hover"),
  'Homepage animates the hero, subtle brand indicator and demo CTA without altering copy or routes')
check(home.includes("window.addEventListener('pagehide', () => observer.disconnect()")&&
  !home.includes("setInterval("),
  'Motion listeners clean up and avoid persistent timers')


check(home.includes("import WorkflowOrbit from '../components/WorkflowOrbit.astro'")&&
  home.includes('<WorkflowOrbit/>')&&home.includes('oc-orbit-hero')&&
  !home.includes('<div class="oc-hero-photo oc-hero-enter-visual">'),
  'Homepage replaces the static hero photo with the new connected practice workflow visualization')
check(workflowOrbit.includes("id:'appointments'")&&workflowOrbit.includes("id:'patients'")&&
  workflowOrbit.includes("id:'clinical'")&&workflowOrbit.includes("id:'optical'")&&
  workflowOrbit.includes("id:'billing'")&&workflowOrbit.includes("id:'team'"),
  'Connected practice diagram covers all six relevant eye-care CRM workflows')
check(workflowOrbit.includes("data-workflow-step")&&workflowOrbit.includes("aria-pressed")&&
  workflowOrbit.includes("data-workflow-description")&&workflowOrbit.includes("aria-live="),
  'Diagram interactions have accessible selected states and live workflow descriptions')
check(workflowOrbit.includes("data-workflow-motion")&&workflowOrbit.includes("Pause motion")&&
  workflowOrbit.includes("Resume motion")&&workflowOrbit.includes("prefers-reduced-motion: reduce"),
  'Workflow animation has user pause control and respects system reduced-motion setting')
check(workflowOrbit.includes("window.clearInterval(timer)")&&
  workflowOrbit.includes("pagehide")&&workflowOrbit.includes("document.hidden"),
  'Orbit timer is controlled, cleaned up and pauses updates in background tabs')
check(home.includes('href="/demo/" class="oc-hero2-primary"')&&
  home.includes('href="/pricing/" class="oc-hero2-secondary"')&&
  home.includes("Oculivo eye care software for appointments, patient records"),
  'Distinctive new hero preserves working demo/pricing CTAs and SEO description')
