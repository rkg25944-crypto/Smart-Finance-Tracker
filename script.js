


const form = document.getElementById("transaction-form");

const incomeDisplay = document.getElementById("income");
const expensesDisplay = document.getElementById("expenses");
const savingsDisplay = document.getElementById("savings");

const transactionList = document.getElementById("transaction-list");

// Load saved transactions
let transactions = [];

try {
    transactions = JSON.parse(
        localStorage.getItem("transactions")
    ) || [];

    if (!Array.isArray(transactions)) {
        transactions = [];
    }
} catch (error) {
    transactions = [];
}

// Format currency
function formatRupees(amount) {
    return "₹" + Number(amount).toFixed(2);
}

// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Chart variables
let incomeExpenseChart = null;
let categoryChart = null;

// Update dashboard
function updateDashboard() {

    let totalIncome = 0;
    let totalExpenses = 0;

    transactionList.innerHTML = "";

    transactions.forEach(function(transaction, index) {

        transaction.amount = Number(transaction.amount);

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else if (transaction.type === "expense") {
            totalExpenses += transaction.amount;
        }

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = transaction.description;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = transaction.category;

        const typeCell = document.createElement("td");
        typeCell.textContent = transaction.type;

        const amountCell = document.createElement("td");
        amountCell.textContent = formatRupees(transaction.amount);

        const dateCell = document.createElement("td");
        dateCell.textContent = transaction.date || "Old transaction";

        // Delete button
        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.style.backgroundColor = "#dc2626";

        deleteButton.addEventListener("click", function() {

            if (confirm("Are you sure you want to delete this transaction?")) {

                transactions.splice(index, 1);

                saveTransactions();
                updateDashboard();
            }
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(descriptionCell);
        row.appendChild(categoryCell);
        row.appendChild(typeCell);
        row.appendChild(amountCell);
        row.appendChild(dateCell);
        row.appendChild(actionCell);

        transactionList.appendChild(row);
    });

    // Empty message
    if (transactions.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "No transactions yet";

        row.appendChild(cell);
        transactionList.appendChild(row);
    }

    // Dashboard calculations
    const savings = totalIncome - totalExpenses;

    incomeDisplay.textContent = formatRupees(totalIncome);
    expensesDisplay.textContent = formatRupees(totalExpenses);
    savingsDisplay.textContent = formatRupees(savings);

    // Update charts and monthly report
    updateCharts(totalIncome, totalExpenses);
    updateMonthlyReport();
}

// Update charts
function updateCharts(totalIncome, totalExpenses) {

    if (typeof Chart === "undefined") {
        console.error("Chart.js is not connected.");
        return;
    }

    const firstCanvas = document.getElementById("incomeExpenseChart");
    const secondCanvas = document.getElementById("categoryChart");

    if (!firstCanvas || !secondCanvas) {
        console.error("Chart canvas elements are missing.");
        return;
    }

    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }

    incomeExpenseChart = new Chart(firstCanvas, {
        type: "bar",
        data: {
            labels: ["Income", "Expenses"],
            datasets: [{
                label: "Amount in Rupees",
                data: [totalIncome, totalExpenses],
                backgroundColor: ["#16a34a", "#dc2626"]
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Category-wise expense chart
    const categoryTotals = {};

    transactions.forEach(function(transaction) {

        if (transaction.type === "expense") {

            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0)
                + Number(transaction.amount);
        }
    });

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(secondCanvas, {
        type: "pie",
        data: {
            labels: Object.keys(categoryTotals),
            datasets: [{
                label: "Expenses",
                data: Object.values(categoryTotals)
            }]
        },
        options: {
            responsive: true
        }
    });
}

// Add transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = document
        .getElementById("description").value.trim();

    const amount = Number(
        document.getElementById("amount").value
    );

    const type = document.getElementById("type").value;

    const category = document.getElementById("category").value;

    const date = document.getElementById("date").value;

    if (
        description === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !["income", "expense"].includes(type) ||
        date === ""
    ) {
        alert("Please enter valid details.");
        return;
    }

    const transaction = {
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();
    updateDashboard();

    form.reset();

    alert("Transaction added successfully!");
});

// Export transactions to CSV
const exportButton = document.getElementById("export-btn");

if (exportButton) {

    exportButton.addEventListener("click", function() {

        if (transactions.length === 0) {
            alert("No transactions available to export!");
            return;
        }

        let csv = "Description,Amount,Type,Category,Date\n";

        transactions.forEach(function(transaction) {

            const description = String(transaction.description)
                .replace(/"/g, '""');

            const category = String(transaction.category)
                .replace(/"/g, '""');

            csv += `"${description}",${transaction.amount},${transaction.type},"${category}",${transaction.date || ""}\n`;
        });

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "finance-transactions.csv";

        link.click();

        URL.revokeObjectURL(url);

        alert("CSV file downloaded successfully!");
    });
}

// Monthly report
const reportMonth = document.getElementById("report-month");

function updateMonthlyReport() {

    if (!reportMonth) return;

    const selectedMonth = reportMonth.value;

    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    transactions.forEach(function(transaction) {

        if (
            transaction.date &&
            transaction.date.slice(0, 7) === selectedMonth
        ) {

            if (transaction.type === "income") {
                monthlyIncome += Number(transaction.amount);
            } else if (transaction.type === "expense") {
                monthlyExpenses += Number(transaction.amount);
            }
        }
    });

    document.getElementById("monthly-income").textContent =
        formatRupees(monthlyIncome);

    document.getElementById("monthly-expenses").textContent =
        formatRupees(monthlyExpenses);

    document.getElementById("monthly-savings").textContent =
        formatRupees(monthlyIncome - monthlyExpenses);
}

// Set current month
if (reportMonth) {

    const now = new Date();

    const currentMonth =
        now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0");

    reportMonth.value = currentMonth;

    reportMonth.addEventListener("change", updateMonthlyReport);
}

// Display saved transactions
updateDashboard();

