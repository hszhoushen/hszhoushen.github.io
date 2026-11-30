const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      }
    });
  },
  { threshold: 0.12 }
);

const applyReveal = () => {
  const targets = Array.from(document.querySelectorAll('[data-reveal]')).filter(
    (el) => !el.dataset.revealReady
  );
  targets.forEach((el, index) => {
    el.dataset.revealReady = 'true';
    el.style.transitionDelay = `${Math.min(index, 6) * 60}ms`;
    revealObserver.observe(el);
  });
};

const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');

const highlightAuthor = (authors) =>
  authors.replace(/Liguang Zhou/g, '<strong>Liguang Zhou</strong>');

const createLink = (label, url) => {
  const link = document.createElement(url ? 'a' : 'span');
  link.textContent = label;
  if (url) {
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
  } else {
    link.setAttribute('aria-disabled', 'true');
  }
  return link;
};

const publicationLinkLabels = () => {
  const isZh = document.documentElement.lang.toLowerCase().startsWith('zh');
  return isZh
    ? { paper: '论文', video: '视频', project: '项目主页', cover: '封面', code: '代码', dataset: '数据集', figure: '查看论文配图', close: '关闭' }
    : { paper: 'Paper', video: 'Video', project: 'Project Page', cover: 'Cover', code: 'Code', dataset: 'Dataset', figure: 'View figure', close: 'Close' };
};

let publicationFigureDialog;
let publicationFigureTrigger;
let publicationFigureBodyOverflow;

const openPublicationFigure = (paper, trigger) => {
  const labels = publicationLinkLabels();
  if (!publicationFigureDialog) {
    const dialog = document.createElement('dialog');
    dialog.className = 'pub-dialog';
    dialog.setAttribute('aria-labelledby', 'pub-figure-title');
    dialog.innerHTML = `<div class="pub-dialog-header">
      <h2 id="pub-figure-title"></h2>
      <button class="pub-dialog-close" type="button"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg></button>
    </div><div class="pub-dialog-content"><img decoding="async" /></div>`;
    const close = dialog.querySelector('button');
    close.setAttribute('aria-label', labels.close);
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.style.overflow = publicationFigureBodyOverflow;
      publicationFigureTrigger?.focus({ preventScroll: true });
    });
    document.body.appendChild(dialog);
    publicationFigureDialog = dialog;
  }
  const image = publicationFigureDialog.querySelector('img');
  image.src = paper.figure || 'assets/papers/placeholder.svg';
  image.alt = `${labels.figure}: ${paper.title || ''}`;
  publicationFigureDialog.querySelector('h2').textContent = paper.title || '';
  publicationFigureTrigger = trigger;
  publicationFigureBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  publicationFigureDialog.showModal();
};

const initProjectMedia = () => {
  document.querySelectorAll('[data-project-figure]').forEach((preview) => {
    preview.addEventListener('click', () => openPublicationFigure({
      title: preview.dataset.projectTitle,
      figure: preview.dataset.projectFigure
    }, preview));
  });
};

