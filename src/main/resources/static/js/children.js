// Children Directory Logic

let allChildrenList = [];

async function loadChildren() {
    const tableBody = document.querySelector("#childrenTableBody");
    const countSpan = document.getElementById("childrenCount");

    try {
        const response = await fetch(`${API_BASE}/api/children`);

        if (!response.ok) {
            throw new Error(`Failed to load children (HTTP ${response.status})`);
        }

        allChildrenList = await response.json();
        if (countSpan) countSpan.textContent = allChildrenList.length;

        renderChildrenTable(allChildrenList);

    } catch (error) {
        console.error("Error loading children:", error);
        showToast("Error connecting to server. Please check PostgreSQL and Spring Boot.", "error");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; padding: 30px; color: #ef4444;">
                        ⚠️ Unable to load child records from database. Verify Spring Boot is running on port 8080.
                    </td>
                </tr>
            `;
        }
    }
}

function renderChildrenTable(children) {
    const tableBody = document.querySelector("#childrenTableBody");
    if (!tableBody) return;

    if (!children || children.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 30px; color: #64748b;">
                    No child records found matching current criteria.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = "";

    children.forEach(child => {
        const row = document.createElement("tr");

        const avatarHtml = getChildAvatar(child);
        const guardianInfo = child.guardianName 
            ? `${child.guardianName} ${child.contactNumber ? '(' + child.contactNumber + ')' : ''}` 
            : (child.contactNumber || '-');

        row.innerHTML = `
            <td><strong>#${child.id}</strong></td>
            <td>
                <div class="child-cell">
                    ${avatarHtml}
                    <div class="child-details">
                        <div class="child-name">${child.name}</div>
                        <div class="child-meta">Reg: ${formatDate(child.createdAt)}</div>
                    </div>
                </div>
            </td>
            <td>${child.age} yrs</td>
            <td>${child.gender || "-"}</td>
            <td>${child.height ? child.height + ' cm' : '-'}</td>
            <td>${child.weight ? child.weight + ' kg' : '-'}</td>
            <td>${child.muac ? child.muac + ' cm' : '-'}</td>
            <td><span style="font-size: 12.5px;">${guardianInfo}</span></td>
            <td>
                <div class="btn-group">
                    <a href="child-profile.html?id=${child.id}" class="btn btn-secondary btn-sm" title="View Full Profile">
                        👤 Profile
                    </a>
                    <a href="assessment.html?childId=${child.id}" class="btn btn-primary btn-sm" title="Record Assessment">
                        🩺 Assess
                    </a>
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

function handleSearch() {
    const query = document.getElementById("searchInput").value.toLowerCase().trim();
    const genderFilter = document.getElementById("genderFilter").value;

    filterAndRender(query, genderFilter);
}

function handleFilter() {
    const query = document.getElementById("searchInput").value.toLowerCase().trim();
    const genderFilter = document.getElementById("genderFilter").value;

    filterAndRender(query, genderFilter);
}

function filterAndRender(query, gender) {
    let filtered = allChildrenList.filter(c => {
        const matchesQuery = !query || 
            (c.name && c.name.toLowerCase().includes(query)) ||
            (c.id && c.id.toString() === query) ||
            (c.guardianName && c.guardianName.toLowerCase().includes(query));

        const matchesGender = !gender || (c.gender && c.gender.toLowerCase() === gender.toLowerCase());

        return matchesQuery && matchesGender;
    });

    renderChildrenTable(filtered);
}

document.addEventListener("DOMContentLoaded", () => {
    loadChildren();
});