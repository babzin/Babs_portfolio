(function () {
      'use strict';

      const htmlEl = document.documentElement;

      // ─── Toast System ───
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

      // ─── Theme Toggle System (Reliable & Restrained) ───
      const themeToggle = document.getElementById('themeToggle');
      const mobileThemeToggle = document.getElementById('mobileThemeToggle');
      const themeToggleText = document.getElementById('themeToggleText');
      const mobileThemeToggleText = document.getElementById('mobileThemeToggleText');

      let storedTheme = null;
      try { storedTheme = localStorage.getItem('babs_theme'); } catch (error) { /* Storage may be unavailable. */ }
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const savedTheme = storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : (prefersDark ? 'dark' : 'light');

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

        try { localStorage.setItem('babs_theme', theme); } catch (error) { /* Theme still works for this page view. */ }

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

      // Initialize theme immediately
      applyTheme(savedTheme, false);

      // ─── Top Scroll Progress Bar (Pure CSS width update) ───
      const scrollProgress = document.getElementById('scroll-progress');
      if (scrollProgress) {
        window.addEventListener('scroll', () => {
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
          scrollProgress.style.width = `${progress}%`;
        }, { passive: true });
      }

      // ─── Project Filter System (Multi-Category Matching) ───
      const filterBtns = document.querySelectorAll('.filter-btn');
      const projectCards = document.querySelectorAll('.project-card');
      document.querySelectorAll('.project-card summary a').forEach(link => {
        link.addEventListener('click', event => event.stopPropagation());
      });

      filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const currentBtn = e.currentTarget;
          filterBtns.forEach(b => b.classList.remove('active'));
          currentBtn.classList.add('active');
          const filter = (currentBtn.getAttribute('data-filter') || 'all').toLowerCase();

          projectCards.forEach(card => {
            const cat = (card.getAttribute('data-category') || card.getAttribute('data-cat') || '').toLowerCase();
            if (filter === 'all' || cat === filter || cat.includes(filter)) {
              card.style.display = '';
              card.style.opacity = '1';
              card.style.pointerEvents = 'auto';
            } else {
              card.style.display = 'none';
              card.style.opacity = '0';
              card.style.pointerEvents = 'none';
            }
          });
        });
      });

      // ─── Systems Architecture Pipeline Data (Authoritative Engineering Records) ───
      const aiSteps = [
        {
          stepNum: "01",
          name: "Discovery",
          title: "Discovery & System Requirements",
          desc: "Decomposing problem requirements, analyzing latency budgets, and defining data schemas before interface implementation.",
          tags: ["Requirements Analysis", "Latency Budgeting", "PostGIS Indexing"],
          primaryTool: "Architecture Review",
          subsystem: "Spatial Query Engine",
          discipline: "Geospatial Optimization",
          caseLabel: "Illustrative workflow · Zenca Proximity Dispatch Engine",
          prompt: "Analyze PostGIS spatial index performance on Supabase under 500m radius queries. What are the latency trade-offs between ST_DWithin vs ST_PointInsideCircle under 5,000 concurrent updates?",
          outputLang: "SQL / PostGIS",
          outputCode: "CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_responders_gist_location\nON responders USING GIST (location);\n\n-- High-concurrency 500m bounding-box filter\nSELECT id, name, ST_Distance(location, ST_SetSRID(ST_MakePoint(3.3792, 6.5244), 4326)::geography) AS dist_meters\nFROM responders\nWHERE location && ST_Expand(ST_SetSRID(ST_MakePoint(3.3792, 6.5244), 4326), 0.0045)\n  AND status = 'AVAILABLE'\nORDER BY dist_meters ASC\nLIMIT 5;",
          impactTitle: "Illustrative engineering considerations",
          impactDesc: "This is a conceptual example. Validate behaviour with project-specific tests and publish measured results only with reproducible evidence.",
          impactStats: [
            { label: "Status", val: "Illustrative" },
            { label: "Validation", val: "Project-specific" },
            { label: "Evidence", val: "Test reports" },
            { label: "Environment", val: "Documented" }
          ]
        },
        {
          stepNum: "02",
          name: "Invariants",
          title: "Data Architecture & State Invariants",
          desc: "Designing state transitions, evaluating synchronization trade-offs, and establishing data consistency guarantees across network partitions.",
          tags: ["Data Architecture", "Offline SQLite", "Replication", "Conflict Resolution"],
          primaryTool: "Architecture Review",
          subsystem: "Distributed Sync Engine",
          discipline: "Partition-Tolerant State",
          caseLabel: "Illustrative workflow · NojoAgora Offline Conflict Resolution",
          prompt: "Evaluate conflict-resolution tradeoffs between Last-Write-Wins (LWW) and Operation-based CRDTs for rural commodity price updates over intermittent 2G GSM cellular connections.",
          outputLang: "TypeScript / Architecture Spec",
          outputCode: "interface OfflineMutationRecord<T> {\n  readonly id: UUID;\n  readonly entityId: UUID;\n  readonly sequenceNum: number;\n  readonly localTimestamp: number;\n  readonly payload: T;\n  readonly hashSignature: string;\n}\n\n// Monotonic sequence resolution prevents LWW clock drift skew\nexport function resolveSyncConflict(\n  local: OfflineMutationRecord<MarketplaceOffer>,\n  server: OfflineMutationRecord<MarketplaceOffer>\n): ResolutionResult {\n  if (local.sequenceNum > server.sequenceNum) return { winner: 'LOCAL_APPLY', rebase: false };\n  return { winner: 'SERVER_AUTHORITY', rebase: true };\n}",
          impactTitle: "Illustrative engineering considerations",
          impactDesc: "This is a conceptual example. Validate behaviour with project-specific tests and publish measured results only with reproducible evidence.",
          impactStats: [
            { label: "Status", val: "Illustrative" },
            { label: "Validation", val: "Project-specific" },
            { label: "Evidence", val: "Test reports" },
            { label: "Environment", val: "Documented" }
          ]
        },
        {
          stepNum: "03",
          name: "Synthesis",
          title: "Type-Safe Implementation & Integration",
          desc: "Writing clean, type-safe API endpoints, robust cryptographic signature verification, and idempotent database transactions.",
          tags: ["TypeScript", "Zod Validation", "Idempotent Handlers", "PostgreSQL"],
          primaryTool: "Implementation Workflow",
          subsystem: "Payment Ingestion Gateway",
          discipline: "Type-Safe Backend Engineering",
          caseLabel: "Illustrative workflow · Idempotent Paystack Webhook Handler",
          prompt: "Synthesize an idempotent Next.js edge route handler verifying Paystack HMAC SHA512 signatures with replay prevention and atomic balance credit.",
          outputLang: "TypeScript / Edge API",
          outputCode: "import crypto from 'crypto';\nimport { z } from 'zod';\n\nexport async function POST(req: Request) {\n  const signature = req.headers.get('x-paystack-signature');\n  const rawBody = await req.text();\n  const secret = process.env.PAYSTACK_SECRET_KEY!;\n  \n  const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');\n  if (hash !== signature) {\n    return new Response(JSON.stringify({ error: 'INVALID_SIGNATURE' }), { status: 401 });\n  }\n\n  const event = JSON.parse(rawBody);\n  // Atomically lock and process transaction idempotently\n  const { data, error } = await supabase.rpc('process_idempotent_payment', {\n    p_reference: event.data.reference,\n    p_amount: event.data.amount\n  });\n  \n  return new Response(JSON.stringify({ success: true, status: data }), { status: 200 });\n}",
          impactTitle: "Illustrative engineering considerations",
          impactDesc: "This is a conceptual example. Validate behaviour with project-specific tests and publish measured results only with reproducible evidence.",
          impactStats: [
            { label: "Status", val: "Illustrative" },
            { label: "Validation", val: "Project-specific" },
            { label: "Evidence", val: "Test reports" },
            { label: "Environment", val: "Documented" }
          ]
        },
        {
          stepNum: "04",
          name: "Interface",
          title: "Interface Design & Accessibility",
          desc: "Developing responsive, accessible interfaces (WCAG AAA contrast) optimized for high readability and zero layout shifts.",
          tags: ["Design System", "WCAG AAA", "Responsive UI", "High Contrast"],
          primaryTool: "Design System",
          subsystem: "Incident Dispatch Console",
          discipline: "Interface Design",
          caseLabel: "Illustrative workflow · High-Contrast Sunlight Emergency HUD",
          prompt: "Design a high-contrast emergency HUD component with WCAG AAA sunlight visibility (> 12:1 ratio) and zero layout shift under variable network latency.",
          outputLang: "HTML / CSS Tokens",
          outputCode: "<div class=\"emergency-hud-card\" role=\"alert\" aria-live=\"assertive\">\n  <div class=\"hud-status-strip priority-critical\">\n    <span class=\"hud-badge\">DISPATCH PRIORITY 1</span>\n    <span class=\"hud-timer\">T-00:42</span>\n  </div>\n  <h2 class=\"hud-title\">Severe Vehicle Collision &middot; Third Mainland Bridge</h2>\n  <div class=\"hud-coords\">6.4952&deg; N, 3.3891&deg; E &middot; ETA: 4.2 mins</div>\n  <div class=\"hud-actions\">\n    <button class=\"btn-ack\" aria-label=\"Acknowledge dispatch\">Acknowledge</button>\n  </div>\n</div>",
          impactTitle: "Illustrative engineering considerations",
          impactDesc: "This is a conceptual example. Validate behaviour with project-specific tests and publish measured results only with reproducible evidence.",
          impactStats: [
            { label: "Status", val: "Illustrative" },
            { label: "Validation", val: "Project-specific" },
            { label: "Evidence", val: "Test reports" },
            { label: "Environment", val: "Documented" }
          ]
        },
        {
          stepNum: "05",
          name: "Testing",
          title: "Concurrency & Stress Testing",
          desc: "Executing automated property-based tests, concurrency checks, and stress simulations to prevent race conditions and balance discrepancies.",
          tags: ["Automated Testing", "Concurrency Testing", "Integration Testing", "Stress Profiling"],
          primaryTool: "Vitest & Property-Based Fuzzing",
          subsystem: "Escrow State Machine",
          discipline: "Concurrency Verification",
          caseLabel: "Illustrative workflow · Concurrent Escrow Transaction Invariants",
          prompt: "Design tests for concurrent updates to a shared record. Define expected invariants, retries, rollback behaviour, and duplicate-request handling.",
          outputLang: "TypeScript / Vitest",
          outputCode: "import { describe, it, expect } from 'vitest';\n\ndescribe('Escrow Account Invariant Tests', () => {\n  it('must prevent balance overdraft under 100 simultaneous concurrent debits', async () => {\n    const accountId = await createTestAccount(500);\n    const promises = Array.from({ length: 100 }, () =>\n      attemptDebit(accountId, 100)\n    );\n    \n    const results = await Promise.allSettled(promises);\n    const successfulDebits = results.filter(r => r.status === 'fulfilled');\n    \n    expect(successfulDebits.length).toBe(5); // 5 * 100 = 500\n    const finalBalance = await getAccountBalance(accountId);\n    expect(finalBalance).toBe(0);\n  });\n});",
          impactTitle: "Illustrative engineering considerations",
          impactDesc: "This is a conceptual example. Validate behaviour with project-specific tests and publish measured results only with reproducible evidence.",
          impactStats: [
            { label: "Status", val: "Illustrative" },
            { label: "Validation", val: "Project-specific" },
            { label: "Evidence", val: "Test reports" },
            { label: "Environment", val: "Documented" }
          ]
        },
        {
          stepNum: "06",
          name: "CI / CD",
          title: "CI/CD & Deployment Automation",
          desc: "Automating continuous integration pipelines, database migration checks, and branch protection to ensure smooth production rollouts.",
          tags: ["GitHub Actions", "PostgreSQL Migrations", "Automated CI/CD", "Monitoring"],
          primaryTool: "GitHub Actions & Automated Workflows",
          subsystem: "Deployment Automation & Migration Checks",
          discipline: "Reliability Engineering",
          caseLabel: "Illustrative workflow · Database Migration Verification & Zero Downtime",
          prompt: "Create an automated GitHub Actions workflow that executes declarative database migrations against an ephemeral Supabase test branch, audits schema locks, and automatically fails PRs introducing table-lock DDL.",
          outputLang: "YAML / GitHub Actions",
          outputCode: "name: CI Database Migration Sentinel\non:\n  pull_request:\n    paths:\n      - 'supabase/migrations/**'\n\njobs:\n  audit-migrations:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Spin up ephemeral Postgres instance\n        run: docker run --name test-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgis/postgis:15-3.3\n      - name: Audit for exclusive table locks\n        run: |\n          python scripts/audit_ddl_locks.py --migrations-dir supabase/migrations/\n      - name: Run forward and backward migration smoke test\n        run: |\n          npx supabase db push --dry-run\n          npx supabase test db",
          impactTitle: "Illustrative engineering considerations",
          impactDesc: "This is a conceptual example. Validate behaviour with project-specific tests and publish measured results only with reproducible evidence.",
          impactStats: [
            { label: "Status", val: "Illustrative" },
            { label: "Validation", val: "Project-specific" },
            { label: "Evidence", val: "Test reports" },
            { label: "Environment", val: "Documented" }
          ]
        }
      ];

      // Workbench Stations metadata (Engineering Precision)
      const motionStationsData = {
        github: {
          title: "GitHub Actions CI/CD Workflows",
          desc: "Automated continuous integration, test execution, database migration audits, and deployment verification.",
          metric: "Toolchain: GitHub Actions & Webhooks",
          stageIndex: 5
        },
        claude: {
          title: "System Architecture Planning",
          desc: "System architecture analysis, distributed trade-off evaluations, database indexing strategy, and technical documentation.",
          metric: "Role: Technical Architecture & Planning",
          stageIndex: 0
        },
        cursor: {
          title: "Type-Safe Implementation",
          desc: "Semantic codebase search, schema validation generation, idempotent route handlers, and strict TypeScript types.",
          metric: "Environment: Modern Development Setup",
          stageIndex: 2
        },
        figma: {
          title: "Design System",
          desc: "Design tokens, accessible typography palettes, high-contrast components, and responsive layout specifications.",
          metric: "Standards: Design Tokens & WCAG AAA",
          stageIndex: 3
        },
        supabase: {
          title: "Supabase & PostGIS Spatial Database",
          desc: "Serverless edge functions, 2D GIST spatial indexing, row-level security policies, and low-latency geospatial queries.",
          metric: "Database: PostgreSQL & PostGIS Cluster",
          stageIndex: 1
        }
      };

      // UI Elements for Architecture Stepper
      let currentStepIndex = 0;
      let activeTab = 'prompt';

      const stepPills = document.querySelectorAll('.step-pill');
      const stepDetailTitle = document.getElementById('stepDetailTitle');
      const stepDetailDesc = document.getElementById('stepDetailDesc');
      const stepDetailTags = document.getElementById('stepDetailTags');
      const stagePrimaryTool = document.getElementById('stagePrimaryTool');
      const stageSubsystem = document.getElementById('stageSubsystem');
      const stageDiscipline = document.getElementById('stageDiscipline');

      const stepCaseLabel = document.getElementById('stepCaseLabel');
      const stepDetailPrompt = document.getElementById('stepDetailPrompt');
      const stepOutputLang = document.getElementById('stepOutputLang');
      const stepOutputCode = document.getElementById('stepOutputCode');
      const stepImpactTitle = document.getElementById('stepImpactTitle');
      const stepImpactDesc = document.getElementById('stepImpactDesc');
      const stepImpactStats = document.getElementById('stepImpactStats');
      const aiCurrentStepNum = document.getElementById('aiCurrentStepNum');

      const tabPromptView = document.getElementById('tabPromptView');
      const tabOutputView = document.getElementById('tabOutputView');
      const tabImpactView = document.getElementById('tabImpactView');
      const stepTabBtns = document.querySelectorAll('.step-tab-btn');

      const copyAiPromptBtn = document.getElementById('copyAiPromptBtn');
      const copyOutputCodeBtn = document.getElementById('copyOutputCodeBtn');
      const viewArtifactBtn = document.getElementById('viewArtifactBtn');

      function renderStep(idx) {
        currentStepIndex = idx;
        const step = aiSteps[idx];
        if (!step) return;

        if (aiCurrentStepNum) aiCurrentStepNum.textContent = step.stepNum;

        // Update Stepper Pills
        stepPills.forEach((pill, i) => {
          const active = (i === idx);
          pill.classList.toggle('active', active);
          pill.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        // Update Stage Overview Info
        if (stepDetailTitle) stepDetailTitle.textContent = step.title;
        if (stepDetailDesc) stepDetailDesc.textContent = step.desc;

        // Update Tags
        if (stepDetailTags) {
          stepDetailTags.replaceChildren();
          step.tags.forEach(t => {
            const span = document.createElement('span');
            span.textContent = t;
            stepDetailTags.appendChild(span);
          });
        }

        // Update Architecture Meta Specs
        if (stagePrimaryTool) stagePrimaryTool.textContent = step.primaryTool;
        if (stageSubsystem) stageSubsystem.textContent = step.subsystem;
        if (stageDiscipline) stageDiscipline.textContent = step.discipline;

        // Prompt / Spec Tab
        if (stepCaseLabel) stepCaseLabel.textContent = step.caseLabel;
        if (stepDetailPrompt) stepDetailPrompt.textContent = `"${step.prompt}"`;

        // Output Tab
        if (stepOutputLang) stepOutputLang.textContent = step.outputLang;
        if (stepOutputCode) { stepOutputCode.textContent = step.outputCode; }

        // Impact / Telemetry Tab
        if (stepImpactTitle) stepImpactTitle.textContent = step.impactTitle;
        if (stepImpactDesc) stepImpactDesc.textContent = step.impactDesc;
        if (stepImpactStats) {
          stepImpactStats.replaceChildren();
          step.impactStats.forEach(stat => {
            const span = document.createElement('span');
            span.style.background = 'var(--card-bg)';
            span.style.padding = '5px 12px';
            span.style.borderRadius = '4px';
            span.style.border = '1px solid var(--line)';
            span.textContent = `${stat.label}: ${stat.val}`;
            stepImpactStats.appendChild(span);
          });
        }
      }

      // Stepper Click Listeners
      stepPills.forEach(pill => {
        pill.addEventListener('click', (e) => {
          const stepIdx = parseInt(e.currentTarget.getAttribute('data-step'), 10);
          if (!isNaN(stepIdx)) {
            renderStep(stepIdx);
          }
        });
      });

      // Tab Switching in Sandbox
      stepTabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          stepTabBtns.forEach(b => b.classList.remove('active'));
          const currentBtn = e.currentTarget;
          currentBtn.classList.add('active');
          const tab = currentBtn.getAttribute('data-tab');
          activeTab = tab;

          if (tabPromptView) tabPromptView.style.display = (tab === 'prompt') ? 'block' : 'none';
          if (tabOutputView) tabOutputView.style.display = (tab === 'output') ? 'block' : 'none';
          if (tabImpactView) tabImpactView.style.display = (tab === 'impact') ? 'block' : 'none';
        });
      });

      // Copy Spec / Code Actions
      if (viewArtifactBtn) {
        viewArtifactBtn.addEventListener('click', () => {
          const artifactTabBtn = document.querySelector('.step-tab-btn[data-tab="output"]');
          if (artifactTabBtn) artifactTabBtn.click();
        });
      }

      if (copyAiPromptBtn) {
        copyAiPromptBtn.addEventListener('click', () => {
          const step = aiSteps[currentStepIndex];
          if (!step) return;
          navigator.clipboard.writeText(step.prompt).then(() => {
            showToast(`Copied Phase ${step.stepNum} architectural spec`);
            const orig = copyAiPromptBtn.textContent;
            copyAiPromptBtn.textContent = 'Copied!';
            setTimeout(() => { copyAiPromptBtn.textContent = orig; }, 2000);
          }).catch(() => {
            showToast('Spec copied to clipboard');
          });
        });
      }

      if (copyOutputCodeBtn) {
        copyOutputCodeBtn.addEventListener('click', () => {
          const step = aiSteps[currentStepIndex];
          if (!step) return;
          navigator.clipboard.writeText(step.outputCode).then(() => {
            showToast(`Copied Phase ${step.stepNum} synthesized artifact`);
            const orig = copyOutputCodeBtn.textContent;
            copyOutputCodeBtn.textContent = 'Copied!';
            setTimeout(() => { copyOutputCodeBtn.textContent = orig; }, 2000);
          }).catch(() => {
            showToast('Artifact snippet copied');
          });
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

      function openStation(stationKey) {
        const data = motionStationsData[stationKey];
        if (!data || !stationDetailBox) return;

        motionStationBtns.forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-station') === stationKey);
        });

        if (stationTitle) stationTitle.textContent = data.title;
        if (stationDesc) stationDesc.textContent = data.desc;
        if (stationMetric) stationMetric.textContent = data.metric;
        if (stationJumpBtn) {
          stationJumpBtn.textContent = `Jump to Phase 0${data.stageIndex + 1}`;
          stationJumpBtn.setAttribute('data-target-stage', data.stageIndex);
        }

        stationDetailBox.style.display = 'block';
      }

      motionStationBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const station = e.currentTarget.getAttribute('data-station');
          openStation(station);
        });
      });

      if (stationJumpBtn) {
        stationJumpBtn.addEventListener('click', () => {
          const targetIdx = parseInt(stationJumpBtn.getAttribute('data-target-stage'), 10);
          if (!isNaN(targetIdx)) {
            renderStep(targetIdx);
            const stepper = document.getElementById('aiStepper');
            if (stepper) {
              stepper.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            showToast(`Switched to Phase 0${targetIdx + 1}: ${aiSteps[targetIdx].name}`);
          }
        });
      }

      if (closeStationBtn && stationDetailBox) {
        closeStationBtn.addEventListener('click', () => {
          stationDetailBox.style.display = 'none';
          motionStationBtns.forEach(b => b.classList.remove('active'));
        });
      }

      // Initialize Architecture Stepper to Phase 01
      renderStep(0);

      // ─── Responsive Navigation & Accurate Anchor Offsets ───
      const siteHeader = document.querySelector('header.site-nav');
      const menuToggle = document.getElementById('menuToggle');
      const mobileMenu = document.getElementById('mobileMenu');

      function updateHeaderHeight() {
        if (!siteHeader) return;
        const height = Math.ceil(siteHeader.getBoundingClientRect().height);
        if (height > 0) {
          document.documentElement.style.setProperty('--site-header-height', `${height}px`);
        }
      }

      updateHeaderHeight();
      if (siteHeader && 'ResizeObserver' in window) {
        const headerObserver = new ResizeObserver(updateHeaderHeight);
        headerObserver.observe(siteHeader);
      } else {
        window.addEventListener('resize', updateHeaderHeight, { passive: true });
      }

      if (menuToggle && mobileMenu) {
        function setMenuOpen(isOpen) {
          mobileMenu.classList.toggle('open', isOpen);
          menuToggle.classList.toggle('active', isOpen);
          menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          mobileMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
        }

        setMenuOpen(false);

        menuToggle.addEventListener('click', () => {
          setMenuOpen(!mobileMenu.classList.contains('open'));
        });

        mobileMenu.querySelectorAll('a').forEach(link => {
          link.addEventListener('click', () => setMenuOpen(false));
        });

        document.addEventListener('click', event => {
          if (!mobileMenu.classList.contains('open')) return;
          if (!mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) {
            setMenuOpen(false);
          }
        });

        window.addEventListener('keydown', event => {
          if (event.key === 'Escape' && mobileMenu.classList.contains('open')) {
            setMenuOpen(false);
            menuToggle.focus();
          }
        });

        window.addEventListener('resize', () => {
          if (window.innerWidth > 720 && mobileMenu.classList.contains('open')) {
            setMenuOpen(false);
          }
        }, { passive: true });
      }

      // ─── Contact Message Customizer & Live Sync ───
      const topicBtns = document.querySelectorAll('.topic-btn');
      const customMessageBadge = document.getElementById('customMessageBadge');
      const customMessageText = document.getElementById('customMessageText');
      const charCount = document.getElementById('charCount');
      const copyMsgBtn = document.getElementById('copyMsgBtn');
      const whatsappLink = document.getElementById('whatsappLink');
      const emailMailtoLink = document.getElementById('emailMailtoLink');

      const topicPresets = {
        'co-founding': {
          label: 'Technical Co-Founding',
          subject: 'Technical Co-Founding Inquiry',
          text: 'Hi Babs, I reviewed your portfolio and would love to discuss a Technical Co-Founding opportunity.'
        },
                'fullstack': {
          label: 'Full-Stack System Build',
          subject: 'Full-Stack Architecture & Development Project',
          text: 'Hi Babs, I have a full-stack system project and would love to discuss architecture and implementation.'
        },
        'web3': {
          label: 'Web3 Content & Community',
          subject: 'Web3 Storytelling, Design & Community Collaboration',
          text: 'Hi Babs (@Saintbabz), I reviewed your portfolio and would love to discuss a Web3 content, design, or community collaboration.'
        }
      };

      let activeTopicKey = 'co-founding';

      function syncContactLinks(text, subject) {
        const encodedText = encodeURIComponent(text);
        const encodedSubject = encodeURIComponent(subject || (topicPresets[activeTopicKey] ? topicPresets[activeTopicKey].subject : 'Portfolio Inquiry'));

        if (whatsappLink) {
          whatsappLink.href = `https://wa.me/2347066618110?text=${encodedText}`;
        }
        if (emailMailtoLink) {
          emailMailtoLink.href = `mailto:hammedbaba963@gmail.com?subject=${encodedSubject}&body=${encodedText}`;
        }
        if (charCount) {
          charCount.textContent = `${text.length} chars`;
        }
      }

      function selectTopic(topicKey) {
        const safeKey = topicPresets[topicKey] ? topicKey : 'co-founding';
        activeTopicKey = safeKey;
        const preset = topicPresets[safeKey];

        // Update Topic Button States
        topicBtns.forEach(b => {
          const isSelected = (b.getAttribute('data-topic') === safeKey);
          b.classList.toggle('selected', isSelected);
          b.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        });

        // Update Live Badge
        if (customMessageBadge) {
          const pulse = document.createElement('span');
          pulse.className = 'pulse-dot';
          pulse.setAttribute('aria-hidden', 'true');
          customMessageBadge.replaceChildren(pulse, document.createTextNode(` Topic: ${preset.label}`));
        }

        // Update Textarea with subtle flash
        if (customMessageText) {
          customMessageText.value = preset.text;
          customMessageText.style.borderColor = 'var(--accent)';
          setTimeout(() => {
            customMessageText.style.borderColor = '';
          }, 350);
        }

        // Sync Outgoing Links
        syncContactLinks(preset.text, preset.subject);
        showToast(`Topic set to: ${preset.label}`);
      }

      topicBtns.forEach(btn => {
        btn.addEventListener('click', function () {
          const topic = this.getAttribute('data-topic');
          selectTopic(topic);
        });
      });

      // Live typing listener: updates links in real time as the user edits the message!
      if (customMessageText) {
        customMessageText.addEventListener('input', function () {
          const currentText = this.value;
          const currentSubject = topicPresets[activeTopicKey] ? topicPresets[activeTopicKey].subject : 'Portfolio Inquiry';
          syncContactLinks(currentText, currentSubject);
        });
      }

      // Copy customized message to clipboard
      if (copyMsgBtn && customMessageText) {
        copyMsgBtn.addEventListener('click', function () {
          const textToCopy = customMessageText.value || '';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(textToCopy).then(() => {
              showToast('Customized message copied to clipboard!');
              const origText = copyMsgBtn.textContent;
              copyMsgBtn.textContent = 'Copied!';
              setTimeout(() => { copyMsgBtn.textContent = origText; }, 2000);
            }).catch(() => {
              showToast('Message ready to send');
            });
          } else {
            showToast('Message ready to send');
          }
        });
      }

      // Initialize links with default preset
      syncContactLinks(topicPresets['co-founding'].text, topicPresets['co-founding'].subject);

      // ─── CV Modal & Navigation Handling ───
      const cvModalOverlay = document.getElementById('cvModalOverlay');
      const closeCvModalBtn = document.getElementById('closeCvModalBtn');
      const cvModalIframe = document.getElementById('cvModalIframe');
      const modalPrintCvBtn = document.getElementById('modalPrintCvBtn');
      const cvTriggers = document.querySelectorAll('.cv-trigger-btn');
      let previousActiveElement = null;

      function openCvModal(e) {
        if (e) e.preventDefault();
        if (!cvModalOverlay) return;
        previousActiveElement = document.activeElement;
        
        // Ensure iframe src is loaded
        if (cvModalIframe && (!cvModalIframe.src || cvModalIframe.src === 'about:blank' || cvModalIframe.getAttribute('src') === 'about:blank')) {
          cvModalIframe.src = 'cv.html';
        }
        
        cvModalOverlay.classList.add('open');
        cvModalOverlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        
        if (closeCvModalBtn) {
          setTimeout(() => closeCvModalBtn.focus(), 50);
        }
      }

      function closeCvModal() {
        if (!cvModalOverlay) return;
        cvModalOverlay.classList.remove('open');
        cvModalOverlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
          previousActiveElement.focus();
        }
      }

      cvTriggers.forEach(btn => {
        btn.addEventListener('click', openCvModal);
      });

      if (closeCvModalBtn) {
        closeCvModalBtn.addEventListener('click', closeCvModal);
      }

      if (cvModalOverlay) {
        cvModalOverlay.addEventListener('click', (e) => {
          if (e.target === cvModalOverlay) {
            closeCvModal();
          }
        });
      }

      if (modalPrintCvBtn && cvModalIframe) {
        modalPrintCvBtn.addEventListener('click', () => {
          try {
            if (cvModalIframe.contentWindow) {
              cvModalIframe.contentWindow.focus();
              cvModalIframe.contentWindow.print();
            }
          } catch (err) {
            window.open('cv.html', '_blank', 'noopener,noreferrer');
          }
        });
      }

      // Keyboard Esc to close CV modal
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && cvModalOverlay && cvModalOverlay.classList.contains('open')) {
          closeCvModal();
        }
      });

      // ─── Direct Email Copy Handlers ───
      function setupEmailCopy(btnId, defaultText) {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        btn.addEventListener('click', () => {
          const email = 'hammedbaba963@gmail.com';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).then(() => {
              showToast('Copied direct email: ' + email);
              const orig = btn.textContent;
              btn.textContent = 'Email Copied!';
              setTimeout(() => { btn.textContent = defaultText || orig; }, 2200);
            }).catch(() => {
              showToast('Email: ' + email);
            });
          } else {
            showToast('Email: ' + email);
          }
        });
      }

      setupEmailCopy('heroCopyEmail', 'Copy Direct Email');
      setupEmailCopy('copyEmailBtn', 'Copy Direct Email: hammedbaba963@gmail.com');

      // ─── Discord Handle Copy Handler ───
      document.querySelectorAll('.copy-discord-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const handle = 'just_babs';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(handle).then(() => {
              showToast('Copied Discord handle: ' + handle);
            }).catch(() => {
              showToast('Discord: ' + handle);
            });
          } else {
            showToast('Discord: ' + handle);
          }
        });
      });

      // ─── Back to Top Floating Button ───
      const backToTopBtn = document.getElementById('back-to-top');
      if (backToTopBtn) {
        window.addEventListener('scroll', () => {
          if (window.scrollY > 400) {
            backToTopBtn.classList.add('visible');
          } else {
            backToTopBtn.classList.remove('visible');
          }
        }, { passive: true });

        backToTopBtn.addEventListener('click', () => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }


    })();
