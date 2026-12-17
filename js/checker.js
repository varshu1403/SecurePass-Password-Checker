
const passwordInput = document.getElementById("password");

let currentAnalysis = null;

function analyzePassword(password) {
    let score = 0;
    const suggestions = [];

    const checks = {
        length: password.length >= 12,
        upper: /[A-Z]/.test(password),
        lower: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        symbol: /[^A-Za-z0-9]/.test(password)
    };

    const commonPasswords = [
        "password", "password123", "12345678",
        "qwerty", "admin", "letmein",
        "welcome", "iloveyou", "abc123"
    ];

    const lowerPassword = password.toLowerCase();

    const hasCommonPassword = commonPasswords.some(item =>
        lowerPassword === item ||
        lowerPassword.startsWith(item)
    );

    const predictablePatterns =
        /1234|2345|3456|4567|5678|6789|9876|abcd|qwerty|asdf|zxcv|1111|0000|aaaa/i
        .test(password);

    const repeatedCharacters = /(.)\1{2,}/.test(password);

    const isPatternSafe =
        password.length > 0 &&
        !hasCommonPassword &&
        !predictablePatterns &&
        !repeatedCharacters;

    // Calculate score
    if (password.length >= 8) score += 10;
    if (password.length >= 12) score += 15;
    if (password.length >= 16) score += 10;
    if (password.length >= 20) score += 5;

    if (checks.upper) score += 10;
    if (checks.lower) score += 10;
    if (checks.number) score += 10;
    if (checks.symbol) score += 15;

    const characterTypes = [
        checks.upper, checks.lower,
        checks.number, checks.symbol
    ].filter(Boolean).length;

    if (characterTypes >= 3) score += 10;
    if (characterTypes === 4 && password.length >= 12) score += 5;

    if (!isPatternSafe) score -= 30;

    if (password.length < 8) score = Math.min(score, 30);

    score = Math.max(0, Math.min(100, score));

    // Determine strength
    let strength = "Weak";

    if (password.length === 0) {
        strength = "Not analyzed";
    } else if (score >= 80 && isPatternSafe) {
        strength = "Strong";
    } else if (score >= 55) {
        strength = "Medium";
    }

    // Suggestions
    if (password.length < 12) {
        suggestions.push("Use at least 12 characters.");
    }

    if (!checks.upper) {
        suggestions.push("Add uppercase letters (A-Z).");
    }

    if (!checks.lower) {
        suggestions.push("Add lowercase letters (a-z).");
    }

    if (!checks.number) {
        suggestions.push("Include numbers (0-9).");
    }

    if (!checks.symbol) {
        suggestions.push("Include special characters such as !, @, #.");
    }

    if (hasCommonPassword) {
        suggestions.push("Avoid common password words and phrases.");
    }

    if (predictablePatterns) {
        suggestions.push("Avoid predictable sequences such as 1234 or qwerty.");
    }

    if (repeatedCharacters) {
        suggestions.push("Avoid repeating the same character many times.");
    }

    if (suggestions.length === 0) {
        suggestions.push("Good work! Your password meets these basic checks.");
    }

    return {
        score,
        strength,
        checks,
        isPatternSafe,
        suggestions
    };
}

function updateCheck(id, passed, text) {
    const element = document.getElementById(id);

    if (!element) return;

    element.className = passed ? "pass" : "fail";
    element.textContent = (passed ? "✓ " : "✗ ") + text;
}

function updateAnalysis(password) {
    if (!password) {
        document.getElementById("strengthText").textContent = "Not analyzed";
        document.getElementById("score").textContent = "0/100";
        document.getElementById("strengthBar").style.width = "0%";

        document.getElementById("suggestions").innerHTML =
            '<div class="suggestion">Enter a password to receive suggestions.</div>';

        [
            ["lengthCheck", "At least 12 characters"],
            ["upperCheck", "Uppercase letter"],
            ["lowerCheck", "Lowercase letter"],
            ["numberCheck", "Number"],
            ["symbolCheck", "Special character"],
            ["patternCheck", "No common or predictable pattern"]
        ].forEach(([id, text]) => updateCheck(id, false, text));

        currentAnalysis = null;
        return;
    }

    const result = analyzePassword(password);
    currentAnalysis = result;

    document.getElementById("strengthText").textContent = result.strength;
    document.getElementById("score").textContent = result.score + "/100";

    const bar = document.getElementById("strengthBar");
    bar.style.width = result.score + "%";

    if (result.strength === "Strong") {
        bar.style.background = "#16a34a";
    } else if (result.strength === "Medium") {
        bar.style.background = "#ea580c";
    } else {
        bar.style.background = "#dc2626";
    }

    updateCheck("lengthCheck", result.checks.length, "At least 12 characters");
    updateCheck("upperCheck", result.checks.upper, "Uppercase letter");
    updateCheck("lowerCheck", result.checks.lower, "Lowercase letter");
    updateCheck("numberCheck", result.checks.number, "Number");
    updateCheck("symbolCheck", result.checks.symbol, "Special character");
    updateCheck("patternCheck", result.isPatternSafe, "No common or predictable pattern");

    document.getElementById("suggestions").innerHTML =
        result.suggestions.map(item =>
            `<div class="suggestion">💡 ${item}</div>`
        ).join("");
}

// Live password analysis
passwordInput.addEventListener("input", () => {
    updateAnalysis(passwordInput.value);
});

// Show / hide password
document.getElementById("togglePassword").addEventListener("click", function () {
    const isHidden = passwordInput.type === "password";

    passwordInput.type = isHidden ? "text" : "password";
    this.textContent = isHidden ? "Hide" : "Show";
});

// Clear password
document.getElementById("clearPassword").addEventListener("click", () => {
    passwordInput.value = "";
    updateAnalysis("");

    passwordInput.type = "password";
    document.getElementById("togglePassword").textContent = "Show";
});

// Save analysis without saving password
document.getElementById("saveResult").addEventListener("click", () => {
    if (!passwordInput.value || !currentAnalysis) {
        alert("Please enter a password first.");
        return;
    }

    const history = JSON.parse(
        localStorage.getItem("securepass-history") || "[]"
    );

    const record = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        score: currentAnalysis.score,
        strength: currentAnalysis.strength
    };

    history.unshift(record);

    // Keep the latest 50 analysis records
    localStorage.setItem(
        "securepass-history",
        JSON.stringify(history.slice(0, 50))
    );

    alert("Analysis summary saved successfully!");
});

// Password comparison
document.getElementById("compareBtn").addEventListener("click", () => {
    const first = document.getElementById("compareOne").value;
    const second = document.getElementById("compareTwo").value;

    const output = document.getElementById("comparisonResult");

    if (!first || !second) {
        output.textContent = "Please enter both sample passwords.";
        return;
    }

    const result1 = analyzePassword(first);
    const result2 = analyzePassword(second);

    let message = `
        Password One: ${result1.strength} (${result1.score}/100)<br>
        Password Two: ${result2.strength} (${result2.score}/100)<br><br>
    `;

    if (result1.score > result2.score) {
        message += "Password One has a higher score.";
    } else if (result2.score > result1.score) {
        message += "Password Two has a higher score.";
    } else {
        message += "Both passwords have the same score.";
    }

    output.innerHTML = message;
});
