/**
 * The building of a shop that stands alone, by one rule and in the words every CityMETER demo uses
 * (js/shell/venue-campus.js#buildingWords): the drawn building its point stands in; else the nearest drawn one within
 * 25 m (js/shell/building-join.js#nearestBuilding), a likely building and never a confirmed one, so its distance is said;
 * else none, and that is said only when the buildings round the point have been read. Neither of the last two is said
 * before the checked mall sites have answered for the shop: a point in the yard of a mall belongs to the mall.
 *
 * The nearest building is drawn solid, framed with the shop and named in the shop's panel, and dashes stand on the ground
 * round it, as in the newer shop demos (`install`, `sign`). It is no join: it enters no list of the shops in a building and
 * changes no count. A shop of a mall, or of a venue the page knows, stands in that one and
 * is not asked for here. The same bytes in every demo that carries this file.
 */
import {nearestBuilding} from './shell/building-join.js';
import {PLACE_REACH_M, PLACE_GROUND_LAYER, CAMPUS_MIN_ZOOM, buildingWords, growRingM, dashedRing} from './shell/venue-campus.js';

const READING = {th: 'กำลังอ่านอาคารในแผนที่', en: 'Reading the buildings on the map'};
/** A drawn building this near the point (metres) proves that the buildings there have been read. */
const PROOF_M = 150;
/** The buildings a view asks for reach at least this far round its middle (metres). */
const VIEW_M = 300;
/** The dashes stand this far from the walls (metres), as round the nearest building of the newer shop demos. */
const SIGN_M = 2.4;
/** Two levels above any building camera (js/shell/venue-campus.js): MapLibre 5.6.2 throws below it under a pitched camera. */
const GEOJSON_MAXZOOM = 24;

/** The dashes on the ground round one drawn building ({outer}) as GeoJSON; empty without one. Pure. */
export const signOf = piece => ({type: 'FeatureCollection', features: piece ? [{type: 'Feature', properties: {how: 'nearest'}, geometry: {type: 'MultiLineString', coordinates: dashedRing(growRingM(piece.outer, SIGN_M))}}] : []});

/**
 * `buildings()`: the pieces the map draws in detail, [{id, outer, holes, bbox}] · `version()` changes with them · `lang` ·
 * `again()`: the page looks once more. A page is not told when no mall site holds a point, so it is asked every `everyMs`,
 * twenty times at most; after that the building is said from what is known.
 */
export function createLoneBuilding({buildings, version, lang = 'th', again = null, everyMs = 500}) {
  let memo = {sign: ''}, readAt = null, map = null, signed = '', asked = {id: ''};
  const metres = (a, b) => Math.hypot((a[0] - b[0]) * 111320 * Math.cos((a[1] * Math.PI) / 180), (a[1] - b[1]) * 110574);
  function wait(id) {
    if (asked.id !== id) { clearTimeout(asked.timer); asked = {id, tries: 20, timer: 0}; }
    if (!again || !asked.tries) return false;
    const mine = asked;
    mine.timer ||= setTimeout(() => { mine.timer = 0; mine.tries--; again(); }, everyMs);
    return true;
  }
  return {
    /** The map has read the buildings of a view (installMassing `onResult`), round its middle [lon, lat]. */
    read(result, center) { if (result?.tiles > 0 && center) readAt = [...center]; },
    /**
     * How the building of a shop was found: {how: 'inside' | 'nearest' | 'none', pieceId, distanceM}; undefined while the
     * buildings round its point are not read. `inside`: the page's own join has the building the point stands in ·
     * `sited`: the checked mall sites have answered for this shop.
     */
    stateOf(id, point, {inside = false, sited = true} = {}) {
      if (!inside && !sited && wait(id)) return undefined;
      const sign = [id, version(), inside, readAt].join('|');
      if (memo.sign === sign) return memo.state;
      const near = inside ? null : nearestBuilding(buildings(), point, {maxM: PROOF_M, slackM: 0});
      const state = inside ? {how: 'inside', distanceM: 0} : near && near.distanceM <= PLACE_REACH_M ? {how: 'nearest', pieceId: near.pieceId, distanceM: near.distanceM}
        : near || (readAt && metres(readAt, point) <= VIEW_M) ? {how: 'none'} : undefined;
      memo = {sign, state};
      return state;
    },
    /** The layer of the dashes, under the buildings the page draws (`beforeId`: theirs); again after every change of the map's style. */
    install(target, {beforeId} = {}) {
      map = target; signed = '';
      if (map.getLayer(PLACE_GROUND_LAYER)) map.removeLayer(PLACE_GROUND_LAYER);
      if (map.getSource(PLACE_GROUND_LAYER)) map.removeSource(PLACE_GROUND_LAYER);
      const color = globalThis.getComputedStyle?.(document.documentElement).getPropertyValue('--map-selected-stroke').trim() || '#176B82';
      map.addSource(PLACE_GROUND_LAYER, {type: 'geojson', data: signOf(null), maxzoom: GEOJSON_MAXZOOM});
      map.addLayer({id: PLACE_GROUND_LAYER, type: 'line', source: PLACE_GROUND_LAYER, minzoom: CAMPUS_MIN_ZOOM,
        paint: {'line-color': color, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 1.5, 17, 2.5, 20, 4]}}, beforeId);
    },
    /** Dashes round the building of a state of `stateOf`: only round a nearest one. */
    sign(state) {
      const id = state?.how === 'nearest' ? state.pieceId : null, key = id === null ? '' : `${id}|${version()}`;
      if (!map || key === signed) return;
      signed = key;
      map.getSource(PLACE_GROUND_LAYER)?.setData(signOf(id === null ? null : buildings().find(b => b.id === id)));
    },
    /** The line of the panel. */
    words: state => (state ? buildingWords(state, {lang}) : READING[lang === 'en' ? 'en' : 'th']),
  };
}
