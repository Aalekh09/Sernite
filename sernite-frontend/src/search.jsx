import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from './auth.js';
import { caseStudyScenarios } from './company.jsx';
import { isIllustrativeSample } from './contentLabels.js';
import { services } from './data.js';
import { industryProfiles } from './industryData.js';
import { searchLocalContent } from './searchContent.js';

const localSearchIndex = [
  ...services.map((service) => ({
    type: 'Service',
    title: service.name,
    category: 'Capability',
    description: service.problem,
    href: `/services/${service.slug}`,
    searchableText: `${service.features.join(' ')} ${service.tech} ${service.steps.join(' ')}`,
  })),
  ...industryProfiles.map((industry) => ({
    type: 'Industry',
    title: industry.title,
    category: 'Industry focus',
    description: industry.intro,
    href: `/industries/${industry.slug}`,
    searchableText: `${industry.line} ${industry.cardDescription} ${industry.focusAreas.join(' ')} ${industry.considerations.join(' ')}`,
  })),
  ...caseStudyScenarios.map((scenario) => ({
    type: 'Case study',
    title: scenario.title,
    category: scenario.sector,
    description: scenario.challenge,
    href: `/case-studies/${scenario.slug}`,
    searchableText: `${scenario.role} ${scenario.approach.join(' ')} ${scenario.measures.join(' ')}`,
    illustrative: true,
  })),
];

function remoteSearchResults(articles, projects) {
  return [
    ...articles.map((article) => ({
      type: 'Article',
      title: article.title,
      category: article.category,
      description: article.excerpt,
      href: `/blog/${article._id}`,
      item: article,
    })),
    ...projects.map((project) => ({
      type: 'Project',
      title: project.title,
      category: project.category,
      description: project.description,
      href: `/projects?q=${encodeURIComponent(project.title)}`,
      item: project,
    })),
  ];
}

export function Search() {
  const [params, setParams] = useSearchParams();
  const query = (params.get('q') || '').trim().slice(0, 100);
  const [input, setInput] = useState(query);
  const [remote, setRemote] = useState({ loading: false, articles: [], projects: [] });

  useEffect(() => setInput(query), [query]);

  useEffect(() => {
    if (query.length < 2) {
      setRemote({ loading: false, articles: [], projects: [] });
      return undefined;
    }

    let active = true;
    const searchParams = new URLSearchParams({ q: query, limit: '12' });
    setRemote({ loading: true, articles: [], projects: [] });
    api(`search?${searchParams}`).then((data) => {
      if (active) setRemote({ loading: false, articles: data.articles, projects: data.projects });
    }).catch((error) => {
      if (active) setRemote({ loading: false, articles: [], projects: [], error: error.message });
    });

    return () => { active = false; };
  }, [query]);

  const localResults = useMemo(() => searchLocalContent(query, localSearchIndex), [query]);
  const results = [...localResults, ...remoteSearchResults(remote.articles, remote.projects)];

  function submit(event) {
    event.preventDefault();
    const next = input.trim().slice(0, 100);
    setParams(next ? { q: next } : {});
  }

  return (
    <>
      <section className="inner-hero site-search-hero">
        <p className="eyebrow"><span />Sernite / Search</p>
        <h1>Find a useful place to start.</h1>
        <p>Search services, industries, articles, projects, and case-study scenarios.</p>
        <form className="site-search-form" role="search" onSubmit={submit}>
          <label htmlFor="site-search-query">Search the Sernite website</label>
          <div>
            <input id="site-search-query" type="search" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Try cloud, retail inventory, or product design" minLength="2" maxLength="100" />
            <button className="button" type="submit">Search <span>→</span></button>
          </div>
        </form>
      </section>
      <section className="content-section site-search-content" aria-live="polite">
        {!query && <div className="site-search-start"><p className="section-kicker">Explore Sernite</p><h2>Search across our capabilities and ideas.</h2><div><Link to="/services">Browse services <span>→</span></Link><Link to="/industries">Explore industries <span>→</span></Link><Link to="/case-studies">View scenarios <span>→</span></Link></div></div>}
        {query.length === 1 && <p className="resource-empty" role="status">Enter at least two characters to search.</p>}
        {query.length > 1 && <div className="records-heading site-search-results-heading"><div><p className="section-kicker">Search results</p><h2>“{query}”</h2></div><p role="status">{remote.loading ? 'Searching articles and projects…' : `${results.length} ${results.length === 1 ? 'result' : 'results'}`}</p></div>}
        {remote.error && <p className="resource-empty" role="alert">Articles and projects could not be loaded: {remote.error}</p>}
        {results.length > 0 && <div className="site-search-results">{results.map((result) => (
          <article className="site-search-result" key={`${result.type}-${result.href}`}>
            <p className="article-meta">{result.category} · {result.type}</p>
            {result.illustrative && <span className="sample-content-label">Illustrative scenario</span>}
            {!result.illustrative && result.item && isIllustrativeSample(result.item) && <span className="sample-content-label">Illustrative sample content</span>}
            <h3><Link to={result.href}>{result.title}</Link></h3>
            <p>{result.description}</p>
            <Link className="text-link" to={result.href}>Explore {result.type.toLowerCase()} <span>→</span></Link>
          </article>
        ))}</div>}
        {query.length > 1 && !remote.loading && !results.length && !remote.error && <p className="resource-empty" role="status">No results found. Try a different service, industry, or topic.</p>}
        {query.length > 1 && !remote.loading && !results.length && remote.error && <p className="resource-empty" role="status">No matching services, industries, or scenarios were found.</p>}
      </section>
    </>
  );
}