const renderPapers = (listId, items) => {
  const list = document.getElementById(listId);
  if (!list || !Array.isArray(items)) {
    return 0;
  }
  list.innerHTML = '';
  items.forEach((paper) => {
    const li = document.createElement('li');
    const entry = document.createElement('div');
    entry.className = 'pub-entry';
    const labels = publicationLinkLabels();

    if (paper.figure) {
      const figure = document.createElement('figure');
      figure.className = 'pub-figure';
      const preview = document.createElement('button');
      preview.type = 'button';
      preview.className = 'pub-preview';
      preview.setAttribute('aria-label', `${labels.figure}: ${paper.title || ''}`);
      preview.setAttribute('aria-haspopup', 'dialog');
      preview.addEventListener('click', () => openPublicationFigure(paper, preview));
      const img = document.createElement('img');
      img.src = paper.figure;
      img.alt = `${labels.figure}: ${paper.title || ''}`;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 320;
      img.height = 240;
      const zoom = document.createElement('span');
      zoom.className = 'pub-preview-icon';
      zoom.setAttribute('aria-hidden', 'true');
      zoom.innerHTML = '<svg viewBox="0 0 20 20"><path d="M8 3H3v5m9-5h5v5M3 12v5h5m4 0h5v-5" /></svg>';
      preview.append(img, zoom);
      figure.appendChild(preview);
      entry.appendChild(figure);
    } else {
      entry.classList.add('pub-entry-text-only');
    }

    const meta = document.createElement('div');
    meta.className = 'pub-meta';
    const title = document.createElement('h4');
    title.className = 'pub-title';
    title.textContent = paper.title || '';
    const authors = document.createElement('p');
    authors.className = 'pub-authors';
    authors.innerHTML = highlightAuthor(escapeHtml((paper.authors || '').trim()));
    const details = document.createElement('p');
    details.className = 'pub-details';
    if (paper.year) {
      const year = document.createElement('span');
      year.className = 'pub-year-label';
      year.textContent = paper.year;
      details.appendChild(year);
    }
    const venue = document.createElement('span');
    venue.className = 'pub-venue';
    const venueText = (isZh && paper.venueZh) || paper.venue || '';
    const impact = venueText.match(/\s*\(IF:\s*([\d.]+)\)/i);
    venue.textContent = venueText.replace(/\s*\(IF:\s*[\d.]+\)/i, '');
    details.appendChild(venue);
    if (impact) {
      const badge = document.createElement('span');
      badge.className = 'pub-impact';
      badge.textContent = `IF ${impact[1]}`;
      details.appendChild(badge);
    }
    if (paper.authorRole) {
      const role = document.createElement('span');
      role.className = 'pub-author-role';
      const roleLabels = {
        first: isZh ? '第一作者' : 'First author',
        'co-first': isZh ? '共同第一作者' : 'Co-first author',
        'co-corresponding': isZh ? '共同通讯作者' : 'Co-corresponding author'
      };
      role.textContent = roleLabels[paper.authorRole] || paper.authorRole;
      details.appendChild(role);
    }

    const links = document.createElement('div');
    links.className = 'pub-links';
    const linkData = paper.links || {};
    links.appendChild(createLink(labels.paper, linkData.paper));
    if (linkData.video) {
      links.appendChild(createLink(labels.video, linkData.video));
    }
    if (Object.prototype.hasOwnProperty.call(linkData, 'project')) {
      links.appendChild(createLink(labels.project, (isZh && linkData.projectZh) || linkData.project));
    }
    if (Object.prototype.hasOwnProperty.call(linkData, 'cover')) {
      links.appendChild(createLink(labels.cover, linkData.cover));
    }
    links.appendChild(createLink(labels.code, linkData.code));
    links.appendChild(createLink(labels.dataset, linkData.dataset));

    meta.append(title, authors, details, links);

    entry.appendChild(meta);
    li.appendChild(entry);
    list.appendChild(li);
  });
  return items.length;
};

const publicationState = {
  type: 'featured',
  year: 'all'
};

const getAllYears = () => {
  if (!window.PAPERS_DATA) return [];
  const years = [
    ...(window.PAPERS_DATA.preprints || []).map((p) => p.year),
    ...(window.PAPERS_DATA.journals || []).map((p) => p.year),
    ...(window.PAPERS_DATA.conferences || []).map((p) => p.year)
  ]
    .filter(Boolean)
    .map((v) => String(v));
  return Array.from(new Set(years)).sort((a, b) => Number(b) - Number(a));
};

