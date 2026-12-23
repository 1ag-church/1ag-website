// The Scripture and prayer page (1ag.tv/prayer/) is plain HTML. This only adds
// the same ad click counting the other ad landing pages have.
import { initializeDirectionsTracking, trackCall, trackWatchLive } from '../src/directionsTracking.mjs';

initializeDirectionsTracking();
document.getElementById('call')?.addEventListener('click', trackCall);
document.getElementById('watch')?.addEventListener('click', trackWatchLive);
