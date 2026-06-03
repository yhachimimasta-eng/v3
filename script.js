// Year
document.getElementById('year').textContent = new Date().getFullYear();

// Navbar scroll effect
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// Mobile menu
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');

navToggle.addEventListener('click', () => mobileMenu.classList.add('open'));
mobileClose.addEventListener('click', () => mobileMenu.classList.remove('open'));

function closeMobile() {
  mobileMenu.classList.remove('open');
}

// Back to top
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 400);
});
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Reveal on scroll (Intersection Observer)
const revealElements = document.querySelectorAll('.reveal, .stagger-children');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      if (entry.target.classList.contains('stagger-children')) {
        entry.target.classList.add('active');
        // Stagger children animation
        const children = entry.target.querySelectorAll('.glass-card');
        children.forEach((child, i) => {
          child.style.transitionDelay = `${i * 0.04}s`;
        });
        setTimeout(() => {
          children.forEach(child => {
            child.style.opacity = '1';
            child.style.transform = 'translateY(0)';
          });
        }, 50);
      } else {
        entry.target.classList.add('active');
      }
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

// Stats count-up animation
const statsNumbers = document.querySelectorAll('.hero-stat-number');
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-target'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const duration = 1500; // 1.5 seconds animation

      // Set starting state
      el.textContent = '0' + suffix;

      let startTimestamp = null;
      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // Cubic ease-out
        const currentCount = Math.floor(easeProgress * target);
        el.textContent = currentCount + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = target + suffix;
        }
      };

      // Delay the count-up start to match the fadeInUp animation (0.6s)
      setTimeout(() => {
        window.requestAnimationFrame(step);
      }, 600);

      statsObserver.unobserve(el);
    }
  });
}, {
  threshold: 0.1
});

statsNumbers.forEach(stat => statsObserver.observe(stat));

// Contact form (simple demo handler)
document.getElementById('contactForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const btn = this.querySelector('.btn-submit');
  const originalHTML = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-check"></i> Message envoyé !';
  btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
  setTimeout(() => {
    btn.innerHTML = originalHTML;
    btn.style.background = '';
    this.reset();
  }, 3000);
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ============================================
// MODAL & LIVE SIMULATION FOR "LA PAIE"
// ============================================
const paieCard = document.querySelector('a[href*="ecriture-comptable-de-la-paie"]');
const modalOverlay = document.getElementById('paieModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const brutInput = document.getElementById('brutInput');

function openModal() {
  modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden'; // Disable background scrolling
  updatePaieCalculations(); // Initialize values
}

function closeModal() {
  modalOverlay.classList.remove('active');
  document.body.style.overflow = ''; // Re-enable background scrolling
}

if (paieCard) {
  paieCard.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  });
}

if (closeModalBtn) {
  closeModalBtn.addEventListener('click', closeModal);
}

// Close on clicking overlay outside the container
if (modalOverlay) {
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });
}

// Close modal on Escape key
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
    closeModal();
  }
});

// Modal Tabs switching
const tabButtons = document.querySelectorAll('.modal-tab-btn');
const tabPanes = document.querySelectorAll('.modal-tab-pane');

tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.getAttribute('data-tab');
    
    tabButtons.forEach(b => b.classList.remove('active'));
    tabPanes.forEach(p => p.classList.remove('active'));
    
    btn.classList.add('active');
    document.getElementById(targetTab).classList.add('active');
  });
});

// Live Calculator
if (brutInput) {
  brutInput.addEventListener('input', updatePaieCalculations);
}

function formatCurrency(val) {
  return val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DH';
}

