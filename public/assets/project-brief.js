(() => {
  const form = document.querySelector('[data-project-brief]');
  if (!form) return;

  const output = document.querySelector('[data-brief-output]');
  const copyButton = document.querySelector('[data-copy-brief]');

  const labelFor = (select) => select.options[select.selectedIndex]?.text || '';

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const lines = [
      'Résumé de mon projet d’assainissement',
      `Commune / code postal : ${data.get('location') || 'à préciser'}`,
      `Type de projet : ${labelFor(form.elements.projectType)}`,
      `Logement : ${data.get('rooms') || 'à préciser'} pièce(s) principale(s)`,
      `Occupation : ${labelFor(form.elements.occupancy)}`,
      `Installation existante : ${labelFor(form.elements.existing)}`,
      `Accès engins : ${labelFor(form.elements.access)}`,
      `Étude de sol / filière : ${labelFor(form.elements.study)}`,
      `Échéance souhaitée : ${labelFor(form.elements.timeline)}`,
      `Précisions : ${data.get('details') || 'aucune précision ajoutée'}`
    ];
    output.textContent = lines.join('\n');
    output.closest('.result-panel').classList.add('is-visible');
    output.closest('.result-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  copyButton?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.textContent);
      const previous = copyButton.textContent;
      copyButton.textContent = 'Résumé copié';
      setTimeout(() => { copyButton.textContent = previous; }, 1800);
    } catch {
      window.getSelection()?.selectAllChildren(output);
    }
  });
})();
