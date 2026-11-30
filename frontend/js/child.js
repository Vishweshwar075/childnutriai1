// Child Registration Logic

document.getElementById("childForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const age = parseInt(document.getElementById("age").value);
    const gender = document.getElementById("gender").value;
    const height = parseFloat(document.getElementById("height").value);
    const weight = parseFloat(document.getElementById("weight").value);
    const muac = parseFloat(document.getElementById("muac").value);
    const guardianName = document.getElementById("guardianName").value.trim();
    const contactNumber = document.getElementById("contactNumber").value.trim();
    const imageUrl = document.getElementById("imageUrl").value.trim();

    // Client-side Validation
    if (!name) {
        showToast("Child full name is required", "error");
        document.getElementById("name").focus();
        return;
    }

    if (isNaN(age) || age < 0 || age > 18) {
        showToast("Please enter a valid age between 0 and 18 years", "error");
        document.getElementById("age").focus();
        return;
    }

    if (!gender) {
        showToast("Please select gender", "error");
        document.getElementById("gender").focus();
        return;
    }

    if (isNaN(height) || height <= 0) {
        showToast("Height must be a positive number in cm", "error");
        document.getElementById("height").focus();
        return;
    }

    if (isNaN(weight) || weight <= 0) {
        showToast("Weight must be a positive number in kg", "error");
        document.getElementById("weight").focus();
        return;
    }

    if (isNaN(muac) || muac <= 0) {
        showToast("MUAC must be a positive number in cm", "error");
        document.getElementById("muac").focus();
        return;
    }

    const submitBtn = document.getElementById("submitBtn");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>⏳</span> Saving to PostgreSQL...`;

    const childData = {
        name: name,
        age: age,
        gender: gender,
        height: height,
        weight: weight,
        muac: muac,
        guardianName: guardianName || null,
        contactNumber: contactNumber || null,
        imageUrl: imageUrl || null
    };

    try {
        const response = await fetch(`${API_BASE}/api/children`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(childData)
        });

        if (!response.ok) {
            const errorMsg = await response.text();
            throw new Error(errorMsg || "Failed to register child");
        }

        const savedChild = await response.json();

        showToast(`Child "${savedChild.name}" registered successfully! ID: #${savedChild.id}`, "success");

        // Display Success Card
        const successCard = document.getElementById("registrationSuccessCard");
        const createdIdSpan = document.getElementById("createdChildId");
        const proceedBtn = document.getElementById("proceedAssessmentBtn");

        if (successCard && createdIdSpan) {
            createdIdSpan.textContent = savedChild.id;
            proceedBtn.href = `assessment.html?childId=${savedChild.id}`;
            successCard.style.display = "block";
            successCard.scrollIntoView({ behavior: 'smooth' });
        }

        document.getElementById("childForm").style.display = "none";

    } catch (error) {
        console.error("Registration error:", error);
        showToast(`Registration failed: ${error.message}. Ensure backend is running.`, "error");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>💾</span> Register Child & Save`;
    }
});

function resetChildForm() {
    document.getElementById("childForm").reset();
    document.getElementById("childForm").style.display = "block";
    document.getElementById("registrationSuccessCard").style.display = "none";
}