function formatTableNum(val) {
  return val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function updatePaieCalculations() {
  const sb = parseFloat(document.getElementById('brutInput').value) || 0;
  
  // 1. Social charges salariales
  const cnssSal = Math.min(sb, 6000) * 0.0448;
  const amoSal = sb * 0.0226;
  const totalSocialSal = cnssSal + amoSal;
  
  // 2. Tax calculations (IR)
  const fp = Math.min(sb * 0.20, 2500);
  const sni = Math.max(0, sb - fp - totalSocialSal);
  
  let irBrut = 0;
  if (sni <= 2500) {
    irBrut = 0;
  } else if (sni <= 4166.67) {
    irBrut = sni * 0.10 - 250;
  } else if (sni <= 5000) {
    irBrut = sni * 0.20 - 666.67;
  } else if (sni <= 6666.67) {
    irBrut = sni * 0.30 - 1166.67;
  } else if (sni <= 15000) {
    irBrut = sni * 0.34 - 1433.33;
  } else {
    irBrut = sni * 0.38 - 2033.33;
  }
  const irNet = Math.max(0, irBrut);
  
  // 3. Net salary
  const net = sb - totalSocialSal - irNet;
  
  // 4. Social charges patronales
  const cnssPatCapped = Math.min(sb, 6000) * 0.1289;
  const cnssPatUncapped = sb * 0.0898;
  const cnssPat = cnssPatCapped + cnssPatUncapped;
  
  const amoPat = sb * 0.0411; // 4.11%
  const tfpPat = sb * 0.016; // 1.6%
  const totalSocialPat = cnssPat + amoPat + tfpPat;
  
  // Update Widget display
  document.getElementById('resSocial').textContent = formatCurrency(totalSocialSal);
  document.getElementById('resIR').textContent = formatCurrency(irNet);
  document.getElementById('resNet').textContent = formatCurrency(net);
  
  // Update Tab 1 table
  document.getElementById('t1_d6171').textContent = formatTableNum(sb);
  document.getElementById('t1_c4441').textContent = formatTableNum(cnssSal);
  document.getElementById('t1_c4443').textContent = formatTableNum(amoSal);
  document.getElementById('t1_c44525').textContent = formatTableNum(irNet);
  document.getElementById('t1_c4432').textContent = formatTableNum(net);
  
  // Update Tab 2 table
  document.getElementById('t2_d6174').textContent = formatTableNum(totalSocialPat);
  document.getElementById('t2_c4441').textContent = formatTableNum(cnssPat);
  document.getElementById('t2_c4443').textContent = formatTableNum(amoPat);
  document.getElementById('t2_c4448').textContent = formatTableNum(tfpPat);
  
  // Update Tab 3 table
  document.getElementById('t3_d4432').textContent = formatTableNum(net);
  document.getElementById('t3_c5141').textContent = formatTableNum(net);
}

// ============================================
// MODAL & LIVE SIMULATION FOR "VENTE MARCHANDISE"
// ============================================
const venteCard = document.querySelector('a[href*="ecritures-comptables-des-ventes"]');
const venteModalOverlay = document.getElementById('venteModal');
const closeVenteModalBtn = document.getElementById('closeVenteModalBtn');
const venteMontantInput = document.getElementById('venteMontantInput');

function openVenteModal() {
  venteModalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  updateVenteCalculations();
}

function closeVenteModal() {
  venteModalOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

if (venteCard) {
  venteCard.addEventListener('click', (e) => {
    e.preventDefault();
    openVenteModal();
  });
}

// Also handle the footer link for Vente Marchandise
document.querySelectorAll('a[href*="ecritures-comptables-des-ventes"]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    openVenteModal();
  });
});

if (closeVenteModalBtn) {
  closeVenteModalBtn.addEventListener('click', closeVenteModal);
}

// Close on clicking overlay outside the container
if (venteModalOverlay) {
  venteModalOverlay.addEventListener('click', (e) => {
    if (e.target === venteModalOverlay) {
      closeVenteModal();
    }
  });
}

// Close vente modal on Escape key
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && venteModalOverlay.classList.contains('active')) {
    closeVenteModal();
  }
});

// Vente Modal Tabs switching
const venteTabButtons = document.querySelectorAll('#venteModal .modal-tab-btn');
const venteTabPanes = document.querySelectorAll('#venteModal .modal-tab-pane');

venteTabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.getAttribute('data-tab');
    
    venteTabButtons.forEach(b => b.classList.remove('active'));
    venteTabPanes.forEach(p => p.classList.remove('active'));
    
    btn.classList.add('active');
    document.getElementById(targetTab).classList.add('active');
  });
});

// Live Vente Calculator
if (venteMontantInput) {
  venteMontantInput.addEventListener('input', updateVenteCalculations);
}

function updateVenteCalculations() {
  const ht = parseFloat(document.getElementById('venteMontantInput').value) || 0;
  const tvaRate = 0.20;
  const remiseRate = 0.10;
  
  const tva = ht * tvaRate;
  const ttc = ht + tva;
  
  // Remise calculations
  const htApresRemise = ht * (1 - remiseRate);
  const tvaApresRemise = htApresRemise * tvaRate;
  const ttcApresRemise = htApresRemise + tvaApresRemise;
  
  // Update Widget display
  document.getElementById('resVenteTVA').textContent = formatCurrency(tva);
  document.getElementById('resVenteTTC').textContent = formatCurrency(ttc);
  document.getElementById('resVenteHT').textContent = formatCurrency(ht);
  
  // Update Tab 1: Vente au Comptant
  document.getElementById('v1_d5141').textContent = formatTableNum(ttc);
  document.getElementById('v1_c7111').textContent = formatTableNum(ht);
  document.getElementById('v1_c4455').textContent = formatTableNum(tva);
  
  // Update Tab 2: Vente à Crédit
  document.getElementById('v2_d3421').textContent = formatTableNum(ttc);
  document.getElementById('v2_c7111').textContent = formatTableNum(ht);
  document.getElementById('v2_c4455').textContent = formatTableNum(tva);
  
  // Update Tab 3: Vente avec Remise (10%)
  document.getElementById('v3_d3421').textContent = formatTableNum(ttcApresRemise);
  document.getElementById('v3_c7111').textContent = formatTableNum(htApresRemise);
  document.getElementById('v3_c4455').textContent = formatTableNum(tvaApresRemise);
}

