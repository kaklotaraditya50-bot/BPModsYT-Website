import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from '../router';
import { categories, games, queryMods, getAuthor, mods } from '../data';
import { formatCount } from '../lib';
import { Icon, Empty, Pagination, Button, PageHead } from '../components/ui';
import { Reveal } from '../fx';

const SORTS = [
  ['latest', 'Newest first'],
  ['downloads', 'Most downloaded'],
  ['rating', 'Highest rated'],
  ['name', 'Name A–Z'],
];

export default function Browse({ mode = 'mods', preset = '', username = '' }) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const q = params.get('q') || '';
  const category = preset || params.get('category') || '';
  const game = params.get('game') || '';
  const author = mode === 'author' ? username : '';
  const sort = params.get('sort') || 'latest';
  const page = Number(params.get('page') || 1);
  const featuredOnly = params.get('featured') === '1';

  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  useEffect(() => {
    if (text === q) return undefined;
    const t = setTimeout(() => setParams({ q: text, page: null }), 350);
    return () => clearTimeout(t);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  let result = queryMods({ q, category, game, author, sort, page });
  if (featuredOnly) {
    const f = result.items.filter((m) => m.is_featured);
    result = { ...result, items: f, total: f.length, pages: Math.max(1, Math.ceil(f.length / result.limit)) };
  }

  const authorInfo = mode === 'author' ? getAuthor(username) : null;
  const categoryName = category ? (categories.find((c) => c.slug === category) || {}).name || category : '';
  const gameName = game ? (games.find((g) => g.slug === game) || {}).name || game : '';

  const setFilter = (patch) => setParams({ ...patch, page: null });
  const reset = () => {
    setText('');
    setParams({ q: null, category: null, game: null, page: null, featured: null });
  };

  const activeFilters = [
    category && { key: 'category', label: categoryName },
    game && { key: 'game', label: gameName },
    featuredOnly && { key: 'featured', label: 'Featured' },
  ].filter(Boolean);

  const titles = {
    search: ['Search', 'Search the store'],
    author: [authorInfo ? authorInfo.username : 'Creator', authorInfo ? `Projects by ${authorInfo.username}` : 'Projects by creator'],
    category: [categoryName || 'Category', categoryName || 'All projects'],
  };
  const [badge, title] = titles[mode] || ['Store', 'All projects'];

  return (
    <div className="page container">
      <Reveal>
        <PageHead
          badge={badge}
          title={title}
          actions={
            <div className="stat-inline">
              <div>
                <b>{result.total}</b>
                <span>Results</span>
              </div>
            </div>
          }
        >
          {authorInfo ? (
            <p>
              {authorInfo.bio || `Projects published by ${authorInfo.username}.`} {authorInfo.role}
            </p>
          ) : q ? (
            <p>Showing results for “{q}”</p>
          ) : (
            <p>Filter by category, type and popularity — every file downloads in one click, straight from the official source.</p>
          )}
        </PageHead>
      </Reveal>

      <div className="filters glass" style={{ marginTop: 22 }}>
        <span className="input-icon">
          <Icon name="search" size={18} />
          <input
            className="input"
            placeholder="Search by name, tag, loader…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus={mode === 'search' && !q}
          />
        </span>
        {!preset && (
          <select
            className="select"
            value={category}
            onChange={(e) => setFilter({ category: e.target.value })}
            aria-label="Category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>
        )}
        <select className="select" value={game} onChange={(e) => setFilter({ game: e.target.value })} aria-label="Type">
          <option value="">All types</option>
          {games.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.icon} {g.name}
            </option>
          ))}
        </select>
        <select className="select" value={sort} onChange={(e) => setFilter({ sort: e.target.value })} aria-label="Sort">
          {SORTS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        {(q || activeFilters.length > 0) && (
          <Button size="sm" variant="ghost" icon="x" onClick={reset}>
            Clear
          </Button>
        )}
      </div>

      {activeFilters.length > 0 && (
        <div className="row row--wrap" style={{ gap: 9, marginBottom: 18 }}>
          {activeFilters.map((f) => (
            <button
              key={f.key}
              className="chip is-active"
              onClick={() => setFilter({ [f.key]: null })}
            >
              {f.label} <Icon name="x" size={13} />
            </button>
          ))}
          {mode !== 'author' && (
            <Link className="chip" to="/mods">
              See all projects
            </Link>
          )}
        </div>
      )}

      {result.items.length === 0 ? (
        <Empty
          icon="search"
          title="No projects found"
          text="Try a different keyword, or clear the filters to browse the whole store."
          action={
            <Button variant="primary" onClick={reset}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="result-line">
            <span>
              <b style={{ color: 'var(--ink)' }}>{result.total}</b> project{result.total === 1 ? '' : 's'} found
              {q && <> for “{q}”</>}
            </span>
            <span className="dim">
              Page {result.page} of {result.pages}
            </span>
          </div>
          <Reveal key={`${q}|${category}|${game}|${author}|${sort}|${page}`}>
            <div className="store-list">
              {result.items.map((m, i) => (
                <Link key={m.slug} to={`/mod/${m.slug}`} className="store-row">
                  <span className="store-row__no">
                    {String((result.page - 1) * result.limit + i + 1).padStart(2, '0')}
                  </span>
                  <img className="store-row__img" src={m.thumbnail} alt="" loading="lazy" />
                  <div className="store-row__main">
                    <h3>{m.name}</h3>
                    <p>{m.summary}</p>
                  </div>
                  <div className="store-row__meta">
                    <span className="store-row__cat">{m.category ? m.category.name : 'Project'}</span>
                    <span>{m.game ? m.game.name : 'Store'}</span>
                  </div>
                  <div className="store-row__stats">
                    <span>
                      <b>{Number(m.rating_avg || 0).toFixed(1)}</b> ★
                    </span>
                    <span>
                      <b>{formatCount(m.downloads)}</b> downloads
                    </span>
                  </div>
                  <Icon name="arrowRight" size={17} />
                </Link>
              ))}
            </div>
          </Reveal>
          <Pagination
            page={result.page}
            pages={result.pages}
            onChange={(p) => {
              setParams({ page: p });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}
    </div>
  );
}
