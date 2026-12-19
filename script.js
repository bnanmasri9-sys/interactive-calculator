
const display = document.getElementById("display");
const buttons = document.querySelector(".buttons");

let expression = "";
let justCalculated = false;

// تحديث شاشة الآلة الحاسبة
function updateDisplay() {
    display.value = expression || "0";
}

// إضافة رقم أو عملية حسابية
function appendValue(value) {

    if (justCalculated && /[0-9.]/.test(value)) {
        expression = "";
    }

    justCalculated = false;

    const operators = ["+", "-", "*", "/"];

    if (operators.includes(value)) {
        if (expression === "" && value !== "-") return;

        if (operators.includes(expression.slice(-1))) {
            expression = expression.slice(0, -1);
        }

        expression += value;
        updateDisplay();
        return;
    }

    if (value === ".") {
        const currentNumber = expression.split(/[+\-*/]/).pop();

        if (currentNumber.includes(".")) return;

        if (currentNumber === "") {
            expression += "0";
        }
    }

    if (expression === "0" && value !== ".") {
        expression = "";
    }

    expression += value;
    updateDisplay();
}

// مسح جميع الأرقام
function clearDisplay() {
    expression = "";
    justCalculated = false;
    updateDisplay();
}

// حذف آخر رقم
function deleteLast() {
    expression = expression.slice(0, -1);
    justCalculated = false;
    updateDisplay();
}

// حساب النسبة المئوية
function calculatePercent() {

    if (!expression) return;

    const match = expression.match(/(\d+\.?\d*)$/);

    if (!match) return;

    const number = Number(match[0]);
    const percentage = number / 100;

    expression =
        expression.slice(0, -match[0].length) + percentage;

    updateDisplay();
}

// تنفيذ العملية الحسابية
function calculateResult() {

    if (!expression) return;

    try {

        const safeExpression = expression.replace(/\s/g, "");

        // السماح بالأرقام والعمليات الحسابية فقط
        if (!/^[0-9+\-*/.]+$/.test(safeExpression)) {
            throw new Error("Invalid expression");
        }

        if (/[+\-*/.]$/.test(safeExpression)) {
            return;
        }

        const result = Function(
            '"use strict"; return (' + safeExpression + ')'
        )();

        if (!Number.isFinite(result)) {
            throw new Error("Math error");
        }

        expression = String(
            Number(result.toFixed(10))
        );

        justCalculated = true;
        updateDisplay();

    } catch (error) {

        display.value = "خطأ";
        expression = "";
        justCalculated = false;

    }
}

// التعامل مع أزرار الآلة الحاسبة
buttons.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const value = button.dataset.value;
    const action = button.dataset.action;

    if (value !== undefined) {
        appendValue(value);
    }

    if (action === "clear") {
        clearDisplay();
    }

    if (action === "delete") {
        deleteLast();
    }

    if (action === "percent") {
        calculatePercent();
    }

    if (action === "calculate") {
        calculateResult();
    }

});

// اختصارات لوحة المفاتيح
document.addEventListener("keydown", function(event) {

    const key = event.key;

    if (/^[0-9]$/.test(key)) {
        appendValue(key);
    }

    else if (["+", "-", "*", "/"].includes(key)) {
        appendValue(key);
    }

    else if (key === ".") {
        appendValue(".");
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculateResult();
    }

    else if (key === "Escape") {
        clearDisplay();
    }

    else if (key === "Backspace") {
        deleteLast();
    }

    else if (key === "%") {
        calculatePercent();
    }

});
