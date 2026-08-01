/**
 * CIHRM Ghana CEO Vacancy - Admin Console
 * Handles login and the applications dashboard.
 */

async function api(path, options = {}) {
    const res = await fetch(path, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        credentials: 'same-origin'
    });
    let data = null;
    try {
        data = await res.json();
    } catch (err) {
        data = null;
    }
    return { ok: res.ok, status: res.status, data };
}

function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value == null ? '' : String(value);
    return div.innerHTML;
}

function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    return parts.slice(0, 2).map(part => part[0]).join('').toUpperCase();
}

function getFileExtension(filename) {
    const match = String(filename || '').match(/\.[^.]+$/);
    return match ? match[0].toLowerCase() : '';
}

function initLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;

    const message = document.getElementById('login-message');
    const submitBtn = form.querySelector('.login-submit');
    const submitText = submitBtn.querySelector('.btn-text');

    const toggleBtn = document.getElementById('toggle-password');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            const passwordInput = document.getElementById('password');
            const isHidden = passwordInput.type === 'password';
            passwordInput.type = isHidden ? 'text' : 'password';
            toggleBtn.textContent = isHidden ? 'Hide' : 'Show';
            toggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
        });
    }

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        message.textContent = '';
        message.className = 'form-message';

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        submitBtn.disabled = true;
        submitText.textContent = 'Logging in...';

        const { ok, data } = await api('/api/admin/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        if (ok) {
            submitText.textContent = 'Success! Redirecting...';
            window.location.href = '/admin/dashboard.html';
        } else {
            submitBtn.disabled = false;
            submitText.textContent = 'Log In';
            message.textContent = (data && data.error) || 'Login failed.';
            message.classList.add('form-message-error');
        }
    });
}

function initLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    if (!logoutBtn) return;

    logoutBtn.addEventListener('click', async function() {
        await api('/api/admin/logout', { method: 'POST' });
        window.location.href = '/admin/';
    });
}

let allApplications = [];

function renderSummary(applications) {
    const summary = document.getElementById('summary');
    const total = applications.length;
    const reviewed = applications.filter(a => a.reviewed).length;
    const pending = total - reviewed;

    summary.innerHTML = `
        <div class="summary-stat stat-total">
            <span class="summary-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
            </span>
            <span class="summary-text">
                <span class="summary-number">${total}</span>
                <span class="summary-label">Total Applications</span>
            </span>
        </div>
        <div class="summary-stat stat-reviewed">
            <span class="summary-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            </span>
            <span class="summary-text">
                <span class="summary-number">${reviewed}</span>
                <span class="summary-label">Reviewed</span>
            </span>
        </div>
        <div class="summary-stat stat-pending">
            <span class="summary-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            </span>
            <span class="summary-text">
                <span class="summary-number">${pending}</span>
                <span class="summary-label">Pending</span>
            </span>
        </div>
    `;
}

