(() => {
  const form = document.querySelector('[data-cost-calculator]');
  if (!form) return;

  const result = document.querySelector('[data-calculator-result]');
  const amount = document.querySelector('[data-result-amount]');
  const breakdown = document.querySelector('[data-result-breakdown]');
  const summary = document.querySelector('[data-result-summary]');

  const ranges = {
    microstation: { label: 'Micro-station', low: 7000, high: 12000 },
    compact: { label: 'Filtre compact', low: 8000, high: 12500 },
    fosse: { label: 'Fosse toutes eaux avec traitement', low: 5500, high: 9500 },
    unknown: { label: 'Solution à déterminer', low: 6000, high: 13000 }
  };

  const adjustments = {
    access: {
      easy: { label: 'Accès chantier simple', low: 0, high: 0 },
      medium: { label: 'Accès ou terrassement intermédiaire', low: 500, high: 1800 },
      hard: { label: 'Accès difficile / terrassement complexe', low: 1800, high: 4500 }
    },
    ground: {
      standard: { label: 'Terrain sans contrainte connue', low: 0, high: 0 },
      rocky: { label: 'Sol rocheux ou terrassement lourd', low: 1400, high: 4000 },
      wet: { label: 'Nappe, pente ou évacuation complexe', low: 1000, high: 3500 },
      unknown: { label: 'Sol non étudié : marge de prudence', low: 400, high: 1400 }
    },
    existing: {
      no: { label: 'Création neuve', low: 0, high: 0 },
      yes: { label: 'Dépose / neutralisation d’un ancien dispositif', low: 700, high: 2500 }
    }
  };

  const formatEuro = (value) => new Intl.NumberFormat('fr-FR', {
    style: 'currency', currency: 'EUR', maximumFractionDigits: 0
  }).format(Math.round(value / 100) * 100);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const solution = ranges[data.get('solution')] || ranges.unknown;
    const access = adjustments.access[data.get('access')] || adjustments.access.medium;
    const ground = adjustments.ground[data.get('ground')] || adjustments.ground.unknown;
    const existing = adjustments.existing[data.get('existing')] || adjustments.existing.no;
    const rooms = Math.max(1, Math.min(15, Number(data.get('rooms') || 5)));
    const roomExtra = Math.max(0, rooms - 5);

    const studyLow = 400;
    const studyHigh = 1000;
    const spancLow = 100;
    const spancHigh = 450;
    const capacityLow = roomExtra * 250;
    const capacityHigh = roomExtra * 650;

    const low = solution.low + access.low + ground.low + existing.low + studyLow + spancLow + capacityLow;
    const high = solution.high + access.high + ground.high + existing.high + studyHigh + spancHigh + capacityHigh;

    amount.textContent = `${formatEuro(low)} à ${formatEuro(high)}`;
    summary.textContent = `Ordre de grandeur pédagogique pour ${solution.label.toLowerCase()}, ${rooms} pièce${rooms > 1 ? 's' : ''} principale${rooms > 1 ? 's' : ''}.`;

    const items = [
      [solution.label, `${formatEuro(solution.low)} – ${formatEuro(solution.high)}`],
      ['Étude et démarches', `${formatEuro(studyLow + spancLow)} – ${formatEuro(studyHigh + spancHigh)}`]
    ];
    if (access.high) items.push([access.label, `+ ${formatEuro(access.low)} – ${formatEuro(access.high)}`]);
    if (ground.high) items.push([ground.label, `+ ${formatEuro(ground.low)} – ${formatEuro(ground.high)}`]);
    if (existing.high) items.push([existing.label, `+ ${formatEuro(existing.low)} – ${formatEuro(existing.high)}`]);
    if (roomExtra) items.push([`Dimensionnement supérieur à 5 pièces`, `+ ${formatEuro(capacityLow)} – ${formatEuro(capacityHigh)}`]);

    breakdown.innerHTML = items.map(([label, value]) => `<li><span>${label}</span><strong>${value}</strong></li>`).join('');
    result.classList.add('is-visible');
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
})();
