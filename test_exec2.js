
const elements = {};
function createMockEl(tag = 'div') {
  return {
    tagName: tag,
    style: {},
    classList: {
      add: () => {},
      remove: () => {},
      toggle: () => false,
      contains: () => false,
    },
    setAttribute: () => {},
    getAttribute: (attr) => attr === 'data-step' ? '0' : (attr === 'data-tab' ? 'prompt' : null),
    addEventListener: (evt, cb) => {},
    appendChild: () => {},
    querySelectorAll: () => [createMockEl('btn'), createMockEl('btn')],
    querySelector: () => createMockEl('sub'),
    getBoundingClientRect: () => ({ top: 0, height: 100 }),
    getContext: () => ({
      createRadialGradient: () => ({ addColorStop: () => {} }),
      fillRect: () => {},
    })
  };
}

global.requestAnimationFrame = (cb) => setTimeout(cb, 16);
global.window = {
  matchMedia: () => ({ matches: false }),
  addEventListener: () => {},
  scrollTo: () => {},
  pageYOffset: 0,
  innerWidth: 1200,
  innerHeight: 800,
  requestAnimationFrame: global.requestAnimationFrame,
};

global.document = {
  documentElement: createMockEl('html'),
  body: createMockEl('body'),
  getElementById: (id) => {
    if (!elements[id]) elements[id] = createMockEl(id);
    return elements[id];
  },
  querySelector: (sel) => createMockEl(sel),
  querySelectorAll: (sel) => [createMockEl(sel), createMockEl(sel)],
  createElement: (tag) => createMockEl(tag),
};

global.localStorage = {
  getItem: () => null,
  setItem: () => {},
};

global.navigator = {
  clipboard: {
    writeText: () => Promise.resolve(),
  }
};

