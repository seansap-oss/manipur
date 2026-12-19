# Manipur.com

Without a backend the default page is the demo classifieds feed. Map view and Browse switch between the same listings and filters. Use /#map for the map and /#globe for the original globe. Account opens a local-only preview of saved listings and posted ads. Featured offers and trending samples are illustrative, with stock photos served from images.unsplash.com. No user accounts, popularity analytics or public advertising backend are connected.

Interactive classifieds prototype starting in Imphal. Run with Node.js 22+ and npm.

    npm ci
    npm test
    npm run test:db
    npm run dev -- --port 4173

Open http://127.0.0.1:4173/ in a WebGL-enabled browser. The local server listens on loopback only. Internet is required for map tiles. The test command checks JavaScript syntax, directory consistency, category isolation and building footprint matching.

Drag the globe and enter Manipur. Under All, select Valley Coffee to see the barista vacancy at the same address. Under Jobs, only job listings appear. Search within a filter or choose All to reset. Open the top-left menu and search for Resorts to narrow Businesses. The top strip scrolls horizontally. Gold dots indicate sample offers.

Use the layer button on the right to change appearance and map type. Satellite uses regional imagery. Hybrid adds roads and labels. Street View and high-detail Google satellite imagery open externally. Zoom in on the road map and tilt to see available 3D footprints. Select a building to inspect matching listings. Geometry and height coverage vary. An overlapping business name or a nearby address alone does not establish a footprint match.

Choose List to try a new listing. Tap the map or an existing pin to set its coordinates. Add a merchant URL, offer or product list to preview a small storefront. Listings are stored in browser local storage only. Use fictional contact details for testing. Voice input requires browser support and permission and may use the browser vendor's speech service.

Example businesses, vacancy details, prices, locations and floors are fictional. The map uses public building data where available. It does not verify addresses, availability or floor plans. Demo mode has no live backend, payments, AI agent, weather or routing. Directions open Google Maps.

## Connected marketplace

The React portal at /marketplace adapts Online Keithel c867527. Use /account, /dashboard, /sell, /messages and /admin. The production build switches the home page to the portal when configured. /?browse=1 and /#map share published ads. Ads without coordinates can appear in text searches only. Nearby uses straight-line distance from GPS or the map centre. Area mode rounds coordinates to 0.01 degrees before submission. Address text, photos and descriptions are public and may reveal more detail.

1. In a fresh dedicated Supabase project run database/schema.sql, then database/migrations/012 through 015 in order, database/manipur.sql and database/storage.sql. Configure Auth site URL and redirect URLs for the deployment. Verify Realtime publication for messages.
2. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (sb_publishable_ prefix) in the build environment. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY server-side only for administrative APIs. Never prefix privileged keys with VITE_. Rebuild after changing public settings.
3. Register the owner and grant the verified auth user ID membership in public.admins using the trusted SQL console. Review policies, terms, storage access and email delivery before accepting public ads. Leave payment secrets unset for free launch.
4. Test posting, moderation, listing photos, map visibility and private replies with separate users on the deployed site. npm run test:db uses an isolated Postgres instance with simulated auth and does not test hosted services.

## Assets and services

The map starts in north-up 2D. The 3D control switches to a pitched road map with extruded buildings. Satellite is imagery alone and Hybrid overlays roads and labels. The default regional imagery is limited to MapLibre zoom 13 to prevent overzooming 256px source tiles. For closer coverage the static build accepts a domain-restricted browser key in PUBLIC_MAPTILER_KEY for MapTiler Satellite v2. Verify current licensing, attribution, local imagery quality and usage limits before enabling. This value is visible in the built JavaScript. Never supply a private key.

The nine compressed `imphal-*.pbf` vector tiles cover central Imphal. They are a derived database under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/), made from [Overture Maps Foundation buildings](https://docs.overturemaps.org/attribution/) release 2026-12-16.0, © OpenStreetMap contributors, Google Open Buildings and Microsoft ML Buildings. The gzip files are the downloadable machine-readable data. Serve with Content-Encoding gzip. Tile coordinates are zoom 14, x 12466–12468 and y 7024–7026.

Only above-ground footprints are used. Across 103,885 distinct feature IDs, 42 had a height or floor count. The rest use illustrative 4–10 m heights and a varied colour palette derived from their IDs. These are simplified extrusions, without surveyed elevations, façade textures or accurate room positions. The layer loads on the road map at zoom 14 and above. Satellite alone hides extrusions.

The map opens directly at [the Imphal preview](http://127.0.0.1:4173/#map). Drag, tilt, pinch or rotate to hide controls. Tap or pause to restore them. Back closes an open panel first, then prompts before returning to the globe. The site cannot control Android system-level app closing.

- [MapLibre GL JS](https://maplibre.org/) with [OpenFreeMap](https://openfreemap.org/), OpenMapTiles and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
- [Sentinel-2 cloudless](https://s2maps.eu) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024). [Non-commercial preview only](https://eox.at/2025/03/sentinel-2-cloudless-2024/). License or replace the satellite layer before monetization.
- [Earth Blue Marble via three-globe](https://github.com/vasturiano/three-globe/blob/master/example/img/earth-blue-marble.jpg) and [cloud layer via three.js examples](https://github.com/mrdoob/three.js/blob/dev/examples/textures/planets/earth_clouds_1024.png).
- Cormorant Garamond via Fontsource, SIL Open Font License in FONT-LICENSE.txt.

Before commercial launch, confirm imagery rights and hosting capacity, replace sample data, and implement account security, moderated shared storage and consent for public contact details.

## Proposed rollout

1. Launch a free Imphal pilot. Give each premises a stable ID, entrance, optional floor and unit. Verify merchant access, review changes and expire stale vacancies and offers. Keep building information independent of individual listings.
2. Give merchants a storefront with tracked outbound enquiries and booking links. Test clearly labelled sponsored offers that respect the selected category. Measure unique impressions and enquiries separately.
3. Add an account-based rewards pilot. Store campaign rules and stock on the server. Issue a random opaque claim linked to the signed-in recipient, merchant and expiry. Put only a short-lived token in the QR. Require an authorised merchant scan and atomically transition an eligible unredeemed claim to redeemed. Test simultaneous scans, expiry, refunds and audit history before adding giveaways.
4. Add native reservations and scheduled orders only after defining acceptance, cancellation, support and refund workflows. Model the proposed 20% commission against completed orders before charging anyone. Consider consent-based delivery tracking, trip stops, traffic and weather later.

