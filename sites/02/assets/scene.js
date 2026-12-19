/* The URL is sufficient to carry a reference even if storage is unavailable.
   Only an allow-listed project, mix and position are remembered across visits. */
(() => {
  'use strict';
  const projects = JSON.parse(document.getElementById('projects').textContent);
  const params = new URLSearchParams(location.search);
  const current = document.body.dataset.project;
  const base = 'radio-post/' + location.pathname.replace(/[^/]*$/, '') + '/';
  const key = base + 'reference';
  const find = slug => projects.find(p => p.slug === slug);
  const time = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function valid(ref) {
    const project = find(ref?.project);
    if (!project) return null;
    const at = Number(ref.at);
    return {project: project.slug, mix: ref.mix === 'before' ? 'before' : 'after',
      at: at > 0 && at < project.duration ? Math.floor(at * 10) / 10 : 0};
  }
  function saved() {
    try { return valid(JSON.parse(localStorage.getItem(key))); }
    catch { return null; }
  }
  function query(ref, includeProject = true) {
    if (!ref) return '';
    const p = new URLSearchParams();
    if (includeProject) p.set('project',ref.project);
    if (ref.mix === 'before') p.set('mix','before');
    if (ref.at > 0) p.set('at',ref.at);
    const search=p.toString();
    return search ? '?' + search : '';
  }
  let choice = saved();
  function updateLinks() {
    for (const link of document.querySelectorAll('[data-enquire]')) {
      link.setAttribute('href','enquire.html' + query(choice));
    }
    for (const link of document.querySelectorAll('[data-open-project]')) {
      const slug=link.dataset.openProject;
      const cue=choice?.project===slug ? query(choice,false) : '';
      link.setAttribute('href',slug+'.html'+cue);
    }
  }
  function remember(ref) {
    choice = valid(ref);
    updateLinks();
    try {
      if (choice) localStorage.setItem(key, JSON.stringify(choice));
      else localStorage.removeItem(key);
    } catch { /* Private browsing can disallow storage. Keep using relative URLs. */ }
    return choice;
  }
  const initial = current || params.has('project');
  if (initial) {
    remember({project: current || params.get('project'), mix: params.get('mix'), at: params.get('at')});
  } else {
    updateLinks();
  }
  window.RadioPost = {projects, find, time, query, remember, base, get choice() {return choice;}};
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    if (current) remember(choice);
    if (document.body.classList.contains('home')) {choice = saved(); updateLinks();}
  });
})();
