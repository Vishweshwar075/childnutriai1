// Dashboard Logic for ChildNutri AI

let statusChartInstance = null;
let ageChartInstance = null;

async function loadDashboardData() {
    try {
        const statsRes = await fetch(`${API_BASE}/api/dashboard/stats`);
        if (!statsRes.ok) {
            throw new Error(`Server returned HTTP ${statsRes.status}`);
        }

        const stats = await statsRes.json();

        // 1. Update KPI Card Numbers
        document.getElementById("totalChildren").textContent = stats.totalChildren ?? 0;
        document.getElementById("totalAssessments").textContent = stats.totalAssessments ?? 0;
        document.getElementById("normalCount").textContent = stats.normalCount ?? 0;
        document.getElementById("riskCount").textContent = stats.atRiskCount ?? 0;
        document.getElementById("moderateCount").textContent = stats.moderateRiskCount ?? 0;
        document.getElementById("severeCount").textContent = stats.severeRiskCount ?? 0;

        // 2. Render Status Distribution Chart (Doughnut)
        renderStatusChart(stats.statusDistribution);

        // 3. Render Age Distribution Chart (Bar)
        renderAgeChart(stats.ageDistribution);

        // 4. Render Recent Assessments Table
        renderRecentAssessments(stats.recentAssessments);

    } catch (error) {
        console.error("Dashboard error:", error);
        showToast("Unable to load live dashboard stats. Ensure Spring Boot is running on port 8080.", "error");

        const tbody = document.getElementById("assessmentTableBody");
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; padding: 30px; color: #ef4444;">
                        ⚠️ Unable to connect to backend server. Make sure Spring Boot is running at http://localhost:8080.
                    </td>
                </tr>
            `;
        }
    }
}

function renderStatusChart(statusDist) {
    const ctx = document.getElementById("statusChart");
    if (!ctx) return;

    const normal = statusDist?.NORMAL || 0;
    const atRisk = statusDist?.AT_RISK || 0;
    const moderate = statusDist?.MODERATE_RISK || 0;
    const severe = statusDist?.SEVERE_RISK || 0;

    if (statusChartInstance) {
        statusChartInstance.destroy();
    }

    // Check if Chart library loaded
    if (typeof Chart === "undefined") {
        ctx.parentElement.innerHTML = `<div style="padding: 40px; text-align: center; color: #64748b;">
            Normal: ${normal} | At Risk: ${atRisk} | Moderate: ${moderate} | Severe: ${severe}
        </div>`;
        return;
    }

    statusChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Normal', 'At Risk', 'Moderate Risk', 'Severe Risk'],
            datasets: [{
                data: [normal, atRisk, moderate, severe],
                backgroundColor: [
                    '#10b981', // Emerald
                    '#f59e0b', // Amber
                    '#f97316', // Orange
                    '#ef4444'  // Rose
                ],
                borderWidth: 2,
                borderColor: '#ffffff',
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 12,
                        font: { size: 12, family: "'Plus Jakarta Sans', sans-serif" }
                    }
                }
            },
            cutout: '68%'
        }
    });
}

function renderAgeChart(ageDist) {
    const ctx = document.getElementById("ageChart");
    if (!ctx) return;

    if (ageChartInstance) {
        ageChartInstance.destroy();
    }

    if (typeof Chart === "undefined") return;

    const labels = ageDist ? Object.keys(ageDist) : ['0-2 yrs', '3-5 yrs', '6-8 yrs', '9-12 yrs'];
    const values = ageDist ? Object.values(ageDist) : [0, 0, 0, 0];

    ageChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Registered Children',
                data: values,
                backgroundColor: '#0284c7',
                borderRadius: 6,
                maxBarThickness: 38
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0, font: { family: "'Plus Jakarta Sans', sans-serif" } },
                    grid: { color: '#f1f5f9' }
                },
                x: {
                    grid: { display: false },
                    ticks: { font: { family: "'Plus Jakarta Sans', sans-serif" } }
                }
            }
        }
    });
}

function renderRecentAssessments(assessments) {
    const tbody = document.getElementById("assessmentTableBody");
    if (!tbody) return;

    if (!assessments || assessments.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 30px; color: #64748b;">
                    No recent assessments found. Click <strong>"New Assessment"</strong> to record one.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = "";
    assessments.forEach(item => {
        const row = document.createElement("tr");

        const child = item.child || {};
        const childName = child.name || `Child #${child.id || '-'}`;
        const childAge = child.age !== undefined ? `${child.age} yrs` : "-";
        const childGender = child.gender || "-";
        const avatarHtml = getChildAvatar(child);

        const statusBadge = renderStatusBadge(item.nutritionalStatus);
        const riskLevel = item.riskLevel || (item.nutritionalStatus ? item.nutritionalStatus.replace("_", " ") : "Low");

        row.innerHTML = `
            <td>
                <div class="child-cell">
                    ${avatarHtml}
                    <div class="child-details">
                        <div class="child-name">${childName}</div>
                        <div class="child-meta">ID: #${child.id || '-'}</div>
                    </div>
                </div>
            </td>
            <td>${childAge} / ${childGender}</td>
            <td>${item.height ? item.height + ' cm' : '-'}</td>
            <td>${item.weight ? item.weight + ' kg' : '-'}</td>
            <td>${item.muac ? item.muac + ' cm' : '-'}</td>
            <td><strong>${item.bmi || '-'}</strong></td>
            <td>${statusBadge}</td>
            <td><span style="font-size: 12.5px; font-weight: 600;">${riskLevel}</span></td>
            <td>
                <a href="pages/child-profile.html?id=${child.id}" class="btn btn-secondary btn-sm" title="View Profile">
                    Profile ↗
                </a>
            </td>
        `;

        tbody.appendChild(row);
    });
}

// Initial load
document.addEventListener("DOMContentLoaded", () => {
    loadDashboardData();
});