const applyPublicationFilters = () => {
  if (!window.PAPERS_DATA) return;
  const year = publicationState.year;
  const selectedOnly = publicationState.type === 'featured';
  const matches = (paper) =>
    (year === 'all' || String(paper.year) === String(year)) &&
    (!selectedOnly || paper.featured === true);
  const preprints = (window.PAPERS_DATA.preprints || []).filter(matches);
  const journals = (window.PAPERS_DATA.journals || []).filter(matches);
  const conferences = (window.PAPERS_DATA.conferences || []).filter(matches);

  const preprintCount = renderPapers('pub-preprints', preprints);
  const journalCount = renderPapers('pub-journals', journals);
  const confCount = renderPapers('pub-conferences', conferences);
  const preprintSection = document.getElementById('pub-section-preprints');
  const journalSection = document.getElementById('pub-section-journals');
  const confSection = document.getElementById('pub-section-conferences');
  if (preprintSection) {
    const show = ['all', 'featured'].includes(publicationState.type) && preprintCount > 0;
    preprintSection.style.display = show ? '' : 'none';
  }
  if (journalSection) {
    const show = publicationState.type !== 'conferences' && journalCount > 0;
    journalSection.style.display = show ? '' : 'none';
  }
  if (confSection) {
    const show = publicationState.type !== 'journals' && confCount > 0;
    confSection.style.display = show ? '' : 'none';
  }
  const visibleCount = publicationState.type === 'journals' ? journalCount
    : publicationState.type === 'conferences' ? confCount
    : preprintCount + journalCount + confCount;
  const empty = document.getElementById('pub-empty');
  if (empty) empty.hidden = visibleCount > 0;
  const status = document.getElementById('pub-filter-status');
  if (status) status.textContent = selectedOnly
    ? (isZh ? '优先展示代表成果；选择“全部”查看完整列表。' : 'A selection of research highlights. Choose All for the complete list.')
    : (isZh ? '按论文类型与年份浏览；选择“代表作”返回精选列表。' : 'Browse by publication type and year, or return to Selected highlights.');
};

const initPublicationFilters = () => {
  const typeRoot = document.getElementById('pub-type-filters');
  const yearSelect = document.getElementById('pub-year-filter');
  if (!typeRoot || !yearSelect || !window.PAPERS_DATA) return;

  const years = getAllYears();
  years.forEach((y) => {
    const option = document.createElement('option');
    option.value = y;
    option.textContent = y;
    yearSelect.appendChild(option);
  });

  typeRoot.querySelectorAll('button[data-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      publicationState.type = btn.dataset.type || 'all';
      typeRoot.querySelectorAll('button[data-type]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      applyPublicationFilters();
      applyReveal();
    });
  });

  yearSelect.addEventListener('change', () => {
    publicationState.year = yearSelect.value || 'all';
    applyPublicationFilters();
    applyReveal();
  });
};

const initPublications = () => {
  if (!window.PAPERS_DATA) {
    return;
  }
  renderPapers('manuscript-preprints', window.PAPERS_DATA.preprints || []);
  initPublicationFilters();
  applyPublicationFilters();
  applyReveal();
};

const initEvidence = () => {
  const el = document.getElementById('evidence-papers');
  if (!el || !window.PAPERS_DATA) return;
  const preprints = Array.isArray(window.PAPERS_DATA.preprints) ? window.PAPERS_DATA.preprints.length : 0;
  const journals = Array.isArray(window.PAPERS_DATA.journals) ? window.PAPERS_DATA.journals.length : 0;
  const confs = Array.isArray(window.PAPERS_DATA.conferences)
    ? window.PAPERS_DATA.conferences.length
    : 0;
  el.textContent = formatNumber(preprints + journals + confs);
};

const initNewsFolding = () => {
  const newsSection = document.getElementById('news');
  if (!newsSection) return;
  const timeline = newsSection.querySelector('.timeline');
  if (!timeline) return;

  const items = Array.from(timeline.querySelectorAll(':scope > li'));
  const visibleCount = 2;
  if (items.length <= visibleCount) return;

  const collapsedItems = items.slice(visibleCount);
  collapsedItems.forEach((item) => item.classList.add('news-collapsed'));

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'news-toggle';
  const moreText = isZh ? '查看更早动态' : 'Show earlier updates';
  const lessText = isZh ? '收起更早动态' : 'Hide earlier updates';
  toggle.textContent = moreText;

  let expanded = false;
  toggle.addEventListener('click', () => {
    expanded = !expanded;
    collapsedItems.forEach((item) => item.classList.toggle('news-collapsed', !expanded));
    toggle.textContent = expanded ? lessText : moreText;
  });

  timeline.insertAdjacentElement('afterend', toggle);
};

