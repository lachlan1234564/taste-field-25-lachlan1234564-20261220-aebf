'use strict';
// The only state accepted from the address is a known public project ID.
// All user input stays in this document. No requests or browser storage.
(() => {
  const get = id => document.getElementById(id);
  const editor = get('editor');
  const review = get('review');
  const reference = get('bezug');
  const kind = get('art');
  const place = get('ort');
  const message = get('vorhaben');
  const person = get('name');
  const email = get('email');
  const formInfo = get('form-info');
  const copyInfo = get('copy-info');
  const manualCopy = document.querySelector('.manual-copy');
  const confirmation = document.querySelector('.confirm-clear');
  const previews = [...document.querySelectorAll('[data-preview]')];
  const required = [message,person,email];
  const initialReference = new URLSearchParams(location.search).get('bezug');
  let typeChosen = false;
  const examples = {
    'Umbau':['Graz','Wir möchten die kleine Bibliothek unserer Schule umbauen. Tagsüber soll die Klasse dort lesen können. Am Abend brauchen wir Platz für Lesungen mit Eltern.'],
    'Freiraum':['Graz','Wir teilen uns mit fünf Familien einen gepflasterten Hof. Wir wünschen uns einen schattigen Sitzplatz unter dem alten Baum und einen ebenen Weg zur Haustür.'],
    'Holzbau':['Frohnleiten','Wir möchten auf unserem Hanggrundstück ein kleines Holzhaus bauen. Vom Esstisch aus soll man direkt auf eine überdachte Terrasse gehen können.'],
    'Neubau':['Weiz','Wir planen ein Haus für zwei Generationen. Jede Wohnung soll einen eigenen Eingang haben, die große Küche möchten wir gemeinsam nutzen.'],
    'Sonstiges':['Graz','Unsere Nachbarschaft sucht Platz für eine offene Werkstatt. Wir würden Ihnen gerne zwei mögliche Räume zeigen und die nächsten Schritte besprechen.'],
  };
  function syncReference() {
    for (const card of previews) card.hidden = card.dataset.preview !== reference.value;
  }
  function initialize() {
    const match = [...reference.options].find(o=>o.value === initialReference);
    if (match?.dataset.kind) {
      reference.value = match.value;
      kind.value = match.dataset.kind;
    }
    syncReference();
    editor.hidden = false;
  }
  function validate(field) {
    let error = '';
    if (!field.value.trim()) {
      error = {
        vorhaben:'Bitte beschreiben Sie kurz Ihr Vorhaben.',
        name:'Bitte geben Sie einen Namen ein.',
        email:'Bitte geben Sie eine E-Mail-Adresse ein.',
      }[field.id];
    } else if (field === email && (field.validity.typeMismatch || !/@[^.]+\..+/.test(field.value))) {
      error = 'Bitte prüfen Sie die Adresse, zum Beispiel name@beispiel.at.';
    }
    get(field.id+'-fehler').hidden = !error;
    get(field.id+'-fehler').textContent = error;
    if (error) field.setAttribute('aria-invalid','true');
    else field.removeAttribute('aria-invalid');
    return !error;
  }
  function focusAt(element, anchor = element) {
    element.focus({preventScroll:true});
    anchor.scrollIntoView({block:'start',behavior:'instant'});
  }

  function fillExample() {
    if (kind.selectedIndex === 0) kind.value = reference.selectedOptions[0]?.dataset.kind || 'Umbau';
    const [city, note] = examples[kind.value];
    const fields = [[place,city],[message,note],[person,'Mara Beispiel'],[email,'mara@beispiel.invalid']];
    let count = 0;
    for (const [field,sample] of fields) {
      if (!field.value.trim()) {
        field.value = sample;
        count++;
      }
    }
    for (const field of required) if (field.hasAttribute('aria-invalid')) validate(field);
    formInfo.textContent = count ? 'Leere Textfelder wurden mit Beispieldaten ergänzt.' : 'Alle Textfelder sind bereits ausgefüllt. Ihre Angaben bleiben erhalten.';
  }

  function createDraft() {
    const invalid = required.filter(field=> !validate(field));
    formInfo.textContent = '';
    if (invalid.length) {
      invalid[0].focus();
      invalid[0].scrollIntoView({block:'center'});
      return;
    }
    const type = kind.selectedIndex > 0 ? ' · '+kind.value : '';
    const city = place.value.trim() ? ' in '+place.value.trim() : '';
    const subject = 'Projektanfrage' + type + city;
    const lines = ['Liebes Werkraum-Team,', message.value.trim()];
    if (reference.value) {
      lines.push('Als Beispiel aus Ihrem Portfolio interessiert mich das Projekt „'+reference.selectedOptions[0].textContent+'“.');
    }
    lines.push('Hätten Sie Zeit für ein erstes Gespräch?', 'Mit freundlichen Grüßen\n'+person.value.trim()+'\n'+email.value.trim());
    get('subject').textContent = subject;
    get('message').textContent = lines.join('\n\n');
    get('copy-text').value = subject+'\n\n'+lines.join('\n\n');
    review.hidden = false;
    editor.hidden = true;
    focusAt(get('review-title'), get('anfrage'));
  }
  let copyTicket = 0;
  async function copyDraft() {
    const id = ++copyTicket;
    try {
      await navigator.clipboard.writeText(get('copy-text').value);
      if (id !== copyTicket) return;
      manualCopy.hidden = true;
      copyInfo.textContent = 'Entwurf kopiert. Es wurde nichts verschickt.';
    } catch {
      if (id !== copyTicket) return;
      copyInfo.textContent = 'Automatisches Kopieren ist hier nicht möglich. Bitte kopieren Sie den markierten Text.';
      manualCopy.hidden = false;
      const text = get('copy-text');
      text.focus();
      text.select();
      text.setSelectionRange(0,text.value.length);
    }
  }
  function cancelClear() {
    confirmation.hidden = true;
    get('clear').focus();
  }
  function editDraft(clear) {
    copyTicket++;
    confirmation.hidden = true;
    manualCopy.hidden = true;
    copyInfo.textContent = '';
    get('subject').textContent = '';
    get('message').textContent = '';
    get('copy-text').value = '';
    review.hidden = true;
    editor.hidden = false;
    if (clear) {
      editor.reset();
      syncReference();
      formInfo.textContent = 'Der Entwurf und alle Eingaben wurden gelöscht.';
      focusAt(kind,get('anfrage'));
    } else {
      focusAt(message, editor);
    }
  }
  initialize();
  reference.addEventListener('change', () => {
    if (!typeChosen) kind.value = reference.selectedOptions[0]?.dataset.kind || kind.options[0].value;
    syncReference();
  });
  kind.addEventListener('change',()=>{typeChosen = true;});
  editor.addEventListener('reset',()=>{typeChosen = false;});
  window.addEventListener('pageshow',syncReference);
  editor.addEventListener('input',e => {
    formInfo.textContent = '';
    if (e.target.hasAttribute('aria-invalid')) validate(e.target);
  });
  editor.addEventListener('submit',e => {e.preventDefault(); createDraft();});
  editor.addEventListener('keydown',e => {
    if (e.key === 'Enter' && !e.isComposing && e.target.matches('input')) {
      e.preventDefault();
      createDraft();
    }
  });
  get('example').addEventListener('click',fillExample);
  get('create').addEventListener('click',createDraft);
  get('edit').addEventListener('click',()=>editDraft(false));
  get('copy').addEventListener('click',copyDraft);
  get('clear').addEventListener('click',()=>{
    confirmation.hidden = false;
    get('keep').focus();
  });
  get('discard').addEventListener('click',()=>editDraft(true));
  get('keep').addEventListener('click',cancelClear);
  review.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !confirmation.hidden) cancelClear();
  });
})();