try {

(function() {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const htmlEl = document.documentElement;

  // ─── Toast System (No Emojis) ───
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  let toastTimer = null;

  function showToast(text) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = text;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  // ─── Background Ambient Canvas (Initialized before applyTheme) ───
  const bgCanvas = document.getElementById('bg-canvas');
  const bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
  let w = window.innerWidth || 1200;
  let h = window.innerHeight || 800;
  let normMouseX = 0.5, normMouseY = 0.5;

  function resizeCanvas() {
    if (!bgCanvas || !bgCtx) return;
    w = window.innerWidth || 1200;
    h = window.innerHeight || 800;
    bgCanvas.width = w;
    bgCanvas.height = h;
    drawBgGradient();
  }
  window.addEventListener('resize', resizeCanvas);

  function drawBgGradient() {
    if (!bgCtx) return;
    const isDark = htmlEl.getAttribute('data-theme') === 'dark';
    const grad = bgCtx.createRadialGradient(
      w * normMouseX, h * normMouseY, 0,
      w * normMouseX, h * normMouseY, Math.max(w, h) * 0.75
    );

    if (isDark) {
      grad.addColorStop(0, '#19201A');
      grad.addColorStop(0.4, '#151916');
      grad.addColorStop(0.8, '#121412');
      grad.addColorStop(1, '#0D0F0E');
    } else {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.35, '#F7F5F0');
      grad.addColorStop(0.75, '#EDE8DC');
      grad.addColorStop(1, '#E2DCD0');
    }

    bgCtx.fillStyle = grad;
    bgCtx.fillRect(0, 0, w, h);
  }
  resizeCanvas();

  window.addEventListener('mousemove', (e) => {
    normMouseX = e.clientX / (w || 1);
    normMouseY = e.clientY / (h || 1);
    if (!prefersReducedMotion) {
      requestAnimationFrame(drawBgGradient);
    }
  });

  // ─── Theme Toggle System (Reliable & Synchronized) ───
  const themeToggle = document.getElementById('themeToggle');
  const mobileThemeToggle = document.getElementById('mobileThemeToggle');
  const themeToggleText = document.getElementById('themeToggleText');
  const mobileThemeToggleText = document.getElementById('mobileThemeToggleText');

  const savedTheme = localStorage.getItem('babs_theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  function applyTheme(theme, isUserToggle = false) {
    if (isUserToggle) {
      document.body.classList.add('theme-transition');
    }
    htmlEl.setAttribute('data-theme', theme);
    const targetLabel = theme === 'dark' ? 'Light' : 'Dark';
    if (themeToggleText) themeToggleText.textContent = targetLabel;
    if (mobileThemeToggleText) mobileThemeToggleText.textContent = targetLabel;

    if (themeToggle) {
      themeToggle.title = theme === 'dark' ? 'Switch to Warm Editorial Light' : 'Switch to Midnight Obsidian Dark';
      themeToggle.setAttribute('aria-label', `Current theme: ${theme}. Click to switch.`);
    }

    localStorage.setItem('babs_theme', theme);
    drawBgGradient();

    if (isUserToggle) {
      showToast(`Theme: ${theme === 'dark' ? 'Midnight Obsidian' : 'Warm Editorial'}`);
      setTimeout(() => {
        document.body.classList.remove('theme-transition');
      }, 350);
    }
  }

  function toggleThemeAction() {
    const currentTheme = htmlEl.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme, true);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', toggleThemeAction);
  }
  if (mobileThemeToggle) {
    mobileThemeToggle.addEventListener('click', toggleThemeAction);
  }

  // Initialize theme now that canvas and DOM are ready
  applyTheme(savedTheme, false);

  // ─── Custom Lens Cursor ───
  const cursor = document.getElementById('custom-cursor');
  const cursorTrail = document.getElementById('custom-cursor-trail');
  let mouseX = -100, mouseY = -100;
  let trailX = -100, trailY = -100;

  if (!prefersReducedMotion && cursor && cursorTrail) {
    cursor.style.display = 'block';
    cursorTrail.style.display = 'block';

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = `${mouseX}px`;
      cursor.style.top = `${mouseY}px`;
    });

    function animateCursorTrail() {
      trailX += (mouseX - trailX) * 0.15;
      trailY += (mouseY - trailY) * 0.15;
      cursorTrail.style.left = `${trailX}px`;
      cursorTrail.style.top = `${trailY}px`;
      requestAnimationFrame(animateCursorTrail);
    }
    animateCursorTrail();

    const interactiveEls = document.querySelectorAll('a, button, summary, .filter-btn, .step-pill, .step-tab-btn, .motion-station');
    interactiveEls.forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
  }

  // ─── Scroll Spy & Back to Top ───
  const navHeader = document.querySelector('header');
  const backToTop = document.getElementById('back-to-top');
  const sections = document.querySelectorAll('section[id], header');
  const navLinks = document.querySelectorAll('.navlinks a, .mobile-menu a');

  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;

    if (navHeader) {
      if (scrollY > 40) {
        navHeader.classList.add('scrolled');
      } else {
        navHeader.classList.remove('scrolled');
      }
    }

    if (backToTop) {
      if (scrollY > 500) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }

    let currentSectionId = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      const height = sec.offsetHeight;
      if (scrollY >= top && scrollY < top + height) {
        currentSectionId = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href && href === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ─── Mobile Hamburger Menu (Pure CSS Bar Animation) ───
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      menuToggle.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ─── Copy Email Buttons (No Emojis) ───
  function copyEmail(e) {
    const email = 'hammedbaba963@gmail.com';
    const btn = e && e.currentTarget ? e.currentTarget : null;
    const origText = btn ? btn.textContent : '';
    navigator.clipboard.writeText(email).then(() => {
      showToast(`Copied to clipboard: ${email}`);
      if (btn) {
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = origText; }, 2000);
      }
    }).catch(() => {
      showToast(`Direct Email: ${email}`);
    });
  }

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) copyEmailBtn.addEventListener('click', copyEmail);

  const heroCopyEmail = document.getElementById('heroCopyEmail');
  if (heroCopyEmail) heroCopyEmail.addEventListener('click', copyEmail);

  // ─── Project Filter System ───
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const filter = this.getAttribute('data-filter');

      projectCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // ─── AI Pipeline Interactive Engine (Fully Functional) ───
  const aiSteps = [
    {
      stepNum: "01",
      name: "Research",
      title: "01 / Rapid Problem Research",
      desc: "Synthesizing domain documentation, API rate limits, spatial algorithms, and architectural trade-offs before writing a single line of application code.",
      tags: ["Claude 3.7", "Deep Research", "PostGIS Specs", "Geospatial Indexing"],
      caseLabel: "Real-World Case: Zenca Emergency Architecture",
      prompt: "Analyze PostGIS spatial index performance on Supabase under 500m radius queries. What are the latency trade-offs between ST_DWithin vs ST_PointInsideCircle under 5,000 concurrent updates? Output optimal index definition and execution benchmarks.",
      outputLang: "SQL (POSTGRES / POSTGIS)",
      outputCode: `-- Optimized Zenca Proximity Query & 2D GIST Spatial Index
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_location_gist 
ON public.guardian_locations USING GIST (location);

-- Sub-15ms Localized Proximity Scan
SELECT 
  id, 
  user_id, 
  phone_number,
  ST_Distance(
    location, 
    ST_SetSRID(ST_MakePoint(3.3792, 6.5244), 4326)::geography
  ) AS distance_meters
FROM public.guardian_locations
WHERE ST_DWithin(
  location, 
  ST_SetSRID(ST_MakePoint(3.3792, 6.5244), 4326)::geography, 
  500
)
  AND is_active = true
ORDER BY distance_meters ASC
LIMIT 12;`,
      impactTitle: "4.8x Query Speedup & Zero Spatial Lock Contention",
      impactDesc: "Avoided CPU bounding-box recasts by establishing a 2D GIST geography index, keeping SOS broadcast latency below 14ms across dense Lagos telecom clusters.",
      impactStats: [
        { label: "Median Latency", val: "14ms" },
        { label: "Index Structure", val: "GIST 2D" },
        { label: "Throughput Capacity", val: "5,000 rps" }
      ],
      simLogs: [
        "> Initializing Claude 3.7 spatial research pipeline...",
        "> Benchmarking ST_DWithin vs ST_PointInsideCircle on 50,000 coordinates...",
        "> Memory overhead per query: 2.1KB (GIST) vs 14.8KB (Full table scan)",
        "> Index recommendation: GIST on ST_SetSRID geography point",
        "> Validation check: Complete. Median execution time: 14.2ms [PASS]"
      ]
    },
    {
      stepNum: "02",
      name: "Analysis",
      title: "02 / Architectural Analysis & Modeling",
      desc: "Translating messy real-world market constraints into strict relational schemas, offline sync queues, and tamper-proof escrow state machines.",
      tags: ["Data Modeling", "SQLite Queues", "NDPR Privacy", "Offline-First"],
      caseLabel: "Real-World Case: NojoAgora Offline Agricultural Sync",
      prompt: "Design a robust SQLite offline sync protocol with last-write-wins conflict resolution for rural grain markets with intermittent 2G edge networks. Ensure pending escrow orders are buffered safely with monotonic sequence numbers.",
      outputLang: "TYPESCRIPT / SQLITE",
      outputCode: `// Local SQLite Offline Queue Model & Sync Reconciliation
export interface OfflineMutation {
  id: string; // UUID v4
  entity: 'order' | 'inventory_batch' | 'escrow_hold';
  action: 'CREATE' | 'UPDATE' | 'CANCEL';
  payload: Record<string, any>;
  clientTimestamp: number;
  sequenceId: number; // Monotonic counter
  syncStatus: 'queued' | 'syncing' | 'failed' | 'applied';
  retryCount: number;
}

export async function processSyncQueue(db: SQLiteDatabase, remoteApi: ApiClient) {
  const pending = await db.getAllAsync<OfflineMutation>(
    "SELECT * FROM mutation_queue WHERE syncStatus = 'queued' ORDER BY sequenceId ASC LIMIT 25"
  );
  for (const item of pending) {
    try {
      await remoteApi.applyMutation(item);
      await db.runAsync("UPDATE mutation_queue SET syncStatus = 'applied' WHERE id = ?", [item.id]);
    } catch (err) {
      await db.runAsync("UPDATE mutation_queue SET retryCount = retryCount + 1 WHERE id = ?", [item.id]);
    }
  }
}`,
      impactTitle: "100% Data Integrity Over Unreliable 2G Rural Networks",
      impactDesc: "Prevented duplicate order submissions and double-booking of perishable grain stock when farmers entered low-signal zones across transit corridors.",
      impactStats: [
        { label: "Offline Queue", val: "Zero Data Loss" },
        { label: "Conflict Resolution", val: "Deterministic LWW" },
        { label: "Signal Tolerance", val: "2G / Edge" }
      ],
      simLogs: [
        "> Testing SQLite monotonic sequencing model under intermittent connection...",
        "> Simulating 120 offline transactions queued across 4 disconnected hours...",
        "> Network restored. Replaying batch mutations with idempotent headers...",
        "> Replay verification: 120 / 120 reconciled without collision.",
        "> Schema consistency check: 100% synchronized [PASS]"
      ]
    },
    {
      stepNum: "03",
      name: "Code",
      title: "03 / Accelerated Implementation",
      desc: "Writing production TypeScript, Edge Functions, React Native components, and quantitative execution scripts with rigorous type safety.",
      tags: ["Cursor IDE", "GitHub Copilot", "TypeScript 5", "Edge Functions"],
      caseLabel: "Real-World Case: Zenca SOS Broadcast Edge Function",
      prompt: "Generate an idempotent Supabase Edge Function in TypeScript that receives an incident trigger, authenticates JWT, queries nearest 10 responders within 500m via PostGIS RPC, dispatches Expo push notifications concurrently, and logs audit events.",
      outputLang: "TYPESCRIPT / DENO",
      outputCode: `import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req: Request) => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
  
  const { incidentId, userLat, userLng } = await req.json();
  
  // Call atomic PostGIS RPC function
  const { data: responders, error } = await supabase.rpc('find_nearby_responders', {
    target_lat: userLat,
    target_lng: userLng,
    radius_meters: 500,
    max_limit: 10
  });
  
  if (error) return new Response(JSON.stringify({ error }), { status: 500 });
  
  // Dispatch concurrent push notifications
  const pushTokens = responders.map((r: any) => r.push_token).filter(Boolean);
  await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pushTokens.map((to: string) => ({
      to,
      title: "EMERGENCY ALERT",
      body: "Guardian proximity request triggered within 500m.",
      data: { incidentId }
    })))
  });
  
  return new Response(JSON.stringify({ dispatched: responders.length }), { status: 200 });
});`,
      impactTitle: "75% Reduction in Scaffolding & Edge Boilerplate",
      impactDesc: "Cursor indexing of codebase context enabled delivering the complete emergency dispatch engine in 48 hours with full strict type coverage.",
      impactStats: [
        { label: "Delivery Time", val: "48 Hours" },
        { label: "Type Coverage", val: "100% Strict" },
        { label: "Cold Start", val: "< 180ms" }
      ],
      simLogs: [
        "> Indexing repository symbols across 42 TypeScript source files...",
        "> Compiling Edge Function bundle with Deno compiler...",
        "> Type checker: 0 errors found across all strict interfaces.",
        "> Validating PostGIS RPC arguments signature match...",
        "> Bundle generated: 14.4KB minified [READY]"
      ]
    },
    {
      stepNum: "04",
      name: "Prototyping",
      title: "04 / Interactive Prototyping",
      desc: "Putting working mobile interfaces and web storefronts into real users' hands in hours rather than weeks for immediate market feedback.",
      tags: ["React Native", "Expo Go", "WhatsApp API", "Paystack"],
      caseLabel: "Real-World Case: Arrman WhatsApp Dynamic Storefront",
      prompt: "Build a zero-checkout WhatsApp ordering flow for Arrman Footwears that parses selected shoe model, EU size, leather colorway, and delivery state into a pre-filled instant checkout payload with cryptographic signature for Paystack escrow verification.",
      outputLang: "TYPESCRIPT / WHATSAPP API",
      outputCode: `export function generateWhatsAppOrderPayload(order: {
  productName: string;
  size: number;
  color: string;
  priceNGN: number;
  customerState: string;
}): string {
  const formattedPrice = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN'
  }).format(order.priceNGN);

  const message = [
    "Hello Arrman Footwears,",
    "",
    "I would like to place an order:",
    "Product: " + order.productName,
    "Size: EU " + order.size,
    "Colorway: " + order.color,
    "Delivery Destination: " + order.customerState,
    "Price: " + formattedPrice,
    "",
    "Please send payment confirmation to proceed."
  ].join("\n");

  return "https://wa.me/2347066618110?text=" + encodeURIComponent(message);
}`,
      impactTitle: "Same-Day Feedback on UX Friction Points",
      impactDesc: "Allowed testing real customer ordering behavior before committing to native app store submissions, increasing order completion by 34%.",
      impactStats: [
        { label: "Time to Prototype", val: "3.5 Hours" },
        { label: "Conversion Lift", val: "+34%" },
        { label: "Drop-off Rate", val: "Near Zero" }
      ],
      simLogs: [
        "> Generating dynamic WhatsApp direct message URI...",
        "> Validating character encoding and international dial codes (+234)...",
        "> Testing deep-link redirection across iOS Safari and Android Chrome...",
        "> Emulating order payload reception on merchant terminal...",
        "> Flow verification: Seamless payload transfer [PASS]"
      ]
    },
    {
      stepNum: "05",
      name: "Testing",
      title: "05 / Stress-Testing & Security Audits",
      desc: "Attacking data boundaries, checking edge function concurrency, false-alarm race conditions, and cryptographic signature validations.",
      tags: ["Concurrency Tests", "Edge Cases", "Security Audit", "Vitest"],
      caseLabel: "Real-World Case: Zenca False-Alarm Cancellation Race Condition",
      prompt: "Simulate a false-alarm cancellation wave in Zenca where an incident is cancelled within 1.2 seconds of trigger, while 10 responder notifications are in flight. Verify no dangling WebSocket channels or duplicate sirens remain active.",
      outputLang: "TYPESCRIPT / VITEST",
      outputCode: `describe('Zenca Incident Cancellation Race Condition', () => {
  it('should revoke sirens if incident cancelled within 1500ms', async () => {
    const incident = await createTestIncident({ userId: 'victim-01' });
    
    // Fire concurrent cancellation while alerts are being dispatched
    const [dispatchResult, cancelResult] = await Promise.all([
      dispatchProximityAlerts(incident.id),
      new Promise(res => setTimeout(async () => {
        res(await cancelIncident(incident.id, 'false_alarm'));
      }, 250))
    ]);

    const activeAlerts = await getActiveSirens(incident.id);
    expect(activeAlerts.length).toBe(0);
    
    const auditLog = await getIncidentAudit(incident.id);
    expect(auditLog.events).toContain('CANCEL_PROCESSED_PRIOR_TO_CONFIRMATION');
  });
});`,
      impactTitle: "Zero Unwanted Siren Triggers in Edge Scenarios",
      impactDesc: "Proved that rapid cancellation interrupts push notification queues cleanly, preventing false alarms and battery drain on responder phones.",
      impactStats: [
        { label: "Edge Cases Tested", val: "48 Scenarios" },
        { label: "Race Conditions", val: "0 Unhandled" },
        { label: "Suppression Rate", val: "99.9%" }
      ],
      simLogs: [
        "> Running concurrency test harness: 50 virtual responders...",
        "> Triggering incident #INC-9482 at t = 0ms...",
        "> Dispatching cancellation token at t = 250ms...",
        "> Intercepting notification stream before broadcast lock...",
        "> Result: All 50 sirens successfully suppressed. Zero leak [PASS]"
      ]
    },
    {
      stepNum: "06",
      name: "Agentic Ops",
      title: "06 / Autonomous Agentic Pipelines",
      desc: "Automating repetitive workflows: test generation, PR reviews, documentation updates, and schema migration verifications.",
      tags: ["Custom Agents", "Workflow CI/CD", "Automated QA", "GitHub Actions"],
      caseLabel: "Real-World Case: Automated Schema Migration Guard",
      prompt: "Compile migration verification agent that compares incoming PR Postgres schema alterations against live Supabase staging database, checks for destructive DROP/ALTER column actions, and posts a risk matrix comment on GitHub.",
      outputLang: "YAML / GITHUB ACTIONS",
      outputCode: `name: Schema Migration Safety Bot
on:
  pull_request:
    paths:
      - 'supabase/migrations/**'

jobs:
  verify_schema:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Schema Guard Agent
        run: |
          python scripts/schema_risk_analyzer.py \\
            --diff $(git diff origin/main...HEAD -- supabase/migrations/) \\
            --output-mode github-pr-comment
        env:
          GITHUB_TOKEN: secrets.GITHUB_TOKEN`,
      impactTitle: "Zero Unintended Breaking Changes in Production",
      impactDesc: "Pre-deployment validation bot flags unindexed foreign keys and locks before any database migration touches production customer data.",
      impactStats: [
        { label: "PRs Verified", val: "100% Automated" },
        { label: "Breaking Outages", val: "0 in 18 Months" },
        { label: "Review Speed", val: "Immediate (< 45s)" }
      ],
      simLogs: [
        "> Agent activated: Inspecting migration SQL diff...",
        "> Checking for table locks: 0 destructive operations detected.",
        "> Checking foreign key constraints: Index validated on user_id.",
        "> Generating risk matrix: Low Risk [Score 0/100].",
        "> Pull Request safety check: Approved [PASS]"
      ]
    }
  ];

  // Motion Station Tool Details
  const motionStationsData = {
    github: {
      title: "GitHub Workbench Station",
      desc: "Continuous integration, automated security scanning, branch protection policies, and autonomous pull-request review bots for zero-regression deployments.",
      metric: "Integration: Actions & Webhooks",
      phaseIndex: 5
    },
    claude: {
      title: "Claude 3.7 Research Station",
      desc: "Deep technical synthesis, architectural trade-off evaluations, mathematical modeling, and documentation parsing before writing application code.",
      metric: "Role: Deep Research & Planning",
      phaseIndex: 0
    },
    cursor: {
      title: "Cursor IDE Accelerator",
      desc: "Multi-file context indexing, real-time code generation, refactoring, and strict TypeScript verification across full-stack repositories.",
      metric: "Role: Implementation Multiplier",
      phaseIndex: 2
    },
    figma: {
      title: "Figma Design & Token System",
      desc: "Translating brand geometry, typography scales, spacing tokens, and component states into clean, reusable web & mobile primitives.",
      metric: "Role: Rapid Prototyping",
      phaseIndex: 3
    },
    supabase: {
      title: "Supabase & PostgreSQL Cloud",
      desc: "Serverless Edge Functions, PostGIS spatial queries, Row Level Security (RLS), real-time WebSockets, and database persistence.",
      metric: "Role: Backend Infrastructure",
      phaseIndex: 1
    }
  };

  // UI Elements
  let currentStepIndex = 0;
  let activeTab = 'prompt'; // 'prompt', 'output', 'impact'
  let isAutoCycling = false;
  let autoCycleTimer = null;

  const stepPills = document.querySelectorAll('.step-pill');
  const stepDetailTitle = document.getElementById('stepDetailTitle');
  const stepDetailDesc = document.getElementById('stepDetailDesc');
  const stepDetailTags = document.getElementById('stepDetailTags');
  const stepCaseLabel = document.getElementById('stepCaseLabel');
  const stepDetailPrompt = document.getElementById('stepDetailPrompt');
  const stepOutputCode = document.getElementById('stepOutputCode');
  const stepOutputLang = document.getElementById('stepOutputLang');
  const stepImpactTitle = document.getElementById('stepImpactTitle');
  const stepImpactDesc = document.getElementById('stepImpactDesc');
  const stepImpactStats = document.getElementById('stepImpactStats');
  const aiSimConsole = document.getElementById('aiSimConsole');
  const aiCurrentStepNum = document.getElementById('aiCurrentStepNum');
  const aiCycleBtn = document.getElementById('aiCycleBtn');
  const aiCycleIcon = document.getElementById('aiCycleIcon');
  const aiCycleText = document.getElementById('aiCycleText');
  const aiStatusHint = document.getElementById('aiStatusHint');

  const tabPromptView = document.getElementById('tabPromptView');
  const tabOutputView = document.getElementById('tabOutputView');
  const tabImpactView = document.getElementById('tabImpactView');
  const stepTabBtns = document.querySelectorAll('.step-tab-btn');

  function renderStep(idx) {
    currentStepIndex = idx;
    const step = aiSteps[idx];
    if (!step) return;

    if (aiCurrentStepNum) aiCurrentStepNum.textContent = step.stepNum;

    // Update Pills
    stepPills.forEach((pill, i) => {
      const active = (i === idx);
      pill.classList.toggle('active', active);
      pill.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    // Update Info
    if (stepDetailTitle) stepDetailTitle.textContent = step.title;
    if (stepDetailDesc) stepDetailDesc.textContent = step.desc;

    // Tags
    if (stepDetailTags) {
      stepDetailTags.innerHTML = '';
      step.tags.forEach(t => {
        const span = document.createElement('span');
        span.textContent = t;
        stepDetailTags.appendChild(span);
      });
    }

    // Prompt Tab
    if (stepCaseLabel) stepCaseLabel.textContent = step.caseLabel;
    if (stepDetailPrompt) stepDetailPrompt.textContent = `"${step.prompt}"`;

    // Output Tab
    if (stepOutputLang) stepOutputLang.textContent = step.outputLang || "PRODUCTION CODE ARTIFACT";
    if (stepOutputCode) stepOutputCode.textContent = step.outputCode;

    // Impact Tab
    if (stepImpactTitle) stepImpactTitle.textContent = step.impactTitle;
    if (stepImpactDesc) stepImpactDesc.textContent = step.impactDesc;
    if (stepImpactStats) {
      stepImpactStats.innerHTML = '';
      step.impactStats.forEach(stat => {
        const div = document.createElement('div');
        div.className = 'impact-metric-pill';
        div.innerHTML = `<span class="impact-metric-val">${stat.val}</span><span class="impact-metric-label">${stat.label}</span>`;
        stepImpactStats.appendChild(div);
      });
    }

    // Update Tab Views Display
    switchTab(activeTab);

    // Console preview line
    if (aiSimConsole && !aiSimConsole.classList.contains('streaming')) {
      aiSimConsole.innerHTML = `<div class="console-line dim">> Stage ${step.stepNum} loaded: ${step.title}. Click "Run Stage Simulation" to test.</div>`;
    }
  }

  function switchTab(tabKey) {
    activeTab = tabKey;
    stepTabBtns.forEach(b => {
      const isMatch = (b.getAttribute('data-tab') === tabKey);
      b.classList.toggle('active', isMatch);
      b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });

    if (tabPromptView) tabPromptView.style.display = (tabKey === 'prompt') ? 'block' : 'none';
    if (tabOutputView) tabOutputView.style.display = (tabKey === 'output') ? 'block' : 'none';
    if (tabImpactView) tabImpactView.style.display = (tabKey === 'impact') ? 'block' : 'none';
  }

  // Pill click handlers (using e.currentTarget so clicks on spans bubble safely)
  stepPills.forEach(pill => {
    pill.addEventListener('click', function(e) {
      if (isAutoCycling) stopAutoCycle();
      const targetPill = e.currentTarget || this;
      const idx = parseInt(targetPill.getAttribute('data-step'), 10);
      renderStep(idx);
    });
  });

  // Tab switcher
  stepTabBtns.forEach(btn => {
    btn.addEventListener('click', function(e) {
      const targetBtn = e.currentTarget || this;
      const tab = targetBtn.getAttribute('data-tab');
      switchTab(tab);
    });
  });

  // Copy Prompt Button
  const copyAiPromptBtn = document.getElementById('copyAiPromptBtn');
  if (copyAiPromptBtn) {
    copyAiPromptBtn.addEventListener('click', () => {
      const step = aiSteps[currentStepIndex];
      if (!step) return;
      navigator.clipboard.writeText(step.prompt).then(() => {
        showToast(`Copied Phase ${step.stepNum} prompt to clipboard`);
        const orig = copyAiPromptBtn.textContent;
        copyAiPromptBtn.textContent = 'Copied!';
        setTimeout(() => { copyAiPromptBtn.textContent = orig; }, 2000);
      });
    });
  }

  // Copy Generated Code Button
  const copyOutputCodeBtn = document.getElementById('copyOutputCodeBtn');
  if (copyOutputCodeBtn) {
    copyOutputCodeBtn.addEventListener('click', () => {
      const step = aiSteps[currentStepIndex];
      if (!step) return;
      navigator.clipboard.writeText(step.outputCode).then(() => {
        showToast(`Copied Phase ${step.stepNum} code output to clipboard`);
        const orig = copyOutputCodeBtn.textContent;
        copyOutputCodeBtn.textContent = 'Copied!';
        setTimeout(() => { copyOutputCodeBtn.textContent = orig; }, 2000);
      });
    });
  }

  // Run Stage Simulation Button
  const runAiSimBtn = document.getElementById('runAiSimBtn');
  let simTimeout = null;

  function runSimulation(stepIndex) {
    const step = aiSteps[stepIndex];
    if (!step || !aiSimConsole) return;

    aiSimConsole.classList.add('active', 'streaming');
    aiSimConsole.innerHTML = '';

    if (runAiSimBtn) {
      runAiSimBtn.textContent = 'Simulating...';
      runAiSimBtn.disabled = true;
    }

    const logs = step.simLogs;
    let logIdx = 0;

    function streamNextLog() {
      if (logIdx < logs.length) {
        const line = document.createElement('div');
        line.className = 'console-line';
        if (logIdx === logs.length - 1) {
          line.classList.add('success');
        } else if (logIdx === 0) {
          line.classList.add('dim');
        }
        line.textContent = logs[logIdx];
        aiSimConsole.appendChild(line);
        aiSimConsole.scrollTop = aiSimConsole.scrollHeight;
        logIdx++;
        simTimeout = setTimeout(streamNextLog, 450);
      } else {
        aiSimConsole.classList.remove('streaming');
        if (runAiSimBtn) {
          runAiSimBtn.textContent = 'Run Stage Simulation';
          runAiSimBtn.disabled = false;
        }
      }
    }

    streamNextLog();
  }

  if (runAiSimBtn) {
    runAiSimBtn.addEventListener('click', () => {
      if (simTimeout) clearTimeout(simTimeout);
      runSimulation(currentStepIndex);
    });
  }

  // Auto-Cycle Loop
  function startAutoCycle() {
    isAutoCycling = true;
    if (aiCycleBtn) {
      aiCycleBtn.classList.add('playing');
      if (aiCycleIcon) aiCycleIcon.textContent = 'Pause';
      if (aiCycleText) aiCycleText.textContent = 'Pause Pipeline';
    }
    if (aiStatusHint) aiStatusHint.textContent = 'Auto-running pipeline loop...';

    runSimulation(currentStepIndex);

    autoCycleTimer = setInterval(() => {
      let next = (currentStepIndex + 1) % aiSteps.length;
      renderStep(next);
      runSimulation(next);
    }, 3800);
  }

  function stopAutoCycle() {
    isAutoCycling = false;
    if (autoCycleTimer) clearInterval(autoCycleTimer);
    if (aiCycleBtn) {
      aiCycleBtn.classList.remove('playing');
      if (aiCycleIcon) aiCycleIcon.textContent = 'Play';
      if (aiCycleText) aiCycleText.textContent = 'Auto-Run Pipeline';
    }
    if (aiStatusHint) aiStatusHint.textContent = 'Interactive Mode · Select any stage';
  }

  if (aiCycleBtn) {
    aiCycleBtn.addEventListener('click', () => {
      if (isAutoCycling) {
        stopAutoCycle();
      } else {
        startAutoCycle();
      }
    });
  }

  // ─── Motion Station Workbench Inspection Drawer ───
  const motionStationBtns = document.querySelectorAll('.motion-station');
  const stationDetailBox = document.getElementById('stationDetailBox');
  const stationTitle = document.getElementById('stationTitle');
  const stationDesc = document.getElementById('stationDesc');
  const stationMetric = document.getElementById('stationMetric');
  const stationJumpBtn = document.getElementById('stationJumpBtn');
  const closeStationBtn = document.getElementById('closeStationBtn');

  let activeStationKey = 'github';

  function openStation(stationKey) {
    const data = motionStationsData[stationKey];
    if (!data || !stationDetailBox) return;

    activeStationKey = stationKey;
    motionStationBtns.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-station') === stationKey);
    });

    if (stationTitle) stationTitle.textContent = data.title;
    if (stationDesc) stationDesc.textContent = data.desc;
    if (stationMetric) stationMetric.textContent = data.metric;
    if (stationJumpBtn) {
      stationJumpBtn.textContent = `Jump to Phase 0${data.phaseIndex + 1}`;
      stationJumpBtn.onclick = () => {
        if (isAutoCycling) stopAutoCycle();
        renderStep(data.phaseIndex);
        stationDetailBox.classList.remove('open');
        const card = document.getElementById('stepDetailCard');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
    }

    stationDetailBox.classList.add('open');
  }

  motionStationBtns.forEach(btn => {
    btn.addEventListener('click', function(e) {
      const targetBtn = e.currentTarget || this;
      const station = targetBtn.getAttribute('data-station');
      openStation(station);
    });
  });

  if (closeStationBtn && stationDetailBox) {
    closeStationBtn.addEventListener('click', () => {
      stationDetailBox.classList.remove('open');
      motionStationBtns.forEach(b => b.classList.remove('active'));
    });
  }

  // Initialize step 0 & prompt tab
  renderStep(0);
  switchTab('prompt');

  // ─── Contact Hub WhatsApp Message Customizer ───
  const topicBtns = document.querySelectorAll('.topic-btn');
  const whatsappLink = document.getElementById('whatsappLink');

  const messages = {
    'co-founding': "Hi Babs, I reviewed your portfolio and would love to discuss a Technical Co-Founding opportunity.",
    'mql5': "Hi Babs, I'm interested in building or optimizing an MQL5 quantitative trading system for MetaTrader 5.",
    'fullstack': "Hi Babs, I have a full-stack system project and would love to discuss architecture and implementation."
  };

  topicBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      topicBtns.forEach(b => b.classList.remove('selected'));
      this.classList.add('selected');
      const topic = this.getAttribute('data-topic');
      const text = encodeURIComponent(messages[topic] || messages['co-founding']);
      if (whatsappLink) {
        whatsappLink.href = `https://wa.me/2347066618110?text=${text}`;
      }
    });
  });

})();

  console.log("MOCK DOM EXECUTION: 100% SUCCESS! Zero runtime errors!");
} catch (err) {
  console.error("MOCK DOM EXECUTION ERROR:", err);
}