const initNavigation = () => {
  const topbar = document.querySelector('.topbar');
  const nav = document.getElementById('site-nav');
  const toggle = document.querySelector('.nav-toggle');
  if (!topbar || !nav || !toggle) return;

  const mobileQuery = window.matchMedia('(max-width: 720px)');
  const more = nav.querySelector('.topnav-more');

  const setMenuOpen = (open) => {
    const shouldOpen = Boolean(open && mobileQuery.matches);
    topbar.classList.toggle('nav-open', shouldOpen);
    toggle.setAttribute('aria-expanded', String(shouldOpen));
    if (!shouldOpen && more) more.open = false;
  };

  toggle.hidden = false;
  topbar.classList.add('nav-enhanced');
  toggle.addEventListener('click', () => {
    setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false);
  });

  document.addEventListener('click', (event) => {
    if (!topbar.contains(event.target)) {
      setMenuOpen(false);
      if (more) more.open = false;
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const wasOpen = topbar.classList.contains('nav-open') || Boolean(more && more.open);
      setMenuOpen(false);
      if (more) more.open = false;
      if (wasOpen && mobileQuery.matches) toggle.focus();
    }
  });

  mobileQuery.addEventListener('change', () => setMenuOpen(false));

  const updateTopbar = () => topbar.classList.toggle('is-scrolled', window.scrollY > 18);
  updateTopbar();
  window.addEventListener('scroll', updateTopbar, { passive: true });

  const sectionLinks = Array.from(nav.querySelectorAll(':scope > a[href^="#"]'));
  const sectionMap = new Map(
    sectionLinks
      .map((link) => [document.querySelector(link.getAttribute('href')), link])
      .filter(([section]) => section)
  );

  if (sectionMap.size) {
    const activeObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        sectionLinks.forEach((link) => link.removeAttribute('aria-current'));
        const activeLink = sectionMap.get(visible.target);
        if (activeLink) activeLink.setAttribute('aria-current', 'location');
      },
      { rootMargin: '-18% 0px -62% 0px', threshold: [0, 0.2, 0.5] }
    );
    sectionMap.forEach((_, section) => activeObserver.observe(section));
  }
};

const formatNumber = (value) => new Intl.NumberFormat('en-US').format(value || 0);
const isZh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');

const localizeVisitorName = (name = '') => {
  if (!isZh) return name;
  const map = {
    Asia: '亚洲',
    'North America': '北美洲',
    Europe: '欧洲',
    Oceania: '大洋洲',
    'South America': '南美洲',
    Africa: '非洲',
    Antarctica: '南极洲',
    China: '中国',
    'United States': '美国',
    Singapore: '新加坡',
    'Hong Kong SAR': '中国香港',
    'United Kingdom': '英国',
    'California (US)': '加利福尼亚州（美国）',
    'Massachusetts (US)': '马萨诸塞州（美国）',
    'New York (US)': '纽约州（美国）',
    'Texas (US)': '得克萨斯州（美国）'
  };
  return map[name] || name;
};

const setText = (id, value) => {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
};