function renderTable(applications, emptyMessage) {
    const body = document.getElementById('applications-body');

    if (applications.length === 0) {
        body.innerHTML = `
            <tr class="empty-row">
                <td colspan="5">
                    <svg class="empty-state-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                    <div>${escapeHtml(emptyMessage)}</div>
                </td>
            </tr>
        `;
        return;
    }

    body.innerHTML = '';

    applications.forEach(function(application) {
        const tr = document.createElement('tr');
        const submitted = new Date(application.submittedAt).toLocaleString('en-GB', {
            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        tr.innerHTML = `
            <td class="applicant-td">
                <div class="applicant-cell">
                    <span class="avatar" aria-hidden="true">${escapeHtml(getInitials(application.name))}</span>
                    <div>
                        <div class="applicant-name">${escapeHtml(application.name)}</div>
                        <div class="applicant-email">${escapeHtml(application.email)}</div>
                    </div>
                </div>
            </td>
            <td data-label="Submitted">${escapeHtml(submitted)}</td>
            <td data-label="Documents">
                <button type="button" class="cv-link cv-preview-btn" data-id="${escapeHtml(application.id)}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    Preview
                </button>
            </td>
            <td data-label="Status">
                <span class="status-badge ${application.reviewed ? 'status-reviewed' : 'status-pending'}">${application.reviewed ? 'Reviewed' : 'Pending'}</span>
            </td>
            <td class="action-td"></td>
        `;

        const actionCell = tr.querySelector('.action-td');
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn-toggle-review';
        toggleBtn.textContent = application.reviewed ? 'Mark as Pending' : 'Mark as Reviewed';
        toggleBtn.addEventListener('click', function() {
            toggleReview(application.id, !application.reviewed, toggleBtn);
        });
        actionCell.appendChild(toggleBtn);

        const previewBtn = tr.querySelector('.cv-preview-btn');
        previewBtn.addEventListener('click', function() {
            openCvPreview(application.id);
        });

        body.appendChild(tr);
    });
}

function applySearch() {
    const searchInput = document.getElementById('search-input');
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

    if (!query) {
        renderTable(allApplications, 'No applications yet.');
        return;
    }

    const filtered = allApplications.filter(function(application) {
        return application.name.toLowerCase().includes(query) || application.email.toLowerCase().includes(query);
    });
    renderTable(filtered, 'No applications match your search.');
}

const DOCUMENT_TYPES = {
    letter: { label: 'application letter', endpoint: 'letter', filenameKey: 'applicationLetterFilename' },
    cv: { label: 'CV', endpoint: 'cv', filenameKey: 'cvFilename' },
    vision: { label: 'vision statement', endpoint: 'vision', filenameKey: 'visionStatementFilename' }
};

function renderModalDocument(application, docType) {
    const modal = document.getElementById('cv-modal');
    const frame = document.getElementById('cv-modal-frame');
    const fallback = document.getElementById('cv-modal-fallback');
    const filename = document.getElementById('cv-modal-filename');
    const fallbackMessage = document.getElementById('cv-modal-fallback-message');
    const downloadLink = document.getElementById('cv-modal-download');
    const docMeta = DOCUMENT_TYPES[docType];

    modal.dataset.currentDoc = docType;

    document.querySelectorAll('.cv-modal-tab').forEach(function(tab) {
        tab.classList.toggle('active', tab.dataset.doc === docType);
    });

    const docFilename = application[docMeta.filenameKey];

    if (!docFilename) {
        frame.hidden = true;
        frame.src = '';
        fallback.hidden = false;
        filename.textContent = '';
        fallbackMessage.textContent = `No ${docMeta.label} was submitted for this application.`;
        downloadLink.classList.add('is-disabled');
        downloadLink.removeAttribute('href');
        return;
    }

    downloadLink.classList.remove('is-disabled');
    const docUrl = `/api/admin/${docMeta.endpoint}/${encodeURIComponent(application.id)}`;
    downloadLink.href = docUrl;
    downloadLink.setAttribute('download', docFilename);

    if (getFileExtension(docFilename) === '.pdf') {
        if (frame.src !== window.location.origin + docUrl) {
            frame.src = docUrl;
        }
        frame.hidden = false;
        fallback.hidden = true;
    } else {
        frame.hidden = true;
        frame.src = '';
        fallback.hidden = false;
        filename.textContent = docFilename;
        fallbackMessage.textContent = "Preview isn't available for this file type. Download it to view the full document.";
    }
}

function renderRefereeInfo(application) {
    const referees = application.referees || {};
    const workRef = referees.workRelated || {};
    const academicRef = referees.academic || {};

    const r1Name = document.getElementById('referee1-name-out');
    const r1Email = document.getElementById('referee1-email-out');
    const r2Name = document.getElementById('referee2-name-out');
    const r2Email = document.getElementById('referee2-email-out');

    r1Name.textContent = workRef.name || 'Not provided';
    if (workRef.email) {
        r1Email.textContent = workRef.email;
        r1Email.href = `mailto:${workRef.email}`;
        r1Email.hidden = false;
    } else {
        r1Email.hidden = true;
    }

    r2Name.textContent = academicRef.name || 'Not provided';
    if (academicRef.email) {
        r2Email.textContent = academicRef.email;
        r2Email.href = `mailto:${academicRef.email}`;
        r2Email.hidden = false;
    } else {
        r2Email.hidden = true;
    }
}

function renderModalContent(application, docType) {
    const modal = document.getElementById('cv-modal');
    if (!modal) return;

    const title = document.getElementById('cv-modal-title');
    const subtitle = document.getElementById('cv-modal-subtitle');
    const statusBadge = document.getElementById('cv-modal-status');
    const toggleBtn = document.getElementById('cv-modal-toggle');

    modal.dataset.currentId = application.id;
    title.textContent = application.name;
    subtitle.textContent = application.email;

    statusBadge.textContent = application.reviewed ? 'Reviewed' : 'Pending';
    statusBadge.className = `status-badge ${application.reviewed ? 'status-reviewed' : 'status-pending'}`;

    toggleBtn.textContent = application.reviewed ? 'Mark as Pending' : 'Mark as Reviewed';
    toggleBtn.disabled = false;
    toggleBtn.onclick = function() {
        toggleReview(application.id, !application.reviewed, toggleBtn);
    };

    renderRefereeInfo(application);
    renderModalDocument(application, docType || modal.dataset.currentDoc || 'letter');
}

function openCvPreview(id) {
    const application = allApplications.find(a => a.id === id);
    if (!application) return;

    const modal = document.getElementById('cv-modal');
    renderModalContent(application, 'letter');
    modal.hidden = false;
    document.body.classList.add('modal-open');
}

function closeCvPreview() {
    const modal = document.getElementById('cv-modal');
    if (!modal || modal.hidden) return;

    modal.hidden = true;
    delete modal.dataset.currentId;
    delete modal.dataset.currentDoc;
    document.getElementById('cv-modal-frame').src = '';
    document.body.classList.remove('modal-open');
}

function initCvModal() {
    const modal = document.getElementById('cv-modal');
    if (!modal) return;

    document.getElementById('cv-modal-close').addEventListener('click', closeCvPreview);
    document.getElementById('cv-modal-backdrop').addEventListener('click', closeCvPreview);
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && !modal.hidden) closeCvPreview();
    });

    document.querySelectorAll('.cv-modal-tab').forEach(function(tab) {
        tab.addEventListener('click', function() {
            const id = modal.dataset.currentId;
            const application = allApplications.find(a => a.id === id);
            if (!application) return;
            renderModalDocument(application, tab.dataset.doc);
        });
    });
}

