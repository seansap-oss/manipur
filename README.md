# Manipur.com

Interactive classifieds prototype starting in Imphal. Run with Node.js 22+ and npm.

    npm ci
    npm test
    npm run dev

Open http://127.0.0.1:4173/ in a WebGL-enabled browser. The local server listens on loopback only. Internet is required for map tiles. The test command checks JavaScript syntax.

Drag the globe, enter Manipur and search for jobs. Select the barista listing to see another listing at the same location. Select List to try a new listing. Tap the map or an existing pin to set its coordinates. Listings are stored in browser local storage only. Use fictional contact details for testing. Voice input requires browser support and permission and may use the browser vendor's speech service.

Example businesses, vacancy details, prices, locations and floors are fictional. The map uses public building data where available. It does not verify addresses, availability or floor plans. No backend, paid promotion, payments, AI agent, live weather or route planning is included. Directions open Google Maps.

## Assets and services

- [MapLibre GL JS](https://maplibre.org/) with [OpenFreeMap](https://openfreemap.org/), OpenMapTiles and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
- [Earth Blue Marble via three-globe](https://github.com/vasturiano/three-globe/blob/master/example/img/earth-blue-marble.jpg) and [cloud layer via three.js examples](https://github.com/mrdoob/three.js/blob/dev/examples/textures/planets/earth_clouds_1024.png).
- Cormorant Garamond via Fontsource, SIL Open Font License in FONT-LICENSE.txt.

Before commercial launch, confirm imagery rights and hosting capacity, replace sample data, and implement account security, moderated shared storage and consent for public contact details.
