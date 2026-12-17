
const lengthSlider = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");
const output = document.getElementById("generatedPassword");

lengthSlider.addEventListener("input", () => {
    lengthValue.textContent = lengthSlider.value;
});

// Cryptographically secure random integer
function secureRandomInt(max) {
    const range = 0x100000000;
    const limit = range - (range % max);
    const array = new Uint32Array(1);

    let value;

    do {
        crypto.getRandomValues(array);
        value = array[0];
    } while (value >= limit);

    return value % max;
}

function generateSecurePassword() {
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const nums = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}?";

    const selectedSets = [];

    if (document.getElementById("uppercase").checked)
        selectedSets.push(upper);

    if (document.getElementById("lowercase").checked)
        selectedSets.push(lower);

    if (document.getElementById("numbers").checked)
        selectedSets.push(nums);

    if (document.getElementById("symbols").checked)
        selectedSets.push(symbols);

    if (selectedSets.length === 0) {
        alert("Select at least one character type.");
        return;
    }

    const length = Number(lengthSlider.value);

    if (length < selectedSets.length) {
        alert("Increase the password length to include all selected types.");
        return;
    }

    const allCharacters = selectedSets.join("");
    const password = [];

    // Include at least one character from each selected category
    selectedSets.forEach(set => {
        password.push(set[secureRandomInt(set.length)]);
    });

    // Fill remaining positions
    while (password.length < length) {
        password.push(
            allCharacters[secureRandomInt(allCharacters.length)]
        );
    }

    // Securely shuffle the generated characters
    for (let i = password.length - 1; i > 0; i--) {
        const j = secureRandomInt(i + 1);
        [password[i], password[j]] = [password[j], password[i]];
    }

    return password.join("");
}

document.getElementById("generateBtn").addEventListener("click", () => {
    if (!window.crypto || !crypto.getRandomValues) {
        alert("Secure password generation is not supported by this browser.");
        return;
    }

    const password = generateSecurePassword();

    if (!password) return;

    output.textContent = password;

    const result = analyzeGeneratedPassword(password);

    document.getElementById("generatedStrength").textContent =
        result.strength;

    const bar = document.getElementById("generatorBar");
    bar.style.width = result.score + "%";

    if (result.strength === "Strong") {
        bar.style.background = "#16a34a";
    } else if (result.strength === "Medium") {
        bar.style.background = "#ea580c";
    } else {
        bar.style.background = "#dc2626";
    }

    document.getElementById("copyMessage").textContent =
        "New password generated successfully.";
});


function analyzeGeneratedPassword(password) {

    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);

    let score = 0;

    if (password.length >= 12) score += 25;
    if (password.length >= 16) score += 15;
    if (password.length >= 20) score += 10;

    if (hasUpper) score += 10;
    if (hasLower) score += 10;
    if (hasNumber) score += 10;
    if (hasSymbol) score += 15;

    score = Math.min(100, score);

    return {
        score,
        strength: score >= 80 ? "Strong" :
                  score >= 55 ? "Medium" : "Weak"
    };
}


document.getElementById("copyBtn").addEventListener("click", async () => {
    const password = output.textContent;

    if (!password || password === "Your password will appear here") {
        alert("Generate a password first.");
        return;
    }

    try {
        await navigator.clipboard.writeText(password);

        document.getElementById("copyMessage").textContent =
            "Password copied successfully!";
    } catch (error) {
        document.getElementById("copyMessage").textContent =
            "Clipboard access unavailable. Select and copy the password manually.";
    }
});