const renderSimpleList = (id, items = []) => {
  const list = document.getElementById(id);
  if (!list) return;
  list.innerHTML = '';
  items.forEach((item) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${escapeHtml(localizeVisitorName(item.name || ''))}</span><strong>${formatNumber(item.visitors)}</strong>`;
    list.appendChild(li);
  });
};

const projectPoint = (lat, lng, width, height) => {
  const x = ((lng + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return [x, y];
};

const drawVisitorMap = (container, points = []) => {
  container.innerHTML = '';
  if (window.L) {
    try {
      const map = window.L.map(container, { scrollWheelZoom: false }).setView([20, 10], 2);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 8,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      points.forEach((point) => {
        const r = Math.max(5, Math.min(18, Math.sqrt(point.visitors || 0) / 2.4));
        window.L.circleMarker([point.lat, point.lng], {
          radius: r,
          color: '#c46a2d',
          fillColor: '#2a6f7b',
          fillOpacity: 0.7,
          weight: 1.2
        })
          .bindPopup(
            `<strong>${escapeHtml(localizeVisitorName(point.name || ''))}</strong><br/>${
              isZh ? '访问量' : 'Visitors'
            }: ${formatNumber(point.visitors)}`
          )
          .addTo(map);
      });

      setTimeout(() => map.invalidateSize(), 80);
      return;
    } catch (error) {
      console.warn('Leaflet map failed, fallback to ECharts/canvas.', error);
    }
  }

  if (window.echarts && typeof window.echarts.getMap === 'function' && window.echarts.getMap('world')) {
    try {
      const chart = window.echarts.init(container);
      const maxVisitors = Math.max(...points.map((p) => p.visitors || 0), 1);
      const seriesData = points.map((p) => ({
        name: p.name,
        value: [p.lng, p.lat, p.visitors]
      }));
      chart.setOption({
        tooltip: {
          trigger: 'item',
          formatter: (params) => {
            const v = Array.isArray(params.value) ? params.value[2] : 0;
            const label = isZh ? '访问量' : 'Visitors';
            return `<strong>${escapeHtml(localizeVisitorName(params.name || ''))}</strong><br/>${label}: ${formatNumber(v)}`;
          }
        },
        visualMap: {
          min: 0,
          max: maxVisitors,
          calculable: false,
          orient: 'horizontal',
          left: 'center',
          bottom: 8,
          text: ['High', 'Low'],
          inRange: { color: ['#7bb7c4', '#2a6f7b'] }
        },
        geo: {
          map: 'world',
          roam: true,
          zoom: 1.08,
          itemStyle: {
            areaColor: '#f3ece2',
            borderColor: '#cdbca6'
          },
          emphasis: {
            itemStyle: {
              areaColor: '#e8d4be'
            }
          }
        },
        series: [
          {
            name: 'Visitors',
            type: 'scatter',
            coordinateSystem: 'geo',
            symbolSize: (val) => Math.max(8, Math.min(26, Math.sqrt(val[2]) / 2.2)),
            itemStyle: {
              color: '#c46a2d',
              opacity: 0.82
            },
            data: seriesData
          }
        ]
      });

      window.addEventListener('resize', () => chart.resize(), { passive: true });
      return;
    } catch (error) {
      console.warn('ECharts map failed, fallback to canvas map.', error);
    }
  }

  const canvas = document.createElement('canvas');
  const width = Math.max(760, container.clientWidth || 760);
  const height = 340;
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#dceef2');
  gradient.addColorStop(1, '#f8f3ea');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(42, 111, 123, 0.18)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i += 1) {
    const y = (height / 6) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let i = 1; i < 12; i += 1) {
    const x = (width / 12) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  points.forEach((point) => {
    const [x, y] = projectPoint(point.lat, point.lng, width, height);
    const r = Math.max(5, Math.min(20, Math.sqrt(point.visitors) / 2.5));
    ctx.fillStyle = 'rgba(196, 106, 45, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, r + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(42, 111, 123, 0.82)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
};

const initVisitors = async () => {
  const mapContainer = document.getElementById('visitors-map');
  if (!mapContainer) return;

  try {
    const response = await fetch('data/visitors.json', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();

    setText('visitor-total', formatNumber(data.totalVisitors));
    setText('visitor-countries', formatNumber(data.countryCount));
    setText('visitor-states', formatNumber(data.usStateCount));

    const allContinents = [
      'Asia',
      'Europe',
      'North America',
      'South America',
      'Africa',
      'Oceania',
      'Antarctica'
    ];
    const regionMap = new Map((data.regions || []).map((r) => [r.name, Number(r.visitors) || 0]));
    const fullRegions = allContinents.map((name) => ({
      name,
      visitors: regionMap.get(name) || 0
    }));

    renderSimpleList('visitor-regions', fullRegions);
    renderSimpleList('visitor-locations', data.topLocations);

    drawVisitorMap(mapContainer, data.points || []);
  } catch (error) {
    console.error('Failed to initialize visitor summary', error);
  }
};

applyReveal();
initNavigation();
initPublications();
initProjectMedia();
initEvidence();
initNewsFolding();
initVisitors();
