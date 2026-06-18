const passwordInput = document.getElementById("password");
const lengthSlider = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");

const uppercase = document.getElementById("uppercase");
const lowercase = document.getElementById("lowercase");
const numbers = document.getElementById("numbers");
const symbols = document.getElementById("symbols");

const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const showBtn = document.getElementById("showBtn");
const themeBtn = document.getElementById("themeBtn");

const strengthText = document.getElementById("strengthText");
const strengthFill = document.getElementById("strengthFill");
const entropyText = document.getElementById("entropyText");

const historyList = document.getElementById("historyList");
const toast = document.getElementById("toast");

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+-=[]{}|;:,.<>?";

let passwordHistory = [];

function secureRandom(max) {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    return array[0] % max;
}

function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = secureRandom(i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

function calculateStrength(password) {

    let poolSize = 0;

    if (uppercase.checked) poolSize += 26;
    if (lowercase.checked) poolSize += 26;
    if (numbers.checked) poolSize += 10;
    if (symbols.checked) poolSize += SYMBOLS.length;

    const entropy = Math.round(
        password.length * Math.log2(poolSize || 1)
    );

    let percentage = Math.min(
        Math.round((entropy / 128) * 100),
        100
    );

    entropyText.textContent =
        `Security Score: ${percentage}%`;

    strengthFill.style.width =
        `${percentage}%`;

    if (percentage < 40) {

        strengthText.textContent = "Weak";
        strengthFill.style.background = "#ef4444";

    } else if (percentage < 75) {

        strengthText.textContent = "Medium";
        strengthFill.style.background = "#f59e0b";

    } else {

        strengthText.textContent = "Strong";
        strengthFill.style.background = "#22c55e";
    }
}

function updateHistory(password) {

    passwordHistory.unshift(password);

    if (passwordHistory.length > 5) {
        passwordHistory.pop();
    }

    historyList.innerHTML = "";

    passwordHistory.forEach(item => {

        const li = document.createElement("li");
        li.textContent = item;

        historyList.appendChild(li);
    });
}

function generatePassword() {

    let charPool = "";
    let guaranteed = [];

    if (uppercase.checked) {
        charPool += UPPER;
        guaranteed.push(
            UPPER[secureRandom(UPPER.length)]
        );
    }

    if (lowercase.checked) {
        charPool += LOWER;
        guaranteed.push(
            LOWER[secureRandom(LOWER.length)]
        );
    }

    if (numbers.checked) {
        charPool += NUMBERS;
        guaranteed.push(
            NUMBERS[secureRandom(NUMBERS.length)]
        );
    }

    if (symbols.checked) {
        charPool += SYMBOLS;
        guaranteed.push(
            SYMBOLS[secureRandom(SYMBOLS.length)]
        );
    }

    if (!charPool) {

        passwordInput.value =
            "Select at least one option";

        strengthText.textContent = "--";
        strengthFill.style.width = "0%";

        return;
    }

    const length =
        Number(lengthSlider.value);

    let passwordArray = [...guaranteed];

    while (passwordArray.length < length) {

        passwordArray.push(
            charPool[
                secureRandom(charPool.length)
            ]
        );
    }

    shuffleArray(passwordArray);

    const password =
        passwordArray.join("");

    passwordInput.value = password;

    calculateStrength(password);

    updateHistory(password);
}

function showToast() {

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}

copyBtn.addEventListener("click", async () => {

    if (!passwordInput.value) return;

    try {

        await navigator.clipboard.writeText(
            passwordInput.value
        );

        showToast();

    } catch (error) {

        console.error(error);
    }
});

showBtn.addEventListener("click", () => {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        showBtn.textContent = "🙈";

    } else {

        passwordInput.type = "password";
        showBtn.textContent = "👁";
    }
});

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("light");

    const isLight =
        document.body.classList.contains("light");

    localStorage.setItem(
        "theme",
        isLight ? "light" : "dark"
    );

    themeBtn.textContent =
        isLight ? "☀️" : "🌙";
});

generateBtn.addEventListener(
    "click",
    generatePassword
);

lengthSlider.addEventListener(
    "input",
    () => {

        lengthValue.textContent =
            lengthSlider.value;

        generatePassword();
    }
);

[
    uppercase,
    lowercase,
    numbers,
    symbols
].forEach(option => {

    option.addEventListener(
        "change",
        generatePassword
    );
});

window.addEventListener("load", () => {

    const savedTheme =
        localStorage.getItem("theme");

    if (savedTheme === "light") {

        document.body.classList.add("light");
        themeBtn.textContent = "☀️";
    }

    lengthValue.textContent =
        lengthSlider.value;

    generatePassword();
});

document.addEventListener(
    "keydown",
    (event) => {

        if (
            event.ctrlKey &&
            event.key.toLowerCase() === "g"
        ) {
            generatePassword();
        }
    }
);