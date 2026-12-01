let current = "0";      // number on the screen
let previous = "";      // first number
let operator = "";      // + - × ÷
let resetNext = false;  // true when the next digit should start a new number
let history = [];

const big = document.getElementById("big");
const small = document.getElementById("small");
const historyList = document.getElementById("historyList");

// load saved history (if the browser allows it)
try {
    history = JSON.parse(localStorage.getItem("calcHistory")) || [];
} catch (e) {
    history = [];
}

function updateScreen() {
    big.textContent = current;
    small.textContent = previous + " " + operator;

    // smaller text for long numbers
    if (current.length > 14) {
        big.style.fontSize = "22px";
    } else if (current.length > 9) {
        big.style.fontSize = "28px";
    } else {
        big.style.fontSize = "38px";
    }

    // highlight the operator that is waiting for the next number
    const opButtons = document.querySelectorAll(".operator[data-op]");
    opButtons.forEach(function (btn) {
        if (resetNext && btn.dataset.op === operator) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });
}

function pressNumber(n) {
    if (current === "Error") clearAll();

    if (resetNext) {
        current = "0";
        resetNext = false;
    }

    if (current === "0") {
        current = n;
    } else if (current.length < 12) {
        current = current + n;
    }
    updateScreen();
}

function pressDot() {
    if (current === "Error") clearAll();

    if (resetNext) {
        current = "0";
        resetNext = false;
    }

    // only one dot allowed in a number
    if (!current.includes(".")) {
        current = current + ".";
    }
    updateScreen();
}

function pressOperator(op) {
    if (current === "Error") clearAll();

    // operator already pressed -> just change it
    if (operator !== "" && resetNext) {
        operator = op;
        updateScreen();
        return;
    }

    // 5 + 3 then pressing × -> calculate 5 + 3 first
    if (operator !== "") {
        calculate();
        if (current === "Error") {
            updateScreen();
            return;
        }
    }

    previous = current;
    operator = op;
    resetNext = true;
    updateScreen();
}

function calculate() {
    const a = parseFloat(previous);
    const b = parseFloat(current);
    let result;

    if (operator === "+") {
        result = a + b;
    } else if (operator === "-") {
        result = a - b;
    } else if (operator === "×") {
        result = a * b;
    } else if (operator === "÷") {
        if (b === 0) {
            current = "Error";
            previous = "";
            operator = "";
            return;
        }
        result = a / b;
    }

    // rounding so that 0.1 + 0.2 shows 0.3
    current = String(Math.round(result * 10000000000) / 10000000000);
}

function equals() {
    if (operator === "" || resetNext) return;

    const expression = previous + " " + operator + " " + current;

    calculate();

    if (current !== "Error") {
        addToHistory(expression, current);
    }

    previous = "";
    operator = "";
    resetNext = true;
    updateScreen();

    // show the full expression above the result
    if (current !== "Error") {
        small.textContent = expression + " =";
    }
}

function clearAll() {
    current = "0";
    previous = "";
    operator = "";
    resetNext = false;
    updateScreen();
}

function backspace() {
    if (current === "Error") {
        clearAll();
        return;
    }
    if (resetNext) return;

    current = current.slice(0, -1);
    if (current === "" || current === "-") {
        current = "0";
    }
    updateScreen();
}

function percent() {
    if (current === "Error") return;
    current = String(parseFloat(current) / 100);
    updateScreen();
}

function negate() {
    if (current === "Error" || current === "0") return;

    if (current.startsWith("-")) {
        current = current.slice(1);
    } else {
        current = "-" + current;
    }
    updateScreen();
}

/* ---------- History ---------- */

function addToHistory(expression, result) {
    history.unshift({ expression: expression, result: result });

    // keep only the last 20 calculations
    if (history.length > 20) {
        history.pop();
    }

    saveHistory();
    showHistory();
}

function saveHistory() {
    try {
        localStorage.setItem("calcHistory", JSON.stringify(history));
    } catch (e) {
        // storage not available, history just won't be saved
    }
}

function showHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = "No calculations yet";
        historyList.appendChild(empty);
        return;
    }

    history.forEach(function (item) {
        const li = document.createElement("li");

        const exp = document.createElement("span");
        exp.className = "exp";
        exp.textContent = item.expression + " =";

        const res = document.createElement("span");
        res.className = "res";
        res.textContent = item.result;

        li.appendChild(exp);
        li.appendChild(res);

        // clicking an old result puts it back on the screen
        li.addEventListener("click", function () {
            current = item.result;
            previous = "";
            operator = "";
            resetNext = true;
            updateScreen();
        });

        historyList.appendChild(li);
    });
}

function clearHistory() {
    history = [];
    saveHistory();
    showHistory();
}

/* ---------- Keyboard support ---------- */

document.addEventListener("keydown", function (e) {
    if (/^[0-9]$/.test(e.key)) {
        pressNumber(e.key);
    } else if (e.key === ".") {
        pressDot();
    } else if (e.key === "+") {
        pressOperator("+");
    } else if (e.key === "-") {
        pressOperator("-");
    } else if (e.key === "*") {
        pressOperator("×");
    } else if (e.key === "/") {
        e.preventDefault();
        pressOperator("÷");
    } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        equals();
    } else if (e.key === "Backspace") {
        backspace();
    } else if (e.key === "Escape") {
        clearAll();
    }
});

showHistory();
updateScreen();