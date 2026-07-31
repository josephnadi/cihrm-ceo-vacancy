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

function initLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;

    const message = document.getElementById('login-message');
    const submitBtn = form.querySelector('.login-submit');
    const submitText = submitBtn.querySelector('.btn-text');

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

        submitBtn.disabled = false;
        submitText.textContent = 'Log In';

        if (ok) {
            window.location.href = 'dashboard.html';
        } else {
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
        window.location.href = 'index.html';
    });
}

function renderApplications(applications) {
    const summary = document.getElementById('summary');
    const body = document.getElementById('applications-body');

    const total = applications.length;
    const reviewed = applications.filter(a => a.reviewed).length;

    summary.innerHTML = `
        <div class="summary-stat">
            <span class="summary-number">${total}</span>
            <span class="summary-label">Total Applications</span>
        </div>
        <div class="summary-stat">
            <span class="summary-number">${reviewed}</span>
            <span class="summary-label">Reviewed</span>
        </div>
        <div class="summary-stat">
            <span class="summary-number">${total - reviewed}</span>
            <span class="summary-label">Pending</span>
        </div>
    `;

    if (total === 0) {
        body.innerHTML = '<tr><td colspan="6" class="loading-row">No applications yet.</td></tr>';
        return;
    }

    body.innerHTML = '';

    applications.forEach(function(application) {
        const tr = document.createElement('tr');
        const submitted = new Date(application.submittedAt).toLocaleString('en-GB', {
            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        tr.innerHTML = `
            <td>${escapeHtml(application.name)}</td>
            <td>${escapeHtml(application.email)}</td>
            <td>${escapeHtml(submitted)}</td>
            <td><a href="/api/admin/cv/${encodeURIComponent(application.id)}" class="cv-link">Download</a></td>
            <td><span class="status-badge ${application.reviewed ? 'status-reviewed' : 'status-pending'}">${application.reviewed ? 'Reviewed' : 'Pending'}</span></td>
            <td></td>
        `;

        const actionCell = tr.lastElementChild;
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn-toggle-review';
        toggleBtn.textContent = application.reviewed ? 'Mark as Pending' : 'Mark as Reviewed';
        toggleBtn.addEventListener('click', function() {
            toggleReview(application.id, !application.reviewed, toggleBtn);
        });
        actionCell.appendChild(toggleBtn);

        body.appendChild(tr);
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
    } else {
        button.disabled = false;
        alert((data && data.error) || 'Could not update this application.');
    }
}

async function loadApplications() {
    const body = document.getElementById('applications-body');
    const { ok, status, data } = await api('/api/admin/applications');

    if (status === 401) {
        window.location.href = 'index.html';
        return;
    }

    if (!ok) {
        body.innerHTML = '<tr><td colspan="6" class="loading-row">Failed to load applications. Please refresh the page.</td></tr>';
        return;
    }

    renderApplications(data.applications || []);
}

function initDashboard() {
    const body = document.getElementById('applications-body');
    if (!body) return;
    loadApplications();
}

document.addEventListener('DOMContentLoaded', function() {
    initLoginForm();
    initLogout();
    initDashboard();
});
