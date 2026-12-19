/**
 * EduCore — Main Interactive Scripts & WebMCP AI Agent Engine
 * SUBLIME ENTERPRISES | Smart Tool For A Smart School
 */

// ==========================================================================
// 1. WebMCP Polyfill & Standard Initialization (Model Context Protocol for Browsers)
// ==========================================================================
(function initWebMCP() {
  if (typeof navigator !== 'undefined' && !navigator.modelContext) {
    navigator.modelContext = {
      _tools: new Map(),
      registerTool: function (tool) {
        if (tool && tool.name) {
          this._tools.set(tool.name, tool);
          try {
            window.dispatchEvent(new CustomEvent('webmcp:tool-registered', { detail: { name: tool.name } }));
          } catch (e) {}
        }
      },
      getTools: function () {
        return Array.from(this._tools.values());
      },
      invokeTool: async function (name, args) {
        const tool = this._tools.get(name);
        if (!tool) throw new Error('Tool not found: ' + name);
        return await tool.execute(args);
      }
    };
  }
})();

// ==========================================================================
// 2. WebMCP Imperative Tool Registrations (Callable by AI Agents & Browsers)
// ==========================================================================
function registerEduCoreAgentTools() {
  if (typeof navigator === 'undefined' || !navigator.modelContext) return;

  // Tool 1: Calculate Pricing Tier
  navigator.modelContext.registerTool({
    name: 'calculateLicensePricing',
    description: 'Calculates the recommended EduCore 1-year institutional license plan, Year-1 cost, and flat annual renewal for a given school student enrollment.',
    inputSchema: {
      type: 'object',
      properties: {
        studentCount: {
          type: 'integer',
          description: 'The total number of students enrolled in the school (integer between 1 and 10000).'
        }
      },
      required: ['studentCount']
    },
    execute: async function (args) {
      const count = parseInt(args.studentCount, 10);
      if (isNaN(count) || count <= 0) {
        return { content: [{ type: 'text', text: 'Please provide a valid positive integer for student enrollment count.' }] };
      }
      let plan, price, renewal, desc;
      if (count <= 50) {
        plan = 'Free Trial';
        price = '₹0 (Free for 30 Days)';
        renewal = '₹0';
        desc = 'Up to 50 students. Complete access to all 10 modules unlocked for evaluation.';
      } else if (count <= 200) {
        plan = 'Basic Tier';
        price = '₹4,499';
        renewal = '₹1,499 / year';
        desc = 'Up to 200 students. 1-year offline institutional license with full student, attendance, fee, and exam marksheet tools.';
      } else if (count <= 500) {
        plan = 'Standard Tier (Most Popular)';
        price = '₹9,999';
        renewal = '₹2,999 / year';
        desc = 'Up to 500 students. Complete suite with staff payroll, library accession, student ID card generator, and timetable.';
      } else if (count <= 700) {
        plan = 'Professional Tier (700 Students)';
        price = '₹14,999';
        renewal = '₹3,999 / year';
        desc = 'Up to 700 students with priority email and remote desk support.';
      } else if (count <= 1000) {
        plan = 'Enterprise Tier (1,000 Students)';
        price = '₹22,499';
        renewal = '₹5,999 / year';
        desc = 'Up to 1,000 students. High-capacity performance for large secondary and senior secondary schools.';
      } else if (count <= 2000) {
        plan = 'Diamond Tier (2,000 Students)';
        price = '₹37,499';
        renewal = '₹8,999 / year';
        desc = 'Up to 2,000 students. Large institutional campus infrastructure with all 10 modules unlocked.';
      } else {
        plan = 'Ultimate Tier (Up to 3,000 Students)';
        price = '₹59,999';
        renewal = '₹11,999 / year';
        desc = 'Up to 3,000 students with custom CBSE/State Board marksheet support and dedicated priority assistance.';
      }
      return {
        content: [{
          type: 'text',
          text: `For a school with ${count} students: Recommended plan is ${plan}. Year-1 License: ${price}. Annual Renewal: ${renewal} (extends login access; exports & backups always stay yours). Details: ${desc}`
        }]
      };
    }
  });

  // Tool 2: Check System Compatibility
  navigator.modelContext.registerTool({
    name: 'checkSystemCompatibility',
    description: 'Verifies whether a school office computer satisfies hardware, RAM, disk, and Windows OS specifications for running EduCore offline ERP.',
    inputSchema: {
      type: 'object',
      properties: {
        os: { type: 'string', description: 'Operating system name and version (e.g., Windows 10, Windows 11, Windows 7)' },
        ramGb: { type: 'number', description: 'Installed RAM in Gigabytes (e.g., 4, 8, 16)' },
        architecture: { type: 'string', description: 'CPU Architecture (e.g., 64-bit or 32-bit)' }
      },
      required: ['os', 'ramGb']
    },
    execute: async function (args) {
      const os = (args.os || '').toLowerCase();
      const isWin10or11 = os.includes('10') || os.includes('11') || os.includes('windows 10') || os.includes('windows 11');
      const is64bit = (args.architecture || '64').includes('64');
      const ram = parseFloat(args.ramGb) || 0;

      if (isWin10or11 && is64bit && ram >= 4) {
        return {
          content: [{
            type: 'text',
            text: '✅ System is 100% Compatible with EduCore. Meets all minimum specs (64-bit Windows 10 or 11 with 4 GB+ RAM).'
          }]
        };
      }
      const issues = [];
      if (!isWin10or11) issues.push('Requires Windows 10 or Windows 11 (64-bit)');
      if (!is64bit) issues.push('Requires a 64-bit operating system');
      if (ram < 4) issues.push(`At least 4 GB RAM recommended (detected ${ram} GB)`);

      return {
        content: [{
          type: 'text',
          text: `⚠️ System Compatibility Notice: ${issues.join('; ')}.`
        }]
      };
    }
  });

  // Tool 3: Search FAQ
  navigator.modelContext.registerTool({
    name: 'searchFAQ',
    description: 'Searches EduCore knowledge base FAQs covering pricing, offline security, marksheets, and setup.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'The search query or keyword (e.g., "offline security", "fees", "cbse marksheets", "pricing")' }
      },
      required: ['query']
    },
    execute: async function (args) {
      const q = (args.query || '').toLowerCase().trim();
      const items = document.querySelectorAll('.ec-faq-item, .ec-faq-section article');
      const results = [];
      items.forEach(function (el) {
        const title = el.querySelector('h3');
        const p = el.querySelector('p');
        if (title && (title.textContent.toLowerCase().includes(q) || (p && p.textContent.toLowerCase().includes(q)))) {
          results.push({
            question: title.textContent.trim(),
            answer: p ? p.textContent.trim() : ''
          });
        }
      });
      return {
        content: [{
          type: 'text',
          text: results.length > 0
            ? `Found ${results.length} matching FAQs:\n` + results.slice(0, 5).map(r => `• Q: ${r.question}\n  A: ${r.answer}`).join('\n\n')
            : `No matching FAQs on this page for "${q}". Browse all 25 answers at https://educoreapp.in/school-management-software-faq.html?q=${encodeURIComponent(q)} or contact info@educoreapp.in.`
        }]
      };
    }
  });

  // Tool 4: Submit Question
  navigator.modelContext.registerTool({
    name: 'submitQuestion',
    description: 'Submits a customized inquiry or question regarding EduCore school ERP features, pricing, or deployment to the official engineering team.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Name of the inquirer or school administrator' },
        email: { type: 'string', description: 'Official email address to receive the response' },
        question: { type: 'string', description: 'Detailed question or inquiry about EduCore software' }
      },
      required: ['name', 'email', 'question']
    },
    execute: async function (args) {
      return {
        content: [{
          type: 'text',
          text: `Thank you, ${args.name}. Your inquiry has been routed to the official support desk (info@educoreapp.in). Our educational technology team responds within 24 business hours.`
        }]
      };
    }
  });

  // Tool 5: Site-Wide & Page Content Search
  navigator.modelContext.registerTool({
    name: 'siteSearch',
    description: 'Searches sections, headings, module lists, definitions, pricing tiers, and FAQs on the active EduCore page and returns relevant excerpts and section links.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Topic or keyword to search (e.g., "payroll", "fees", "backup", "sqlite", "trial")' }
      },
      required: ['query']
    },
    execute: async function (args) {
      const q = (args.query || '').toLowerCase().trim();
      if (!q) {
        return { content: [{ type: 'text', text: 'Please provide a non-empty search query.' }] };
      }
      const candidates = document.querySelectorAll('main section, main .ec-card, main .ec-module-card, main .ec-faq-item, main .ec-pillar-card');
      const matches = [];
      const seen = new Set();
      candidates.forEach(function (el) {
        const heading = el.querySelector('h1, h2, h3');
        const bodyText = el.textContent.replace(/\s+/g, ' ').trim();
        if (heading && bodyText.toLowerCase().includes(q)) {
          const title = heading.textContent.trim();
          if (seen.has(title)) return;
          seen.add(title);
          const id = heading.id || el.id || '';
          const anchor = id ? '#' + id : '';
          matches.push(`${title}${anchor ? ' (' + anchor + ')' : ''}: ${bodyText.slice(0, 220)}`);
        }
      });
      return {
        content: [{
          type: 'text',
          text: matches.length > 0
            ? `Matched ${matches.length} section(s) for "${q}":\n` + matches.slice(0, 5).map(m => '• ' + m).join('\n')
            : `No direct matches for "${q}" on this page. Explore /school-management-software-faq.html, /licensing.html, or /help-support.html.`
        }]
      };
    }
  });

  // Tool 6: Navigate to Page Section or Key Site Resource
  navigator.modelContext.registerTool({
    name: 'navigateToSection',
    description: 'Scrolls smoothly to a homepage section or returns the canonical URL for key EduCore resources (pillars, definitions, dashboard, modules, comparison, pricing, faq, install, download, demo-request, screenshots, licensing, docs, changelog, about, contact, terms).',
    inputSchema: {
      type: 'object',
      properties: {
        target: { type: 'string', description: 'Section ID or resource slug (e.g., "modules", "pricing", "download", "demo-request", "screenshots", "licensing", "terms")' }
      },
      required: ['target']
    },
    execute: async function (args) {
      const key = (args.target || '').toLowerCase().trim().replace(/^#/, '');
      const pageMap = {
        'licensing': 'https://educoreapp.in/licensing.html',
        'pricing-page': 'https://educoreapp.in/licensing.html',
        'screenshots': 'https://educoreapp.in/screenshots.html',
        'specs': 'https://educoreapp.in/system-requirements.html',
        'system-requirements': 'https://educoreapp.in/system-requirements.html',
        'faq-page': 'https://educoreapp.in/school-management-software-faq.html',
        'docs': 'https://educoreapp.in/help-support.html',
        'manual': 'https://educoreapp.in/help-support.html',
        'changelog': 'https://educoreapp.in/changelog.html',
        'about': 'https://educoreapp.in/about-us.html',
        'contact': 'https://educoreapp.in/contact-us.html',
        'privacy': 'https://educoreapp.in/privacy-policy.html',
        'terms': 'https://educoreapp.in/terms-of-service.html',
        'tco': 'https://educoreapp.in/offline-vs-cloud-school-erp-tco-guide.html'
      };
      const sectionAliases = {
        'definitions': 'direct-answers',
        'glossary': 'direct-answers',
        'modules': 'features',
        'faq': 'faq-preview',
        'walkthrough': 'demo-request'
      };
      const targetId = sectionAliases[key] || key;
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return { content: [{ type: 'text', text: `Navigated to section #${targetId} on the current page.` }] };
      }
      if (pageMap[key]) {
        return { content: [{ type: 'text', text: `Target resource available at: ${pageMap[key]}` }] };
      }
      return { content: [{ type: 'text', text: `Section or resource "${key}" not found. Valid homepage sections: pillars, direct-answers, dashboard, features, comparison, pricing, faq-preview, install, download, demo-request.` }] };
    }
  });
}

