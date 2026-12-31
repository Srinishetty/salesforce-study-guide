(function initStudyProgressSync() {
    const PROGRESS_PREFIX = 'study-guide-complete:';
    const EXPORT_FILENAME = 'salesforce-study-progress.json';

    const EXPORT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
    const IMPORT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';

    let toastTimer = null;

    function ensureStyles() {
        if (document.getElementById('progressSyncStyles')) return;
        const style = document.createElement('style');
        style.id = 'progressSyncStyles';
        style.textContent = `
            .sync-btn {
                width: auto !important;
                min-width: 34px;
                height: 34px;
                padding: 0 9px !important;
                display: inline-flex !important;
                align-items: center;
                justify-content: center;
                gap: 5px;
                font-size: .78rem !important;
                font-weight: 600;
                white-space: nowrap;
            }
            .sync-btn svg {
                width: 15px;
                height: 15px;
                flex: 0 0 auto;
            }
            .sync-toast {
                position: fixed;
                right: 18px;
                bottom: 20px;
                z-index: 260;
                display: flex;
                align-items: center;
                gap: 10px;
                max-width: min(420px, calc(100vw - 24px));
                padding: 10px 14px;
                border: 1px solid rgba(104, 183, 255, .35);
                border-radius: 12px;
                background: #0f1d33;
                color: #e6eef8;
                font-size: .84rem;
                line-height: 1.4;
                box-shadow: 0 16px 40px rgba(0, 0, 0, .45);
                opacity: 0;
                transform: translateY(10px);
                pointer-events: none;
                transition: opacity .18s ease, transform .18s ease;
            }
            .sync-toast.visible {
                opacity: 1;
                transform: translateY(0);
                pointer-events: auto;
            }
            .sync-toast.error {
                border-color: rgba(248, 113, 113, .55);
                background: #2a1218;
                color: #fecaca;
            }
            .sync-toast-action {
                border: 1px solid rgba(104, 183, 255, .45);
                border-radius: 7px;
                background: rgba(104, 183, 255, .14);
                color: #7dd3fc;
                padding: 4px 9px;
                font-size: .76rem;
                font-weight: 650;
                cursor: pointer;
                white-space: nowrap;
            }
            .sync-toast-action:hover {
                background: rgba(104, 183, 255, .24);
            }
            body.light .sync-toast {
                background: #ffffff;
                color: #172033;
                border-color: rgba(15, 23, 42, .18);
                box-shadow: 0 16px 40px rgba(15, 23, 42, .18);
            }
            body.light .sync-toast.error {
                background: #fef2f2;
                color: #991b1b;
                border-color: #fca5a5;
            }
            body.light .sync-toast-action {
                background: rgba(29, 78, 216, .1);
                border-color: rgba(29, 78, 216, .35);
                color: #1d4ed8;
            }
            @media (max-width: 640px) {
                .sync-btn {
                    height: 32px;
                    min-width: 32px;
                    padding: 0 7px !important;
                }
                .sync-btn-label {
                    display: none;
                }
                .sync-toast {
                    left: 12px;
                    right: 12px;
                    bottom: 68px;
                    max-width: none;
                    justify-content: space-between;
                }
            }
        `;
        document.head.appendChild(style);
    }

    function getToast() {
        let toast = document.getElementById('syncToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'syncToast';
            toast.className = 'sync-toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            document.body.appendChild(toast);
        }
        return toast;
    }

    function showToast(message, options = {}) {
        const { isError = false, actionLabel = '', onAction = null, duration = 4500 } = options;
        const toast = getToast();
        toast.replaceChildren();
        toast.classList.toggle('error', Boolean(isError));

        const textSpan = document.createElement('span');
        textSpan.textContent = message;
        toast.appendChild(textSpan);

        if (actionLabel && typeof onAction === 'function') {
            const actionBtn = document.createElement('button');
            actionBtn.type = 'button';
            actionBtn.className = 'sync-toast-action';
            actionBtn.textContent = actionLabel;
            actionBtn.addEventListener('click', () => onAction());
            toast.appendChild(actionBtn);
        }

        toast.classList.add('visible');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('visible');
        }, duration);
    }

    async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (!ok) throw new Error('Clipboard copy failed');
    }

    function collectProgress() {
        const progress = {};
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key || !key.startsWith(PROGRESS_PREFIX)) continue;
                const raw = localStorage.getItem(key);
                if (!raw) continue;
                try {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) {
                        const clean = [...new Set(parsed.filter(n => Number.isInteger(n) && n >= 0))].sort((a, b) => a - b);
                        if (clean.length) progress[key] = clean;
                    }
                } catch (e) {
                    /* skip malformed local entry */
                }
            }
        } catch (e) {
            throw new Error('Browser storage is unavailable.');
        }
        return progress;
    }

    function exportProgress() {
        try {
            const progress = collectProgress();
            const topicCount = Object.keys(progress).length;
            const payload = {
                version: 1,
                exportedAt: new Date().toISOString(),
                progress
            };
            const json = JSON.stringify(payload, null, 2);

            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = EXPORT_FILENAME;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(url), 1000);

            const summary = topicCount
                ? `Progress exported (${topicCount} ${topicCount === 1 ? 'topic' : 'topics'}).`
                : 'Exported empty progress file.';
            showToast(summary, {
                actionLabel: 'Copy JSON',
                duration: 6000,
                onAction: async () => {
                    try {
                        await copyText(json);
                        showToast('Progress JSON copied to clipboard!', { duration: 3000 });
                    } catch (err) {
                        showToast('Could not copy automatically on this browser.', { isError: true });
                    }
                }
            });
        } catch (err) {
            showToast(err.message || 'Could not export progress.', { isError: true });
        }
    }

    function extractValidatedProgress(parsed) {
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return null;
        }
        const source = (parsed.progress && typeof parsed.progress === 'object' && !Array.isArray(parsed.progress))
            ? parsed.progress
            : parsed;

        const hasEnvelope = parsed.progress !== undefined && typeof parsed.progress === 'object' && !Array.isArray(parsed.progress);
        const validated = {};
        let foundKeys = 0;

        for (const [key, value] of Object.entries(source)) {
            if (!key.startsWith(PROGRESS_PREFIX) || key.length <= PROGRESS_PREFIX.length) {
                continue;
            }
            let arr = value;
            if (typeof value === 'string') {
                try {
                    arr = JSON.parse(value);
                } catch (e) {
                    return null;
                }
            }
            if (!Array.isArray(arr) || !arr.every(n => Number.isInteger(n) && n >= 0)) {
                return null;
            }
            validated[key] = [...new Set(arr)].sort((a, b) => a - b);
            foundKeys++;
        }

        if (foundKeys === 0 && !hasEnvelope) {
            return null;
        }
        return validated;
    }

    function mergeProgress(validated) {
        let updatedTopics = 0;
        let totalSections = 0;

        for (const [key, incoming] of Object.entries(validated)) {
            let existing = [];
            try {
                const raw = localStorage.getItem(key);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) {
                        existing = parsed.filter(n => Number.isInteger(n) && n >= 0);
                    }
                }
            } catch (e) {
                existing = [];
            }
            const merged = [...new Set([...existing, ...incoming])].sort((a, b) => a - b);
            localStorage.setItem(key, JSON.stringify(merged));
            updatedTopics++;
            totalSections += incoming.length;
        }

        return { updatedTopics, totalSections };
    }

    async function handleFileImport(file) {
        if (!file) return;
        try {
            const text = await file.text();
            let parsed;
            try {
                parsed = JSON.parse(text);
            } catch (e) {
                showToast('Invalid JSON file. Existing progress was not changed.', { isError: true });
                return;
            }

            const validated = extractValidatedProgress(parsed);
            if (!validated) {
                showToast('Unrecognized progress file. Existing progress was not changed.', { isError: true });
                return;
            }

            const { updatedTopics } = mergeProgress(validated);
            window.dispatchEvent(new CustomEvent('study-progress-updated'));

            showToast(
                updatedTopics
                    ? `Progress imported! (${updatedTopics} ${updatedTopics === 1 ? 'topic' : 'topics'} synced)`
                    : 'Progress imported! (0 topics in file)'
            );
        } catch (err) {
            showToast('Could not read file. Existing progress was not changed.', { isError: true });
        }
    }

    function mountControls() {
        const container = document.querySelector('.home-controls, .topic-controls');
        if (!container || document.getElementById('exportProgressBtn')) return;

        ensureStyles();

        const exportBtn = document.createElement('button');
        exportBtn.type = 'button';
        exportBtn.id = 'exportProgressBtn';
        exportBtn.className = 'sync-btn';
        exportBtn.title = 'Export progress as JSON';
        exportBtn.setAttribute('aria-label', 'Export Progress');
        exportBtn.innerHTML = `${EXPORT_SVG}<span class="sync-btn-label">Export</span>`;
        exportBtn.addEventListener('click', exportProgress);

        const importBtn = document.createElement('button');
        importBtn.type = 'button';
        importBtn.id = 'importProgressBtn';
        importBtn.className = 'sync-btn';
        importBtn.title = 'Import progress from JSON';
        importBtn.setAttribute('aria-label', 'Import Progress');
        importBtn.innerHTML = `${IMPORT_SVG}<span class="sync-btn-label">Import</span>`;

        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.id = 'importProgressFile';
        fileInput.accept = '.json,application/json';
        fileInput.hidden = true;
        fileInput.addEventListener('change', async event => {
            const file = event.target.files?.[0];
            await handleFileImport(file);
            fileInput.value = '';
        });

        importBtn.addEventListener('click', () => fileInput.click());

        const themeBtn = container.querySelector('#homeTheme, #topicTheme');
        const insertBeforeTarget = themeBtn ? themeBtn.nextSibling : null;
        container.insertBefore(exportBtn, insertBeforeTarget);
        container.insertBefore(importBtn, insertBeforeTarget);
        container.appendChild(fileInput);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountControls);
    } else {
        mountControls();
    }
})();
