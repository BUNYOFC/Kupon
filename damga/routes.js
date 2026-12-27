// Rotalar: hepsine damga basan özel mühür kazanır. Duraklar landmarks.js anahtarlarıdır.
import { landmarks } from './landmarks.js';

const byKey = new Map(landmarks.map((l) => [l.key, l]));
export const routes = [
  ['bogaz', 'Boğaz’da bir gün', 'Kıyıdan kıyıya, köprülerin altından.', ['kiz-kulesi', 'dolmabahce-sarayi', 'ortakoy-camii', 'rumeli-hisari', 'beylerbeyi-sarayi', 'camlica-camii']],
  ['tarihi_yarimada', 'Tarihi Yarımada', 'Hepsi yürüme mesafesinde, üç imparatorluk bir arada.', ['ayasofya', 'sultanahmet-camii', 'topkapi-sarayi', 'yerebatan-sarnici', 'kapalicarsi', 'misir-carsisi', 'suleymaniye-camii']],
  ['karadeniz', 'Karadeniz turu', 'Amasra’dan Borçka’ya, denizi hep solunda tut.', ['amasra-kalesi', 'sinop-cezaevi', 'bandirma', 'boztepe', 'giresun-kalesi', 'sumela', 'zilkale', 'karagol']],
  ['unesco', 'UNESCO yerleri', 'Dünya Mirası Listesi’nden on beş durak.', ['ayasofya', 'goreme', 'divrigi', 'hattusa', 'nemrut', 'pamukkale', 'safranbolu', 'truva', 'selimiye-camii', 'efes', 'ani', 'afrodisias', 'gobeklitepe', 'arslantepe', 'sardes']],
  ['kapadokya', 'Kapadokya ve çevresi', 'Kayaya oyulmuş vadiler, kaleler, manastırlar.', ['goreme', 'uchisar-kalesi', 'ihlara', 'gumusler']],
  ['guneydogu', 'Güneydoğu', 'Fırat ile Dicle arasında, tarihin başladığı yerler.', ['zeugma', 'gobeklitepe', 'balikligol', 'nemrut', 'on-gozlu', 'kasimiye', 'hasankeyf']],
  ['antik_kentler', 'Antik kentler', 'Tiyatrolar, tapınaklar, unutulmuş başkentler.', ['efes', 'afrodisias', 'pamukkale', 'aizanoi', 'sardes', 'truva', 'aspendos', 'hattusa']],
  ['goller', 'Göller', 'Beyaz kıyılar, adalar ve orman yansımaları.', ['abant', 'salda', 'egirdir', 'karagol', 'akdamar']],
].map(([slug, name, blurb, stops]) => ({ slug, name, blurb, stops: stops.map((k) => byKey.get(`landmark:${k}`)) }));

/** visits: Map(yer anahtarı → ilk ziyaret { at, tz }). Tamamlandıysa doneAt, son durağın ilk ziyaretidir. */
export function progress(route, visits) {
  const done = route.stops.map((s) => visits.get(s.key)).filter(Boolean);
  const last = done.length === route.stops.length ? done.reduce((a, b) => (b.at > a.at ? b : a)) : null;
  return { slug: route.slug, name: route.name, blurb: route.blurb, total: route.stops.length, done: done.length, doneAt: last?.at ?? null, tz: last?.tz ?? null };
}
export const completed = (visits) => routes.map((r) => progress(r, visits)).filter((r) => r.doneAt);
