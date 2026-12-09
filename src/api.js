// Camada de dados 100% local: replica os endpoints do antigo backend (FastAPI + MongoDB)
// para que o site funcione estático, sem servidor, 24h por dia.
import fruitsData from './data/fruits.json';

const ALL = fruitsData;
const RARITY_ORDER = { 'Única': 5, 'Mítica': 4, 'Muito Rara': 3, 'Rara': 2, 'Comum': 1 };
const ok = (data) => Promise.resolve({ data });
const top10 = (cmp) => [...ALL].sort(cmp).slice(0, 10);
const lower = (s) => (s || '').toLowerCase();

function listFruits(params = {}) {
  let f = ALL.filter(
    (x) =>
      (!params.type || x.type === params.type) &&
      (!params.rarity || x.rarity === params.rarity) &&
      (params.available === undefined || x.available === params.available)
  );
  if (params.sort_by === 'price_asc') f = [...f].sort((a, b) => a.price - b.price);
  else if (params.sort_by === 'price_desc') f = [...f].sort((a, b) => b.price - a.price);
  else if (params.sort_by === 'name') f = [...f].sort((a, b) => a.name.localeCompare(b.name));
  return f;
}

function search(s = {}) {
  let f = ALL.filter(
    (x) =>
      (!s.fruit_type || x.type === s.fruit_type) &&
      (!s.rarity || x.rarity === s.rarity) &&
      (!s.fighting_style || (x.fighting_styles || []).includes(s.fighting_style))
  );
  const d = lower(s.description);
  if (d) {
    f = f.filter(
      (x) =>
        (x.keywords || []).some((k) => d.includes(lower(k))) ||
        lower(x.power).includes(d) ||
        lower(x.description).includes(d)
    );
  }
  if (s.budget) f = f.filter((x) => x.price <= s.budget);
  const score = (x) => (d ? -(x.keywords || []).filter((k) => d.includes(lower(k))).length : 0);
  return [...f].sort((a, b) => {
    const av = (b.available ? 1 : 0) - (a.available ? 1 : 0);
    return av !== 0 ? av : score(b) - score(a);
  });
}

const notFound = () => Promise.reject(new Error('Fruta não encontrada'));

const api = {
  get(url, { params } = {}) {
    if (url === '/fruits') return ok(listFruits(params));
    if (url.startsWith('/fruits/')) {
      const f = ALL.find((x) => x.id === decodeURIComponent(url.slice(8)));
      return f ? ok(f) : notFound();
    }
    if (url === '/black-market') return ok(ALL);
    if (url === '/rankings/expensive') return ok(top10((a, b) => b.price - a.price));
    if (url === '/rankings/destructive') return ok(top10((a, b) => (b.destructive_power || 0) - (a.destructive_power || 0)));
    if (url === '/rankings/defense') return ok(top10((a, b) => (b.defense_rating || 0) - (a.defense_rating || 0)));
    if (url === '/rankings/speed') return ok(top10((a, b) => (b.speed_rating || 0) - (a.speed_rating || 0)));
    if (url === '/rankings/rare')
      return ok(top10((a, b) => (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0) || b.price - a.price));
    return Promise.reject(new Error('Rota desconhecida: ' + url));
  },
  post(url, body) {
    if (url === '/search') return ok(search(body));
    return Promise.reject(new Error('Rota desconhecida: ' + url));
  },
};

export default api;
