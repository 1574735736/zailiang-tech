/* =========================================================
   map.js — 联系我们页的地图（Leaflet + 高德瓦片，无需 Key）
   坐标：绿地滨湖国际城 3 区（GCJ-02，与高德瓦片一致）
   ========================================================= */

(function () {
  "use strict";

  var host = document.getElementById("amap");
  if (!host) return;

  var fallback = document.getElementById("mapFallback");

  function showFallback() {
    host.style.display = "none";
    if (fallback) fallback.classList.add("is-visible");
  }

  if (typeof window.L === "undefined") {
    showFallback();
    return;
  }

  var POS = [34.66966, 113.64563];

  var map = window.L.map("amap", {
    center: POS,
    zoom: 16,
    minZoom: 12,
    maxZoom: 18,
    zoomControl: false,
    scrollWheelZoom: false,
    attributionControl: true
  });

  window.L.control.zoom({ position: "bottomright" }).addTo(map);

  // 瓦片迟迟不出现时给一句提示，但保留地图与标记，不整块隐藏
  var tilesOk = false;
  var hint = document.getElementById("mapHint");
  map.on("tileload", function () {
    tilesOk = true;
    if (hint) hint.classList.remove("is-visible");
  });

  window.L.tileLayer(
    "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
    {
      subdomains: "1234",
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.amap.com/" target="_blank" rel="noopener">高德地图</a>'
    }
  ).addTo(map);

  window.setTimeout(function () {
    if (tilesOk || !hint) return;
    var loaded = map.getContainer().querySelectorAll("img.leaflet-tile-loaded").length;
    if (loaded === 0) hint.classList.add("is-visible");
  }, 7000);

  var pin = window.L.divIcon({
    className: "map-pin-icon",
    html: '<span class="map-pin-wrap"><span class="map-pin"></span></span>',
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34]
  });

  var marker = window.L.marker(POS, { icon: pin, title: "在亮科技" }).addTo(map);

  marker.bindPopup(
    '<strong>在亮科技</strong><br>' +
    '河南省郑州市二七区金水源街道<br>' +
    '绿地滨湖国际城 3 区 1 号楼',
    { closeButton: false }
  );

  // 小屏不默认展开气泡，避免挡住整张地图
  if (window.innerWidth >= 700) marker.openPopup();

  marker.on("click", function () { map.openPopup(marker.getPopup()); });

  // 小屏上默认缩放小一级，避免街区太挤
  function fitZoom() {
    var z = window.innerWidth < 700 ? 15 : 16;
    if (map.getZoom() !== z) map.setZoom(z);
  }
  fitZoom();
  window.addEventListener("resize", fitZoom);
})();
