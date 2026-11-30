/**
 * Strona HTML z mapą Leaflet 1.9.4 (OpenStreetMap, bez klucza API) uruchamiana w WebView.
 *
 * Komunikacja (zawsze JSON w postaci tekstu):
 *  WebView -> RN:  { type: 'MAP_MOVED', bounds: {minLat,maxLat,minLon,maxLon}, zoom }
 *                  { type: 'ADD_FAVORITE', stop: { stopId, name, lat, lon } }
 *  RN -> WebView:  window.renderStops([{ stopId, name, lat, lon }])   (injectJavaScript)
 *                  window.showUserLocation(lat, lon)
 *                  window.setHint(text | null)
 */
export const GDANSK_CENTER = { lat: 54.352, lon: 18.646 };
export const INITIAL_ZOOM = 14;

export const leafletHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { height: 100%; width: 100%; margin: 0; padding: 0; }
    #hint {
      position: absolute; top: 12px; left: 50%; transform: translateX(-50%);
      z-index: 1000; background: rgba(31, 41, 55, 0.85); color: #fff;
      padding: 6px 12px; border-radius: 16px; font: 13px system-ui, sans-serif;
      display: none; white-space: nowrap;
    }
    .fav-btn {
      margin-top: 6px; padding: 6px 10px; border: 0; border-radius: 8px;
      background: #2563EB; color: #fff; font-weight: bold; cursor: pointer;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <div id="hint"></div>
  <script>
    var map = L.map('map').setView([${GDANSK_CENTER.lat}, ${GDANSK_CENTER.lon}], ${INITIAL_ZOOM});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    var stopsLayer = L.layerGroup().addTo(map);
    var userMarker;

    function send(message) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(message));
      }
    }

    function handleFavoriteClick(stopId, name, lat, lon) {
      send({ type: 'ADD_FAVORITE', stop: { stopId: stopId, name: name, lat: lat, lon: lon } });
    }

    function reportBounds() {
      var b = map.getBounds();
      send({
        type: 'MAP_MOVED',
        bounds: { minLat: b.getSouth(), maxLat: b.getNorth(), minLon: b.getWest(), maxLon: b.getEast() },
        zoom: map.getZoom()
      });
    }

    // Popup budowany z węzłów DOM (nie z HTML-a), więc nazwa przystanku nie może wstrzyknąć kodu.
    function buildPopup(stop) {
      var box = document.createElement('div');
      var title = document.createElement('b');
      title.textContent = stop.name;
      box.appendChild(title);
      box.appendChild(document.createTextNode(' (#' + stop.stopId + ')'));
      box.appendChild(document.createElement('br'));
      var btn = document.createElement('button');
      btn.className = 'fav-btn';
      btn.textContent = '⭐ Dodaj do ulubionych';
      btn.addEventListener('click', function () {
        handleFavoriteClick(stop.stopId, stop.name, stop.lat, stop.lon);
      });
      box.appendChild(btn);
      return box;
    }

    window.renderStops = function (stops) {
      stopsLayer.clearLayers();
      stops.forEach(function (stop) {
        L.marker([stop.lat, stop.lon]).bindPopup(buildPopup(stop)).addTo(stopsLayer);
      });
    };

    window.showUserLocation = function (lat, lon) {
      if (userMarker) map.removeLayer(userMarker);
      userMarker = L.circleMarker([lat, lon], {
        radius: 9, fillColor: '#2563EB', color: '#FFFFFF', weight: 2, opacity: 1, fillOpacity: 0.9
      }).addTo(map);
      userMarker.bindPopup('<b>Twoja lokalizacja</b>').openPopup();
      map.setView([lat, lon], 16);
    };

    window.setHint = function (text) {
      var el = document.getElementById('hint');
      el.textContent = text || '';
      el.style.display = text ? 'block' : 'none';
    };

    map.on('moveend', reportBounds);
    reportBounds();
  </script>
</body>
</html>`;
