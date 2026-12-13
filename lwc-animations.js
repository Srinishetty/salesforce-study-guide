// LWC-specific animations
// These functions are called by onclick handlers in the LWC slides

function animateHierarchy() {
    const ids = ['h-parent', 'h-table', 'h-modal', 'h-inline', 'h-lookup', 'h-search-modal', 'h-utils'];
    ids.forEach((id, i) => {
        setTimeout(() => {
            const el = document.getElementById(id);
            if (!el) return;
            el.classList.add('visible');
            if (i > 0) setTimeout(() => el.classList.add('active'), 200);
            setTimeout(() => el.classList.remove('active'), 1500);
        }, i * 400);
    });
}

function animateLifecycle() {
    for (let i = 1; i <= 5; i++) {
        setTimeout(() => {
            const el = document.getElementById('lc-' + i);
            if (!el) return;
            el.classList.add('visible');
            if (i === 2 || i === 5) el.style.color = '#58a6ff';
            if (i === 1 || i === 4) el.style.color = '#484f58';
        }, (i - 1) * 600);
    }
}

function animateDataFlow() {
    const order = ['df-parent', 'df-arrow-down', 'df-label-props', 'df-child', 'df-arrow-up', 'df-label-events', 'df-grandchild', 'df-apex', 'df-method', 'df-summary'];
    order.forEach((id, i) => {
        setTimeout(() => {
            const el = document.getElementById(id);
            if (el) el.classList.add('visible');
        }, i * 350);
    });
}

function animateComm() {
    const order = ['comm-patterns', 'comm-parent', 'comm-child', 'comm-grandchild', 'comm-props-label', 'comm-events-label', 'comm-methods-label', 'comm-bubble-label'];
    order.forEach((id, i) => {
        setTimeout(() => {
            const el = document.getElementById(id);
            if (el) el.classList.add('visible');
        }, i * 400);
    });
}

// Journey animation
let journeyStep = 0;
const journeyDescs = [
    '1\uFE0F\u20E3 OPEN PAGE: A user opens a screen with context values in the page reference. The page component captures those values, detects a context change, and prepares to initialize the view.',
    '2\uFE0F\u20E3 LOAD VIEW MODEL: The component performs an imperative server call to retrieve configuration and existing data. The server validates the context and determines which sections, fields, and rules apply.',
    '3\uFE0F\u20E3 RESOLVE RELATED VALUES: Reference IDs are collected and resolved in batches so the UI can display meaningful names. Resolved values are cached to reduce repeated server calls.',
    '4\uFE0F\u20E3 RENDER THE UI: The processed model is assigned to reactive properties. The template renders one section at a time and passes the relevant model to reusable table and field components.',
    '5\uFE0F\u20E3 USER EDITS DATA: Users add, edit, or remove rows. The UI tracks draft values, new-row keys, deleted records, and dirty fields without changing the original server data directly.',
    '6\uFE0F\u20E3 CLIENT-SIDE VALIDATION: Changed rows are checked for required fields, duplicates, formulas, and warnings before a server save. Errors block the save while warnings may require confirmation.',
    '7\uFE0F\u20E3 SAVE TO SERVER: The component sends one serialized payload containing relevant row changes. The server revalidates rules, applies secure DML, and rolls back if a required step fails.',
    '8\uFE0F\u20E3 NAVIGATE BACK: After success, the component shows a result summary and refreshes or navigates to the source context so the user sees the latest state.'
];

function animateJourney() {
    journeyStep = 0;
    const ids = ['j-1','j-2','j-3','j-4','j-5','j-6','j-7','j-8'];
    
    // Reset
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('visible', 'active');
    });

    function showStep() {
        if (journeyStep >= ids.length) return;
        
        const el = document.getElementById(ids[journeyStep]);
        if (el) {
            el.classList.add('visible', 'active');
        }
        
        if (journeyStep > 0) {
            const prev = document.getElementById(ids[journeyStep - 1]);
            if (prev) prev.classList.remove('active');
        }
        
        const desc = document.getElementById('j-desc');
        const descText = document.getElementById('j-desc-text');
        if (desc) desc.classList.add('visible');
        if (descText) descText.textContent = journeyDescs[journeyStep];
        
        journeyStep++;
        if (journeyStep < ids.length) {
            setTimeout(showStep, 2500);
        }
    }
    
    showStep();
}