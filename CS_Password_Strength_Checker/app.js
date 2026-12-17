document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const passwordInput = document.getElementById('passwordInput');
    const togglePasswordVisibility = document.getElementById('togglePasswordVisibility');
    const eyeIcon = document.getElementById('eyeIcon');
    const strengthText = document.getElementById('strengthText');
    const meterFill = document.getElementById('meterFill');
    const entropyValue = document.getElementById('entropyValue');
    const crackTimeValue = document.getElementById('crackTimeValue');
    const hashValue = document.getElementById('hashValue');

    // Checklist Elements
    const reqLength = document.getElementById('reqLength');
    const reqUpper = document.getElementById('reqUpper');
    const reqLower = document.getElementById('reqLower');
    const reqNum = document.getElementById('reqNum');
    const reqSpec = document.getElementById('reqSpec');
    const reqPattern = document.getElementById('reqPattern');

    const suggestionsList = document.getElementById('suggestionsList');

    // Generator Elements
    const generatedPassword = document.getElementById('generatedPassword');
    const copyBtn = document.getElementById('copyBtn');
    const lengthSlider = document.getElementById('lengthSlider');
    const lengthDisplay = document.getElementById('lengthDisplay');
    const incUpper = document.getElementById('incUpper');
    const incLower = document.getElementById('incLower');
    const incNumbers = document.getElementById('incNumbers');
    const incSymbols = document.getElementById('incSymbols');
    const excAmbiguous = document.getElementById('excAmbiguous');
    const generateBtn = document.getElementById('generateBtn');
    const useGeneratedBtn = document.getElementById('useGeneratedBtn');

    // Common passwords set
    const COMMON_PASSWORDS = [
        '123456', 'password', '123456789', '12345678', '12345', '1234567',
        'qwerty', '1234567890', '1234', '111111', 'admin', 'welcome', 'letmein',
        'iloveyou', 'abc123', 'monkey', 'dragon', 'password1', 'sunshine', 'master'
    ];

    // Toggle Visibility
    togglePasswordVisibility.addEventListener('click', () => {
        const isPassword = passwordInput.type === 'password';
        passwordInput.type = isPassword ? 'text' : 'password';
        eyeIcon.className = isPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
    });

    // Password Analysis Event Listener
    passwordInput.addEventListener('input', () => {
        analyzePassword(passwordInput.value);
    });

    // Password Analysis Logic
    async function analyzePassword(pwd) {
        if (!pwd) {
            resetAnalyzerUI();
            return;
        }

        const len = pwd.length;
        const hasUpper = /[A-Z]/.test(pwd);
        const hasLower = /[a-z]/.test(pwd);
        const hasNum = /[0-9]/.test(pwd);
        const hasSpec = /[^A-Za-z0-9]/.test(pwd);

        // Pattern detection (common passwords, sequential chars, repeated chars)
        const isCommon = COMMON_PASSWORDS.some(cp => pwd.toLowerCase().includes(cp));
        const isSequential = /(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789|qwe|wer|ert|rty|tyu|yui|uio|iop)/i.test(pwd);
        const isRepeated = /(.)\1{2,}/.test(pwd); // 3+ same chars in a row
        const hasPatternIssue = isCommon || isSequential || isRepeated;

        // Update Checklist UI
        updateChecklistItem(reqLength, len >= 12, "At least 12 characters long");
        updateChecklistItem(reqUpper, hasUpper, "Contains uppercase letters (A-Z)");
        updateChecklistItem(reqLower, hasLower, "Contains lowercase letters (a-z)");
        updateChecklistItem(reqNum, hasNum, "Contains numbers (0-9)");
        updateChecklistItem(reqSpec, hasSpec, "Contains special symbols (!@#$%^&*)");
        updateChecklistItem(reqPattern, !hasPatternIssue, "Free from common patterns / dictionary words");

        // Compute Entropy
        let poolSize = 0;
        if (hasLower) poolSize += 26;
        if (hasUpper) poolSize += 26;
        if (hasNum) poolSize += 10;
        if (hasSpec) poolSize += 32;
        if (poolSize === 0) poolSize = 1;

        const entropy = Math.floor(len * Math.log2(poolSize));
        entropyValue.textContent = `${entropy} bits`;

        // Compute Crack Time Estimate (Assuming ~10^10 attempts/sec offline cracking)
        const totalCombinations = Math.pow(poolSize, len);
        const secondsToCrack = totalCombinations / 10000000000;
        crackTimeValue.textContent = formatCrackTime(secondsToCrack, isCommon);

        // Compute SHA-256 Hash Preview
        const hash = await computeSHA256(pwd);
        hashValue.textContent = hash;

        // Determine Strength Grade
        let score = 0;
        if (len >= 8) score++;
        if (len >= 12) score++;
        if (len >= 16) score++;
        if (hasUpper && hasLower) score++;
        if (hasNum) score++;
        if (hasSpec) score++;
        if (!hasPatternIssue) score++;

        let gradeClass = 'very-weak';
        let gradeLabel = 'Very Weak';

        if (isCommon) {
            gradeClass = 'very-weak';
            gradeLabel = 'Compromised / Very Weak';
        } else if (entropy < 28 || len < 6) {
            gradeClass = 'very-weak';
            gradeLabel = 'Very Weak';
        } else if (entropy < 45 || score <= 3) {
            gradeClass = 'weak';
            gradeLabel = 'Weak';
        } else if (entropy < 65 || score <= 5) {
            gradeClass = 'medium';
            gradeLabel = 'Medium';
        } else if (entropy < 85 || score <= 6) {
            gradeClass = 'strong';
            gradeLabel = 'Strong';
        } else {
            gradeClass = 'very-strong';
            gradeLabel = 'Very Strong';
        }

        strengthText.className = `strength-status ${gradeClass}`;
        strengthText.textContent = gradeLabel;

        meterFill.className = `meter-fill ${gradeClass}`;

        // Generate Recommendations / Suggestions
        generateSuggestions(pwd, len, hasUpper, hasLower, hasNum, hasSpec, isCommon, isSequential, isRepeated, entropy);
    }

    function updateChecklistItem(elem, isValid, text) {
        if (isValid) {
            elem.className = 'valid';
            elem.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${text}`;
        } else {
            elem.className = '';
            elem.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> ${text}`;
        }
    }

    function resetAnalyzerUI() {
        strengthText.className = 'strength-status default';
        strengthText.textContent = 'Enter Password';
        meterFill.className = 'meter-fill width-0';
        entropyValue.textContent = '0 bits';
        crackTimeValue.textContent = 'Instant';
        hashValue.textContent = 'e3b0c44298fc1c149...';

        updateChecklistItem(reqLength, false, "At least 12 characters long");
        updateChecklistItem(reqUpper, false, "Contains uppercase letters (A-Z)");
        updateChecklistItem(reqLower, false, "Contains lowercase letters (a-z)");
        updateChecklistItem(reqNum, false, "Contains numbers (0-9)");
        updateChecklistItem(reqSpec, false, "Contains special symbols (!@#$%^&*)");
        updateChecklistItem(reqPattern, false, "Free from common patterns / dictionary words");

        suggestionsList.innerHTML = '<li>Start typing a password above to view personalized security recommendations.</li>';
    }

    function generateSuggestions(pwd, len, hasUpper, hasLower, hasNum, hasSpec, isCommon, isSequential, isRepeated, entropy) {
        const tips = [];
        if (isCommon) {
            tips.push('⚠️ This password appears in known breach databases or common password lists. Avoid using it!');
        }
        if (len < 12) {
            tips.push(`Increase password length by at least ${12 - len} characters (minimum recommended: 12-16 characters).`);
        }
        if (!hasUpper) tips.push('Add uppercase letters (A-Z) to expand character diversity.');
        if (!hasLower) tips.push('Add lowercase letters (a-z).');
        if (!hasNum) tips.push('Include numerical digits (0-9).');
        if (!hasSpec) tips.push('Add special symbols such as @, #, $, %, or &.');
        if (isSequential) tips.push('Avoid sequential patterns like "abc", "123", or keyboard rows like "qwerty".');
        if (isRepeated) tips.push('Avoid repeated characters (e.g., "aaa" or "111").');

        if (tips.length === 0) {
            tips.push('🎉 Excellent password! High entropy and meets all security best practices.');
        }

        suggestionsList.innerHTML = tips.map(tip => `<li>${tip}</li>`).join('');
    }

    function formatCrackTime(seconds, isCommon) {
        if (isCommon || seconds < 1) return 'Instant (< 1 sec)';
        if (seconds < 60) return `${Math.round(seconds)} seconds`;
        if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
        if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
        if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
        if (seconds < 31536000 * 100) return `${Math.round(seconds / 31536000)} years`;
        if (seconds < 31536000 * 1000000) return `${Math.round(seconds / (31536000 * 1000))} centuries`;
        return 'Millions of Centuries';
    }

    async function computeSHA256(str) {
        try {
            const encoder = new TextEncoder();
            const data = encoder.encode(str);
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        } catch (e) {
            return 'SHA-256 Unavailable';
        }
    }

    // Generator Slider
    lengthSlider.addEventListener('input', () => {
        lengthDisplay.textContent = lengthSlider.value;
    });

    // Generate Password Logic
    generateBtn.addEventListener('click', generatePassword);

    function generatePassword() {
        const length = parseInt(lengthSlider.value, 10);
        let upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        let lowerChars = 'abcdefghijklmnopqrstuvwxyz';
        let numberChars = '0123456789';
        let symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

        if (excAmbiguous.checked) {
            upperChars = upperChars.replace(/[IO]/g, '');
            lowerChars = lowerChars.replace(/[l]/g, '');
            numberChars = numberChars.replace(/[01]/g, '');
        }

        let charPool = '';
        const requiredChars = [];

        if (incUpper.checked) {
            charPool += upperChars;
            requiredChars.push(getRandomChar(upperChars));
        }
        if (incLower.checked) {
            charPool += lowerChars;
            requiredChars.push(getRandomChar(lowerChars));
        }
        if (incNumbers.checked) {
            charPool += numberChars;
            requiredChars.push(getRandomChar(numberChars));
        }
        if (incSymbols.checked) {
            charPool += symbolChars;
            requiredChars.push(getRandomChar(symbolChars));
        }

        if (!charPool) {
            alert('Please select at least one character set!');
            return;
        }

        let result = [...requiredChars];
        const array = new Uint32Array(length - requiredChars.length);
        crypto.getRandomValues(array);

        for (let i = 0; i < array.length; i++) {
            result.push(charPool[array[i] % charPool.length]);
        }

        // Shuffle result using Fisher-Yates
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }

        const pass = result.join('');
        generatedPassword.textContent = pass;
    }

    function getRandomChar(str) {
        const array = new Uint32Array(1);
        crypto.getRandomValues(array);
        return str[array[0] % str.length];
    }

    // Copy to Clipboard
    copyBtn.addEventListener('click', () => {
        const textToCopy = generatedPassword.textContent;
        if (textToCopy === 'Click Generate below' || !textToCopy) return;

        navigator.clipboard.writeText(textToCopy).then(() => {
            const origText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
            copyBtn.style.backgroundColor = '#10b981';
            setTimeout(() => {
                copyBtn.innerHTML = origText;
                copyBtn.style.backgroundColor = '';
            }, 2000);
        });
    });

    // Use Generated Password in Analyzer
    useGeneratedBtn.addEventListener('click', () => {
        const pass = generatedPassword.textContent;
        if (pass && pass !== 'Click Generate below') {
            passwordInput.value = pass;
            analyzePassword(pass);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    // Initial Generation on Load
    generatePassword();
});
