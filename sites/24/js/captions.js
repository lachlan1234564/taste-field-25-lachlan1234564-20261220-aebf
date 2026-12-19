/* Milliseconds are the only time unit in the project model. */
(() => {
  'use strict';
  const LIMIT = 5000;
  const MAX_CUES = 200;
  const MAX_DURATION = 3600000;
  const pad = v => String(v).padStart(2, '0');
  const clone = value => JSON.parse(JSON.stringify(value));
  const countText = n => n === 1 ? '1 caption' : n + ' captions';
  function clock(ms, precise = false, hours = false) {
    ms = Math.max(0, Math.round(ms || 0));
    const hour = Math.floor(ms / 3600000), minutes = Math.floor(ms / 60000);
    return (hours ? pad(hour) + ':' : '') + pad(hours ? minutes % 60 : minutes) + ':' +
      pad(Math.floor(ms / 1000) % 60) + (precise ? '.' + String(ms % 1000).padStart(3, '0') : '');
  }
  function parseTime(value) {
    const parts = String(value).trim().replace(',', '.').split(':');
    if (!parts.length || parts.length > 3) return null;
    const last = parts.pop();
    if (!/^\d{1,6}(?:\.\d{1,3})?$/.test(last) || parts.some(t => !/^\d{1,3}$/.test(t))) return null;
    const s = Number(last), m = Number(parts.at(-1) || 0), h = Number(parts.at(-2) || 0);
    if ((parts.length && s >= 60) || (parts.length > 1 && m >= 60)) return null;
    return Math.round((h * 3600 + m * 60 + s) * 1000);
  }
  function normalize(text) {
    return String(text).replace(/\r\n?/g, '\n').replace(/[\0\u0001-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
      .split('\n').map(s => s.trim()).filter(Boolean).join('\n');
  }
  // Respect deliberate line and sentence breaks before splitting long phrases.
  function segments(raw) {
    const out = [];
    const sentence = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('en', {granularity:'sentence'}) : null;
    const lines = normalize(raw).split('\n');
    for (const line of lines) {
      const sentences = sentence ? Array.from(sentence.segment(line), s => s.segment) : line.split(/(?<=[.?!])\s+/);
      for (const s of sentences) {
        let phrase = s.trim().replace(/\s+/g, ' ');
        while (phrase.length > 68) {
          const slice = phrase.slice(0, 68);
          let cut = Math.max(slice.lastIndexOf(', '), slice.lastIndexOf('; '), slice.lastIndexOf(': ')) + 1;
          if (cut < 32) cut = slice.lastIndexOf(' ');
          if (cut < 12) cut = Array.from(phrase).slice(0, 54).join('').length;
          out.push(phrase.slice(0, cut).trim());
          phrase = phrase.slice(cut).trimStart();
        }
        if (phrase) out.push(phrase);
      }
    }
    return out;
  }
  const units = s => Math.max(14, Array.from(s).length + (/[.!?]$/.test(s) ? 5 : 1));
  function estimate(lines) {
    return Math.ceil(lines.reduce((t, line) => t + Math.max(1.5, units(line) / 13), 0)) * 1000;
  }
  function distribute(lines, duration) {
    if (!lines.length) return [];
    const total = lines.reduce((sum, line) => sum + units(line), 0);
    const base = Math.min(200, Math.floor(duration / lines.length));
    const flexible = duration - lines.length * base;
    let weight = 0, previous = 0;
    return lines.map((text,index) => {
      weight += units(text);
      const start = previous;
      const end = Math.round(flexible * weight / total) + base * (index + 1);
      previous = end;
      return { start, end, text };
    });
  }
  function cueAt(project, position) {
    return project.cues.findIndex(cue => position >= cue.start && position < cue.end);
  }
  function check(project) {
    const problems = [];
    if (!project.cues.length) return [{ index: 0, field: 'text', message: 'Add at least one caption.' }];
    project.cues.forEach((cue, index, cues) => {
      const fail = (field, message) => problems.push({index, field, message});
      const {start, end} = cue;
      if (cue.startDraft != null || !Number.isInteger(start) || start < 0) fail('start', 'Enter a start time like 00:02.500.');
      if (cue.endDraft != null || !Number.isInteger(end)) fail('end', 'Enter an end time like 00:05.000.');
      if (start >= end) fail('end', 'The end must be later than the start.');
      if (start >= project.duration) fail('start', 'Start before ' + clock(project.duration,true) + '.');
      if (end > project.duration) fail('end', 'End by ' + clock(project.duration,true) + '.');
      if (index && start < cues[index-1].end) {
        fail('start', 'Start at or after ' + clock(cues[index-1].end,true) + ', or shorten the previous caption.');
      }
      if (!normalize(cue.text)) fail('text', 'Enter caption text or remove this caption.');
    });
    return problems;
  }
  // A literal transcript cannot introduce a WebVTT tag, entity or timing arrow.
  function escapeCue(s) {
    return normalize(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  }
  function webvtt(project, numbered = false) {
    if (check(project).length) throw new Error('Review the highlighted captions first.');
    const body = project.cues.map((c, i) => (numbered ? (i + 1) + '\n' : '') +
      clock(c.start, true, true) + ' --> ' + clock(c.end, true, true) + '\n' + escapeCue(c.text));
    return 'WEBVTT\n\n' + body.join('\n\n') + '\n\n';
  }
  function fileStem(s) {
    const name = String(s).trim().replace(/(?:\.vtt)+$/i,'').trim()
      .replace(/[\x00-\x1f<>:"/\\|?*\u202a-\u202e\u2066-\u2069]/g, '-').replace(/[. ]+$/,'').replace(/^\.+/, '');
    if (/^(con|prn|nul|aux|com[1-9]|lpt[1-9])(\.|$)/i.test(name)) return '_' + name;
    return Array.from(name).slice(0,70).join('');
  }
  function slug(title) {
    return fileStem(title).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'captions';
  }
  const helpers = { clock, parseTime, normalize, segments, estimate, distribute, cueAt, check, webvtt, fileStem,
    clone, countText, slug, LIMIT, MAX_DURATION, MAX_CUES };
  if (typeof module === 'object' && module.exports) module.exports = helpers;
  else Object.assign(window.Passage, helpers);
})();