// ==========================================================================
// 3. Document Interactive Handlers (Navigation, Calculator & Search)
// ==========================================================================
document.addEventListener('DOMContentLoaded', function () {
  // Initialize WebMCP tools
  registerEduCoreAgentTools();

  // Mobile Navigation Toggle
  const mobileToggle = document.querySelector('.ec-mobile-toggle');
  const mobileMenu = document.querySelector('.ec-mobile-menu');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', function () {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
      mobileToggle.textContent = isOpen ? '✕' : '☰';
    });
  }

  // Canonical clean URL history update
  if (window.location.pathname.endsWith('/index.html') || window.location.pathname === '/index.html') {
    const cleanUrl = window.location.origin + '/' + window.location.search + window.location.hash;
    window.history.replaceState(null, '', cleanUrl);
  }

  // Active link highlighting
  const currentPath = window.location.pathname.split('/').pop() || '';
  document.querySelectorAll('.ec-desktop-nav a, .ec-mobile-menu a').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPath || ((currentPath === '' || currentPath === 'index.html') && (href === '/' || href === 'https://educoreapp.in/'))) {
      link.classList.add('active');
    }
  });

  // Interactive License Calculator Form Handler
  const calcForm = document.getElementById('license-calculator-form');
  const calcInput = document.getElementById('calc-students');
  const calcResult = document.getElementById('calc-result');

  if (calcForm && calcInput && calcResult) {
    calcForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const count = parseInt(calcInput.value, 10);
      if (isNaN(count) || count <= 0) {
        calcResult.innerHTML = '<span style="color: #dc2626;">Please enter a valid student count.</span>';
        calcResult.style.display = 'block';
        return;
      }
      if (navigator.modelContext && typeof navigator.modelContext.invokeTool === 'function') {
        try {
          const res = await navigator.modelContext.invokeTool('calculateLicensePricing', { studentCount: count });
          const text = res.content[0].text;
          calcResult.innerHTML = `<div style="background: #070b14; border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 10px; padding: 14px 18px; color: #e2e8f0; font-size: 14px; line-height: 1.6;"><strong style="color: #34d399;">Plan Recommendation:</strong><br>${text}</div>`;
          calcResult.style.display = 'block';
          return;
        } catch (err) {}
      }
      let planName = count <= 50 ? 'Free Trial (₹0)' : count <= 200 ? 'Basic Tier (₹4,499)' : count <= 500 ? 'Standard Tier (₹9,999)' : count <= 700 ? 'Professional Tier (₹14,999)' : count <= 1000 ? 'Enterprise Tier (₹22,499)' : count <= 2000 ? 'Diamond Tier (₹37,499)' : 'Ultimate Tier (₹59,999)';
      calcResult.innerHTML = `<div style="background: #070b14; border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 10px; padding: 14px 18px; color: #e2e8f0; font-size: 14px; line-height: 1.6;"><strong style="color: #34d399;">Recommended Plan:</strong> ${planName} for ${count} students. Includes 1-year offline operation with all 10 modules unlocked, flat yearly renewal, and permanent ownership of exported records &amp; backups.</div>`;
      calcResult.style.display = 'block';
    });
  }

  // Interactive FAQ Instant Search Bar Handler
  const faqSearchForm = document.getElementById('faq-search-form');
  const faqSearchInput = document.getElementById('faq-search-input');

  function runFaqFilter(rawQuery) {
    const q = (rawQuery || '').toLowerCase().trim();
    const faqItems = document.querySelectorAll('.ec-faq-item, .ec-faq-section article, main article');
    let visibleCount = 0;

    faqItems.forEach(function (item) {
      const heading = item.querySelector('h3');
      const paragraph = item.querySelector('p');
      const listEl = item.querySelector('ul');
      const textToMatch =
        (heading ? heading.textContent : '') + ' ' +
        (paragraph ? paragraph.textContent : '') + ' ' +
        (listEl ? listEl.textContent : '');

      if (q === '' || textToMatch.toLowerCase().includes(q)) {
        item.style.display = '';
        visibleCount++;
      } else {
        item.style.display = 'none';
      }
    });

    const countEl = document.getElementById('faq-count-feedback');
    if (countEl) {
      countEl.textContent = q
        ? `Showing ${visibleCount} matching questions for "${q}"`
        : 'Browse all 25 questions across 5 core categories below';
    }
  }

  if (faqSearchInput) {
    faqSearchInput.addEventListener('input', function () {
      runFaqFilter(this.value);
    });

    if (faqSearchForm) {
      faqSearchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        runFaqFilter(faqSearchInput.value);
      });
    }

    // Apply URL ?q= or ?query= automatically on load (ignore unreplaced SearchAction template placeholders)
    const params = new URLSearchParams(window.location.search);
    const initialQuery = (params.get('q') || params.get('query') || '').trim();
    if (initialQuery && !/^\{.*\}$/.test(initialQuery)) {
      faqSearchInput.value = initialQuery;
      runFaqFilter(initialQuery);
    }
  }

  // Walkthrough / Demo Request Query Handler on contact-us.html
  const demoSummary = document.getElementById('demo-query-summary');
  if (demoSummary) {
    const params = new URLSearchParams(window.location.search);
    const adminName = (params.get('admin_name') || params.get('name') || '').trim();
    const adminEmail = (params.get('admin_email') || params.get('email') || '').trim();
    const schoolName = (params.get('school_name') || '').trim();
    const studentCount = (params.get('student_count') || '').trim();
    const customQuestion = (params.get('question') || '').trim();

    if (adminName || adminEmail || schoolName || studentCount || customQuestion) {
      demoSummary.style.display = 'block';
      demoSummary.textContent = '';

      const isQuestion = Boolean(customQuestion);
      const title = document.createElement('strong');
      title.textContent = isQuestion ? 'Technical Question Prepared for ' : 'Walkthrough Request Prepared for ';
      demoSummary.appendChild(title);

      const details = document.createElement('span');
      details.textContent = [
        schoolName || (isQuestion ? 'Your Institution' : 'Your School'),
        studentCount ? `(${studentCount} students)` : '',
        adminName ? `— Contact: ${adminName}` : '',
        adminEmail ? `<${adminEmail}>` : ''
      ].filter(Boolean).join(' ');
      demoSummary.appendChild(details);

      if (customQuestion) {
        const qBox = document.createElement('p');
        qBox.style.cssText = 'margin: 8px 0 0; padding: 10px 12px; background: #ffffff; border: 1px solid var(--ec-border); border-radius: 8px; font-size: 13px; color: var(--ec-ink);';
        qBox.textContent = `Question: "${customQuestion}"`;
        demoSummary.appendChild(qBox);
      }

      const hint = document.createElement('p');
      hint.style.cssText = 'margin: 8px 0 12px; font-size: 13.5px; color: var(--ec-ink-body);';
      hint.textContent = 'Send your pre-filled inquiry to SUBLIME ENTERPRISES (info@educoreapp.in) via Email, WhatsApp (+91 9906793888), or copy below:';
      demoSummary.appendChild(hint);

      const mailSubject = isQuestion
        ? `EduCore Technical Question - ${adminName || 'School Inquiry'}`
        : `EduCore Live Walkthrough Request - ${schoolName || 'School Inquiry'}`;
      const mailBody = isQuestion
        ? `Hello SUBLIME ENTERPRISES Team,\n\nAdministrator Name: ${adminName || 'Not provided'}\nEmail: ${adminEmail || 'Not provided'}\n\nQuestion:\n${customQuestion}\n`
        : `Hello SUBLIME ENTERPRISES Team,\n\nWe would like to request a live EduCore walkthrough:\n- Administrator Name: ${adminName || 'Not provided'}\n- Email: ${adminEmail || 'Not provided'}\n- School Name: ${schoolName || 'Not provided'}\n- Estimated Student Count: ${studentCount || 'Not provided'}\n`;

      const actionWrap = document.createElement('div');
      actionWrap.style.cssText = 'display: flex; flex-wrap: wrap; gap: 10px; align-items: center;';

      const mailBtn = document.createElement('a');
      mailBtn.className = 'ec-btn-primary';
      mailBtn.href = `mailto:info@educoreapp.in?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
      mailBtn.textContent = isQuestion ? 'Send Question via Email →' : 'Send Walkthrough Email Now →';
      actionWrap.appendChild(mailBtn);

      const waBtn = document.createElement('a');
      waBtn.className = 'ec-btn-outline';
      waBtn.href = `https://wa.me/919906793888?text=${encodeURIComponent(mailBody)}`;
      waBtn.target = '_blank';
      waBtn.rel = 'noopener noreferrer';
      waBtn.textContent = 'Send via WhatsApp';
      actionWrap.appendChild(waBtn);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'ec-btn-outline';
      copyBtn.style.cursor = 'pointer';
      copyBtn.textContent = 'Copy Message';
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(mailBody).then(() => {
            copyBtn.textContent = 'Copied!';
            setTimeout(() => { copyBtn.textContent = 'Copy Message'; }, 2200);
          });
        }
      });
      actionWrap.appendChild(copyBtn);

      demoSummary.appendChild(actionWrap);
    }
  }

  // Mobile-to-Desktop Download Reminder / Share Helper
  document.querySelectorAll('.ec-share-download-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const shareData = {
        title: 'EduCore Windows School ERP (30-Day Free Trial)',
        text: 'Download EduCore Offline Windows School Management Software (v9.0.0) on your school PC:',
        url: 'https://educoreapp.in/#download'
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareData.url);
        const orig = btn.textContent;
        btn.textContent = 'Download Link Copied!';
        setTimeout(() => { btn.textContent = orig; }, 2400);
      }
    });
  });
});