// ============================================
// MODAL & LIVE SIMULATION FOR "BANQUE"
// ============================================
const banqueCard = document.querySelector('a[href*="ecriture-comptable-banque-bancaire"]');
const banqueModalOverlay = document.getElementById('banqueModal');
const closeBanqueModalBtn = document.getElementById('closeBanqueModalBtn');
const banqueMontantInput = document.getElementById('banqueMontantInput');

function openBanqueModal() {
  banqueModalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  updateBanqueCalculations();
}

function closeBanqueModal() {
  banqueModalOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

// Handle all links pointing to banque page (card + footer)
document.querySelectorAll('a[href*="ecriture-comptable-banque-bancaire"]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    openBanqueModal();
  });
});

if (closeBanqueModalBtn) {
  closeBanqueModalBtn.addEventListener('click', closeBanqueModal);
}

// Close on clicking overlay outside the container
if (banqueModalOverlay) {
  banqueModalOverlay.addEventListener('click', (e) => {
    if (e.target === banqueModalOverlay) {
      closeBanqueModal();
    }
  });
}

// Close banque modal on Escape key
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && banqueModalOverlay.classList.contains('active')) {
    closeBanqueModal();
  }
});

// Banque Modal Tabs switching
const banqueTabButtons = document.querySelectorAll('#banqueModal .modal-tab-btn');
const banqueTabPanes = document.querySelectorAll('#banqueModal .modal-tab-pane');

banqueTabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.getAttribute('data-tab');
    
    banqueTabButtons.forEach(b => b.classList.remove('active'));
    banqueTabPanes.forEach(p => p.classList.remove('active'));
    
    btn.classList.add('active');
    document.getElementById(targetTab).classList.add('active');
  });
});

// Live Banque Calculator
if (banqueMontantInput) {
  banqueMontantInput.addEventListener('input', updateBanqueCalculations);
}

function updateBanqueCalculations() {
  const montant = parseFloat(document.getElementById('banqueMontantInput').value) || 0;
  const tvaRate = 0.20;
  
  const tva = montant * tvaRate;
  const ttc = montant + tva;
  
  // Update Widget display
  document.getElementById('resBanqueHT').textContent = formatCurrency(montant);
  document.getElementById('resBanqueTVA').textContent = formatCurrency(tva);
  document.getElementById('resBanqueTTC').textContent = formatCurrency(ttc);
  
  // Update Tab 1: Versement Espèces (uses HT amount — no TVA on cash deposit)
  document.getElementById('b1_d5141').textContent = formatTableNum(montant);
  document.getElementById('b1_c5161').textContent = formatTableNum(montant);
  
  // Update Tab 2: Virement Reçu Client (uses TTC amount)
  document.getElementById('b2_d5141').textContent = formatTableNum(ttc);
  document.getElementById('b2_c3421').textContent = formatTableNum(ttc);
  
  // Update Tab 3: Règlement Fournisseur (uses TTC amount)
  document.getElementById('b3_d4411').textContent = formatTableNum(ttc);
  document.getElementById('b3_c5141').textContent = formatTableNum(ttc);
}

// ============================================
// MODAL & LIVE SIMULATION FOR "AMORTISSEMENT"
// ============================================
const amortCard = document.querySelector('a[href*="ecritures-comptables-de-amortissement"]');
const amortModalOverlay = document.getElementById('amortissementModal');
const closeAmortModalBtn = document.getElementById('closeAmortissementModalBtn');
const amortVoInput = document.getElementById('amortVoInput');
const amortTauxInput = document.getElementById('amortTauxInput');

function openAmortModal() {
  amortModalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  updateAmortCalculations();
}

function closeAmortModal() {
  amortModalOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

// Handle all links pointing to amortissement page (card + footer)
document.querySelectorAll('a[href*="ecritures-comptables-de-amortissement"]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    openAmortModal();
  });
});

if (closeAmortModalBtn) {
  closeAmortModalBtn.addEventListener('click', closeAmortModal);
}

// Close on clicking overlay outside the container
if (amortModalOverlay) {
  amortModalOverlay.addEventListener('click', (e) => {
    if (e.target === amortModalOverlay) {
      closeAmortModal();
    }
  });
}

