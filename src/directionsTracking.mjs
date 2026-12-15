// Reuse the account's manual conversion actions for two clicks only:
// a directions request on the visit page, and a Watch Live click on the home
// or visit page. Never send a conversion on a page load or build a remarketing audience.
const GOOGLE_TAG_ID = 'AW-10877264762';
// The church's separate paid Google Ads account (844-075-4697), used for the
// Christmas display banners. It gets the same base tag settings and no
// conversions of its own.
const PAID_ADS_TAG_ID = 'AW-18637402709';
const DIRECTIONS_CONVERSION = `${GOOGLE_TAG_ID}/2_IeCLi-1rADEPrG18Io`;
const WATCH_LIVE_CONVERSION = `${GOOGLE_TAG_ID}/l5lLCKm_9sgdEPrG18Io`;
const PUBLIC_HOSTS = ['1ag.tv', 'www.1ag.tv'];
// Pages where the tag may load. Hash routes: '' and '#home' are the home page.
const MEASURED_PAGES = { '': '', '#home': '', '#visit': '#visit' };

export function createDirectionsTracker(win, doc) {
  let initialized = false;
  let reported = false;
  let watchReported = false;

  const onPublicHost = () => PUBLIC_HOSTS.includes(win.location.hostname);
  const currentPage = () => win.location.hash || '';
  const canMeasure = () =>
    onPublicHost() && Object.prototype.hasOwnProperty.call(MEASURED_PAGES, currentPage());
  const onVisitPage = () => onPublicHost() && currentPage() === '#visit';

  function initialize() {
    if (!canMeasure()) return false;
    if (initialized) return true;
    try {
      win.dataLayer = win.dataLayer || [];
      win.gtag = win.gtag || function () { win.dataLayer.push(arguments); };
      win.gtag('set', 'allow_ad_personalization_signals', false);
      win.gtag('set', 'restricted_data_processing', true);
      win.gtag('js', new Date());
      // Do not send page URLs containing arbitrary queries or staff routes.
      const measuredUrl = new URL(`https://1ag.tv/${MEASURED_PAGES[currentPage()]}`);
      const incoming = new URLSearchParams(win.location.search || '');
      for (const key of ['gclid', 'gbraid', 'wbraid']) {
        const value = incoming.get(key);
        if (value) measuredUrl.searchParams.set(key, value);
      }
      const tagSettings = {
        allow_ad_personalization_signals: false,
        restricted_data_processing: true,
        send_page_view: false,
        page_location: measuredUrl.href,
        page_referrer: '',
      };
      win.gtag('config', GOOGLE_TAG_ID, { ...tagSettings });
      win.gtag('config', PAID_ADS_TAG_ID, { ...tagSettings });
      const script = doc.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_TAG_ID}`;
      doc.head.appendChild(script);
      initialized = true;
      return true;
    } catch {
      // Measurement must never prevent visitors from opening directions.
      return false;
    }
  }

  function track(event) {
    if (!event?.isTrusted || event.defaultPrevented || reported || !onVisitPage() || !initialize()) return false;
    try {
      win.gtag('event', 'conversion', {
        send_to: DIRECTIONS_CONVERSION,
        allow_ad_personalization_signals: false,
        restricted_data_processing: true,
      });
      reported = true;
      return true;
    } catch {
      return false;
    }
  }

  // Watch Live opens the online service in a new tab, so the click is never
  // delayed or intercepted; at most one conversion per page lifetime.
  function trackWatchLive(event) {
    if (!event?.isTrusted || event.defaultPrevented || watchReported || !initialize()) return false;
    try {
      win.gtag('event', 'conversion', {
        send_to: WATCH_LIVE_CONVERSION,
        allow_ad_personalization_signals: false,
        restricted_data_processing: true,
      });
      watchReported = true;
      return true;
    } catch {
      return false;
    }
  }

  return { initialize, track, trackWatchLive };
}

const tracker = typeof window === 'undefined' ? null : createDirectionsTracker(window, document);
export const initializeDirectionsTracking = () => tracker?.initialize();
export const trackVisitDirections = (event) => tracker?.track(event);
export const trackWatchLive = (event) => tracker?.trackWatchLive(event);