async function toggleReview(id, reviewed, button) {
    button.disabled = true;
    const { ok, data } = await api(`/api/admin/applications/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ reviewed })
    });

    if (ok) {
        await loadApplications();
        const modal = document.getElementById('cv-modal');
        if (modal && !modal.hidden && modal.dataset.currentId === id) {
            const updated = allApplications.find(a => a.id === id);
            if (updated) renderModalContent(updated);
        }
    } else {
        button.disabled = false;
        alert((data && data.error) || 'Could not update this application.');
    }
}

async function loadApplications() {
    const body = document.getElementById('applications-body');
    const { ok, status, data } = await api('/api/admin/applications');

    if (status === 401) {
        window.location.href = '/admin/';
        return;
    }

    if (!ok) {
        body.innerHTML = '<tr class="empty-row"><td colspan="5">Failed to load applications. Please refresh the page.</td></tr>';
        return;
    }

    allApplications = (data.applications || []).slice();
    renderSummary(allApplications);
    applySearch();
}

async function loadUserChip() {
    const chip = document.getElementById('user-chip');
    if (!chip) return;
    const { ok, data } = await api('/api/admin/me');
    if (ok && data && data.username) {
        chip.textContent = `Signed in as ${data.username}`;
    }
}

function initDashboard() {
    const body = document.getElementById('applications-body');
    if (!body) return;

    loadApplications();
    loadUserChip();
    initCvModal();

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', applySearch);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    initLoginForm();
    initLogout();
    initDashboard();
});