// Close amortissement modal on Escape key
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && amortModalOverlay.classList.contains('active')) {
    closeAmortModal();
  }
});

// Amortissement Modal Tabs switching
const amortTabButtons = document.querySelectorAll('#amortissementModal .modal-tab-btn');
const amortTabPanes = document.querySelectorAll('#amortissementModal .modal-tab-pane');

amortTabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.getAttribute('data-tab');
    
    amortTabButtons.forEach(b => b.classList.remove('active'));
    amortTabPanes.forEach(p => p.classList.remove('active'));
    
    btn.classList.add('active');
    document.getElementById(targetTab).classList.add('active');
  });
});

// Live Amortissement Calculator
if (amortVoInput) {
  amortVoInput.addEventListener('input', updateAmortCalculations);
}
if (amortTauxInput) {
  amortTauxInput.addEventListener('input', updateAmortCalculations);
}

function updateAmortCalculations() {
  const vo = parseFloat(document.getElementById('amortVoInput').value) || 0;
  let taux = parseFloat(document.getElementById('amortTauxInput').value) || 0;
  
  // Prevent infinite loops / zero div
  if (taux <= 0) taux = 1;
  if (taux > 100) taux = 100;

  const duree = Math.round(100 / taux);
  const dotation = vo * (taux / 100);

  // Update Widget display
  document.getElementById('resAmortVO').textContent = formatCurrency(vo);
  document.getElementById('resAmortDuree').textContent = duree + (duree > 1 ? " ans" : " an");
  document.getElementById('resAmortDotation').textContent = formatCurrency(dotation);
  
  // Update Tab 1: Dotation
  document.getElementById('a1_d6193').textContent = formatTableNum(dotation);
  document.getElementById('a1_c2834').textContent = formatTableNum(dotation);

  // Update Tab 2: Plan d'amortissement (Dynamic Table)
  const tbody = document.getElementById('amortPlanTableBody');
  if (tbody) {
    tbody.innerHTML = '';
    let cumul = 0;
    
    // limit max years to prevent browser freeze
    const maxYears = Math.min(duree, 20); 

    for (let i = 1; i <= maxYears; i++) {
      let annuite = dotation;
      
      // Last year adjustment in case of rounding issues
      if (i === maxYears) {
        annuite = vo - cumul;
      }
      
      cumul += annuite;
      let vna = vo - cumul;
      if (vna < 0) vna = 0; // sanity check
      
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>Année ${i}</td>
        <td>${formatTableNum(vo)}</td>
        <td>${taux}%</td>
        <td class="debit-val">${formatTableNum(annuite)}</td>
        <td class="credit-val">${formatTableNum(cumul)}</td>
        <td>${formatTableNum(vna)}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  // Update Tab 3: Plan d'amortissement Dégressif (Dynamic Table)
  const tbodyDegressif = document.getElementById('amortPlanDegressifTableBody');
  if (tbodyDegressif) {
    tbodyDegressif.innerHTML = '';
    let cumulDeg = 0;
    let vnaDebut = vo;
    
    // Determine coefficient based on duration
    let coef = 1.5;
    if (duree >= 5 && duree <= 6) coef = 2.0;
    if (duree > 6) coef = 3.0;
    const tauxDegressif = taux * coef;

    const maxYears = Math.min(duree, 20);

    for (let i = 1; i <= maxYears; i++) {
      let anneesRestantes = duree - i + 1;
      let tauxLinRestant = 100 / anneesRestantes;
      
      // We apply the maximum between Taux Dégressif and Taux Linéaire Restant
      let tauxRetenu = Math.max(tauxDegressif, tauxLinRestant);
      
      let annuite = vnaDebut * (tauxRetenu / 100);
      
      // Rounding adjustment on last year
      if (i === maxYears) {
        annuite = vnaDebut;
      }
      
      cumulDeg += annuite;
      let vnaFin = vo - cumulDeg;
      if (vnaFin < 0 || Math.abs(vnaFin) < 0.01) vnaFin = 0; // sanity check
      
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>Année ${i}</td>
        <td>${formatTableNum(vnaDebut)}</td>
        <td>${tauxDegressif.toFixed(2).replace('.00', '')}%</td>
        <td>${tauxLinRestant.toFixed(2).replace('.00', '')}%</td>
        <td><strong>${tauxRetenu.toFixed(2).replace('.00', '')}%</strong></td>
        <td class="debit-val">${formatTableNum(annuite)}</td>
        <td class="credit-val">${formatTableNum(cumulDeg)}</td>
        <td>${formatTableNum(vnaFin)}</td>
      `;
      tbodyDegressif.appendChild(tr);
      
      vnaDebut = vnaFin;
    }
  }
}
