// Child Profile Logic

let currentChild = null;
let growthChartInstance = null;

async function loadChildProfile() {
    const urlParams = new URLSearchParams(window.location.search);
    const childId = urlParams.get("id") || 1;

    try {
        // Fetch Child
        const childRes = await fetch(`${API_BASE}/api/children/${childId}`);
        if (!childRes.ok) {
            throw new Error(`Child #${childId} not found`);
        }

        currentChild = await childRes.json();

        // Populate Profile Header
        document.getElementById("profilePageTitle").textContent = `${currentChild.name} – Health Profile`;
        document.getElementById("profileChildName").textContent = currentChild.name;
        document.getElementById("profileChildId").textContent = `#${currentChild.id}`;
        document.getElementById("profileRegDate").textContent = formatDate(currentChild.createdAt);
        document.getElementById("profileAge").textContent = `${currentChild.age} years`;
        document.getElementById("profileGender").textContent = currentChild.gender || "Unspecified";
        document.getElementById("profileGuardian").textContent = currentChild.guardianName || "N/A";
        document.getElementById("profileContact").textContent = currentChild.contactNumber || "N/A";

        // Setup Buttons
        document.getElementById("profileAssessBtn").href = `assessment.html?childId=${currentChild.id}`;
        document.getElementById("profileVisionBtn").href = `vision.html?childId=${currentChild.id}`;

        // Avatar
        const avatarContainer = document.getElementById("profileAvatarContainer");
        if (currentChild.imageUrl && currentChild.imageUrl.startsWith("http")) {
            avatarContainer.innerHTML = `<img src="${currentChild.imageUrl}" alt="${currentChild.name}" style="width: 100%; height: 100%; object-fit: cover;">`;
        } else {
            avatarContainer.textContent = (currentChild.name || 'C').charAt(0).toUpperCase();
        }

        // Fetch Child Assessments
        const assessRes = await fetch(`${API_BASE}/api/children/${childId}/assessments`);
        const assessments = assessRes.ok ? await assessRes.json() : [];

        // Latest Anthropometrics
        let latestH = currentChild.height;
        let latestW = currentChild.weight;
        let latestM = currentChild.muac;
        let latestBmiVal = calculateBmiClient(latestH, latestW);
        let latestStatus = "PENDING";
        let latestRisk = "Pending Assessment";

        if (assessments && assessments.length > 0) {
            const latest = assessments[0]; // ordered desc
            if (latest.height) latestH = latest.height;
            if (latest.weight) latestW = latest.weight;
            if (latest.muac) latestM = latest.muac;
            if (latest.bmi) latestBmiVal = latest.bmi;
            if (latest.nutritionalStatus) latestStatus = latest.nutritionalStatus;
            if (latest.riskLevel) latestRisk = latest.riskLevel;
        }

        document.getElementById("latestHeight").textContent = latestH ? `${latestH} cm` : "-";
        document.getElementById("latestWeight").textContent = latestW ? `${latestW} kg` : "-";
        document.getElementById("latestMuac").textContent = latestM ? `${latestM} cm` : "-";
        document.getElementById("latestBmi").textContent = latestBmiVal ? `${latestBmiVal}` : "-";
        document.getElementById("latestRiskLevel").textContent = latestRisk;
        document.getElementById("profileStatusBadge").innerHTML = renderStatusBadge(latestStatus);

        // Render Growth Chart
        renderGrowthChart(assessments, latestH, latestW, latestBmiVal);

        // Render Assessment History Table
        renderHistoryTable(assessments);

    } catch (e) {
        console.error("Profile error:", e);
        showToast(e.message, "error");
    }
}

function renderGrowthChart(assessments, curH, curW, curBmi) {
    const ctx = document.getElementById("growthChart");
    if (!ctx) return;

    if (growthChartInstance) {
        growthChartInstance.destroy();
    }

    if (typeof Chart === "undefined") return;

    let labels = [];
    let dataPoints = [];

    if (assessments && assessments.length > 0) {
        // Reverse to chronological order (oldest to newest)
        const chronological = [...assessments].reverse();
        chronological.forEach(a => {
            labels.push(formatDate(a.assessmentDate));
            dataPoints.push(a.bmi || calculateBmiClient(a.height, a.weight));
        });
    } else if (curBmi) {
        labels = ["Baseline"];
        dataPoints = [curBmi];
    } else {
        labels = ["No data"];
        dataPoints = [0];
    }

    growthChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'BMI (kg/m²)',
                data: dataPoints,
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                tension: 0.3,
                fill: true,
                pointBackgroundColor: '#1d4ed8',
                pointRadius: 6,
                pointHoverRadius: 8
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
                    min: 10,
                    max: 24,
                    grid: { color: '#f1f5f9' },
                    ticks: { font: { family: "'Plus Jakarta Sans', sans-serif" } }
                },
                x: {
                    grid: { display: false },
                    ticks: { font: { family: "'Plus Jakarta Sans', sans-serif" } }
                }
            }
        }
    });
}

function renderHistoryTable(assessments) {
    const tbody = document.getElementById("childAssessmentsTableBody");
    if (!tbody) return;

    if (!assessments || assessments.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 25px; color: #64748b;">
                    No previous assessments recorded for this child. Click "Record New Assessment" above.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = "";
    assessments.forEach(item => {
        const row = document.createElement("tr");
        const statusBadge = renderStatusBadge(item.nutritionalStatus);

        row.innerHTML = `
            <td><strong>#${item.id}</strong></td>
            <td>${formatDate(item.assessmentDate)}</td>
            <td>${item.height ? item.height + ' cm' : '-'}</td>
            <td>${item.weight ? item.weight + ' kg' : '-'}</td>
            <td><strong>${item.bmi || '-'}</strong></td>
            <td>${item.muac ? item.muac + ' cm' : '-'}</td>
            <td>${statusBadge}</td>
            <td><span style="font-weight: 600;">${item.riskLevel || 'Low'}</span></td>
            <td>
                <div style="font-size: 12px; max-width: 300px; color: #475569; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${item.aiExplanation || item.recommendations || ''}">
                    ${item.aiExplanation || item.recommendations || 'Standard growth monitoring'}
                </div>
            </td>
        `;

        tbody.appendChild(row);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    loadChildProfile();
});
