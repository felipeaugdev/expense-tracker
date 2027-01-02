const API_BASE_URL = "/api/expenses";

let categoryChart = null;

const CATEGORY_COLORS = {
  FOOD: "#10b981",
  TRANSPORTATION: "#3b82f6",
  UTILITIES: "#f59e0b",
  HOUSING: "#6366f1",
  ENTERTAINMENT: "#ec4899",
  HEALTHCARE: "#ef4444",
  SHOPPING: "#8b5cf6",
  OTHER: "#64748b",
};

const TRANSLATIONS = {
  en: {
    title: "Expense Tracker",
    subtitle: "Personal spending analytics and history",
    apiConnected: "API Connected",
    currentMonth: "Current Month",
    previousMonth: "Previous Month",
    vsLastMonth: "vs. Last Month",
    addExpense: "Add Expense",
    amountLabel: "Amount",
    categoryLabel: "Category",
    descriptionLabel: "Description",
    descriptionPlaceholder: "e.g. Groceries",
    saveExpense: "Save Expense",
    spendingByCategory: "Spending by Category",
    recentTransactions: "Recent Transactions",
    filterAllTime: "All Time",
    filter7Days: "Last 7 Days",
    filter14Days: "Last 14 Days",
    filter30Days: "Last 30 Days",
    thDate: "Date",
    thDescription: "Description",
    thCategory: "Category",
    thAmount: "Amount",
    thAction: "Action",
    noTransactions: "No transactions found",
    deleteBtn: "Delete",
    deleteConfirm: "Are you sure you want to delete this expense?",
    stopRecurringConfirm:
      "This expense repeats every {n} days.\nDo you also want to stop future occurrences?",
    invalidAmount:
      "Please enter a valid positive amount (e.g. 5.99 or 1234.56)",
    categories: {
      FOOD: "Food",
      TRANSPORTATION: "Transportation",
      UTILITIES: "Utilities",
      HOUSING: "Housing",
      ENTERTAINMENT: "Entertainment",
      HEALTHCARE: "Healthcare",
      SHOPPING: "Shopping",
      OTHER: "Other",
    },
    showMore: "Show more",
    editBtn: "Edit",
    editExpenseTitle: "Edit Expense",
    saveChanges: "Save Changes",
    login: "Log In",
    register: "Register",
    usernameLabel: "Username",
    passwordLabel: "Password",
    loginButton: "Log In",
    registerButton: "Register",
    authButton: "Log In / Register",
    logoutSuffix: "(Logout)",
    accountCreated: "Account created! Please log in.",
    invalidCredentials: "Invalid username or password",
    usernameTaken: "Username is already taken",
    registrationFailed: "Registration failed",
    sessionExpired: "Your session has expired. Please log in again.",
    budgetsTitle: "Budgets",
    setEditBudgets: "+ Set / Edit",
    noBudgets: "No budgets set yet",
    manageBudgets: "Manage Budgets",
    addNewBudget: "Add new budget",
    monthlyLimit: "Monthly Limit",
    addBudget: "Add Budget",
    deleteBudgetConfirm: "Delete this budget?",
    mustBeLoggedInBudgets: "You must be logged in to manage budgets",
    limitReached: "Limit reached",
    couldNotLoadBudgets: "Could not load budgets",
    newCategory: "+ New category",
    categoryNamePlaceholder: "e.g. Gym",
    addCategory: "Add",
    cancel: "Cancel",
    mustBeLoggedInCategory: "You must be logged in to create a category",
    enterCategoryName: "Please enter a category name",
    repeatEvery: "Repeat every",
    days7: "7 days",
    days14: "14 days",
    days30: "30 days",
    exportImport: "Export / Import",
    exportDescription: "Download all your expenses as a CSV file.",
    exportCsv: "Export CSV",
    importDescription: "Import expenses from a CSV file.",
    importCsv: "Import CSV",
    importTooltip:
      "Expected format: Date,Description,Category,Amount\nExample:\n2025-10-15,Groceries,FOOD,45.90\n2025-10-16,Uber,TRANSPORTATION,12.50\n\n- Date must be YYYY-MM-DD\n- Amount must be a positive number\n- Unknown categories become OTHER",
    importFinished: "Import finished — Added: {added}, Failed: {failed}",
    adminButton: "Admin",
    adminTitle: "Admin Panel",
    adminUsersHeading: "Users",
    adminThUsername: "Username",
    adminThRole: "Role",
    adminThActions: "Actions",
    adminPrev: "Previous",
    adminNext: "Next",
    adminPageInfo: "Page {page} of {total}",
    adminYou: "(you)",
    adminPromote: "Promote",
    adminDemote: "Demote",
    adminRoleChanged: "Role updated",
    adminForbidden: "You no longer have admin permissions",
    adminLoadError: "Could not load users",
    adminActionError: "The action could not be completed",
    adminDelete: "Delete",
    adminDemoteFirst: "Demote this admin before deleting",
    adminDeletePrompt:
      'This permanently deletes the user "{name}" and ALL their data (expenses, recurring expenses, budgets and categories).\n\nType the username to confirm:',
    adminDeleteMismatch: "Deletion cancelled: the name did not match",
    adminUserDeleted: "User deleted",
    adminMaintenanceHeading: "Maintenance",
    adminGenerateRecurring: "Generate due recurring expenses",
    adminGenerateHint:
      "This runs automatically every night. Use the button to run it now.",
    adminRecurringGenerated: "{count} recurring expense(s) generated",
  },
  pt: {
    title: "Controle de Despesas",
    subtitle: "Análise e histórico de gastos pessoais",
    apiConnected: "API Conectada",
    currentMonth: "Mês Atual",
    previousMonth: "Mês Anterior",
    vsLastMonth: "vs. Mês Anterior",
    addExpense: "Adicionar Despesa",
    amountLabel: "Valor",
    categoryLabel: "Categoria",
    descriptionLabel: "Descrição",
    descriptionPlaceholder: "ex: Supermercado",
    saveExpense: "Salvar Despesa",
    spendingByCategory: "Gastos por Categoria",
    recentTransactions: "Transações Recentes",
    filterAllTime: "Todo o período",
    filter7Days: "Últimos 7 dias",
    filter14Days: "Últimos 14 dias",
    filter30Days: "Últimos 30 dias",
    thDate: "Data",
    thDescription: "Descrição",
    thCategory: "Categoria",
    thAmount: "Valor",
    thAction: "Ação",
    noTransactions: "Nenhuma transação encontrada",
    deleteBtn: "Excluir",
    deleteConfirm: "Tem certeza de que deseja excluir esta despesa?",
    stopRecurringConfirm:
      "Esta despesa se repete a cada {n} dias.\nTambém deseja encerrar as próximas ocorrências?",
    invalidAmount:
      "Por favor, insira um valor positivo válido (ex: 5,99 ou 1234,56)",
    categories: {
      FOOD: "Alimentação",
      TRANSPORTATION: "Transporte",
      UTILITIES: "Contas / Serviços",
      HOUSING: "Moradia",
      ENTERTAINMENT: "Lazer",
      HEALTHCARE: "Saúde",
      SHOPPING: "Compras",
      OTHER: "Outros",
    },
    showMore: "Mostrar mais",
    editBtn: "Editar",
    editExpenseTitle: "Editar Despesa",
    saveChanges: "Salvar Alterações",
    login: "Entrar",
    register: "Registrar",
    usernameLabel: "Nome de usuário",
    passwordLabel: "Senha",
    loginButton: "Entrar",
    registerButton: "Registrar",
    authButton: "Entrar / Registrar",
    logoutSuffix: "(Sair)",
    accountCreated: "Conta criada! Por favor, faça login.",
    invalidCredentials: "Usuário ou senha inválidos",
    usernameTaken: "Nome de usuário já está em uso",
    registrationFailed: "Falha ao criar conta",
    sessionExpired: "Sua sessão expirou. Por favor, faça login novamente.",
    budgetsTitle: "Orçamentos",
    setEditBudgets: "+ Definir / Editar",
    noBudgets: "Nenhum orçamento definido",
    manageBudgets: "Gerenciar Orçamentos",
    addNewBudget: "Adicionar novo orçamento",
    monthlyLimit: "Limite mensal",
    addBudget: "Adicionar Orçamento",
    deleteBudgetConfirm: "Excluir este orçamento?",
    mustBeLoggedInBudgets:
      "Você precisa estar logado para gerenciar orçamentos",
    limitReached: "Limite atingido",
    couldNotLoadBudgets: "Não foi possível carregar os orçamentos",
    newCategory: "+ Nova categoria",
    categoryNamePlaceholder: "ex: Academia",
    addCategory: "Adicionar",
    cancel: "Cancelar",
    mustBeLoggedInCategory:
      "Você precisa estar logado para criar uma categoria",
    enterCategoryName: "Por favor, digite o nome da categoria",
    repeatEvery: "Repetir a cada",
    days7: "7 dias",
    days14: "14 dias",
    days30: "30 dias",
    exportImport: "Exportar / Importar",
    exportDescription: "Baixe todas as suas despesas em um arquivo CSV.",
    exportCsv: "Exportar CSV",
    importDescription: "Importe despesas a partir de um arquivo CSV.",
    importCsv: "Importar CSV",
    importTooltip:
      "Formato esperado: Data,Descrição,Categoria,Valor\nExemplo:\n2025-10-15,Supermercado,FOOD,45.90\n2025-10-16,Uber,TRANSPORTATION,12.50\n\n- A data deve estar no formato AAAA-MM-DD\n- O valor deve ser um número positivo\n- Categorias desconhecidas viram OTHER",
    importFinished:
      "Importação concluída — Adicionadas: {added}, Falhas: {failed}",
    adminButton: "Admin",
    adminTitle: "Painel do Administrador",
    adminUsersHeading: "Usuários",
    adminThUsername: "Usuário",
    adminThRole: "Perfil",
    adminThActions: "Ações",
    adminPrev: "Anterior",
    adminNext: "Próxima",
    adminPageInfo: "Página {page} de {total}",
    adminYou: "(você)",
    adminPromote: "Promover",
    adminDemote: "Rebaixar",
    adminRoleChanged: "Perfil atualizado",
    adminForbidden: "Você não tem mais permissões de administrador",
    adminLoadError: "Não foi possível carregar os usuários",
    adminActionError: "Não foi possível concluir a ação",
    adminDelete: "Excluir",
    adminDemoteFirst: "Rebaixe este admin antes de excluir",
    adminDeletePrompt:
      'Isso exclui permanentemente o usuário "{name}" e TODOS os seus dados (despesas, despesas recorrentes, orçamentos e categorias).\n\nDigite o nome de usuário para confirmar:',
    adminDeleteMismatch: "Exclusão cancelada: o nome não confere",
    adminUserDeleted: "Usuário excluído",
    adminMaintenanceHeading: "Manutenção",
    adminGenerateRecurring: "Gerar despesas recorrentes pendentes",
    adminGenerateHint:
      "Isso é executado automaticamente toda noite. Use o botão para executar agora.",
    adminRecurringGenerated: "{count} despesa(s) recorrente(s) gerada(s)",
  },
};

// ------- Safe HTML -------
// Prevents user input from being parsed as HTML. html`...` escapes every ${value} automatically.
// Only the literal parts written in this file are trusted.
class SafeHtml {
  constructor(markup) {
    this.markup = markup;
  }

  toString() {
    return this.markup;
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function html(strings, ...values) {
  let markup = strings[0];
  values.forEach((value, i) => {
    const safe = value instanceof SafeHtml ? value.markup : escapeHtml(value);
    markup += safe + strings[i + 1];
  });
  return new SafeHtml(markup);
}

// Only for markup written in this file, never for user data
function rawHtml(markup) {
  return new SafeHtml(markup);
}

let currentCurrency = localStorage.getItem("preferred_currency") || "USD";
let currentLang = localStorage.getItem("preferred_lang") || "en";
if (!TRANSLATIONS[currentLang]) {
  currentLang = "en";
}

let currentTheme = localStorage.getItem("preferred_theme");
if (!currentTheme) {
  currentTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

let authToken = localStorage.getItem("jwt_token") || null;
let currentUser = localStorage.getItem("current_user") || null;
let currentRole = localStorage.getItem("current_role") || null;

if (authToken && isTokenExpired(authToken)) {
  authToken = null;
  currentUser = null;
  currentRole = null;
  localStorage.removeItem("jwt_token");
  localStorage.removeItem("current_user");
  localStorage.removeItem("current_role");
}

let loadedExpenses = [];
let currentPage = 0;
let hasMore = false;

document.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  setupSettingsUI();
  applyLanguage();
  initDashboard();
  loadCategories();

  document
    .getElementById("expense-form")
    .addEventListener("submit", handleAddExpense);

  document.getElementById("filter-days").addEventListener("change", (e) => {
    const days = e.target.value;
    loadTransactions(days);
    loadCategoryTotals(days);
  });

  document
    .getElementById("edit-modal-close")
    ?.addEventListener("click", closeEditModal);
  document.getElementById("edit-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "edit-modal") closeEditModal();
  });
  document
    .getElementById("edit-form")
    ?.addEventListener("submit", handleEditSubmit);

  const authButton = document.getElementById("auth-button");
  if (authButton) {
    authButton.addEventListener("click", () => {
      if (authToken) {
        logout();
      } else {
        openAuthModal();
      }
    });
  }

  document
    .getElementById("show-more-btn")
    ?.addEventListener("click", async () => {
      currentPage += 1;
      const days = document.getElementById("filter-days").value;
      await loadTransactions(days, true);
    });

  document
    .getElementById("auth-modal-close")
    ?.addEventListener("click", closeAuthModal);

  document.getElementById("auth-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "auth-modal") closeAuthModal();
  });

  document
    .getElementById("tab-login")
    ?.addEventListener("click", () => switchAuthTab("login"));
  document
    .getElementById("tab-register")
    ?.addEventListener("click", () => switchAuthTab("register"));

  document
    .getElementById("auth-form")
    ?.addEventListener("submit", handleAuthSubmit);

  document
    .getElementById("admin-button")
    ?.addEventListener("click", openAdminModal);
  document
    .getElementById("admin-modal-close")
    ?.addEventListener("click", closeAdminModal);
  document.getElementById("admin-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "admin-modal") closeAdminModal();
  });

  document.getElementById("admin-prev")?.addEventListener("click", () => {
    adminPage = Math.max(adminPage - 1, 0);
    loadAdminUsers();
  });
  document.getElementById("admin-next")?.addEventListener("click", () => {
    adminPage += 1;
    loadAdminUsers();
  });

  document
    .getElementById("admin-generate-recurring")
    ?.addEventListener("click", generateRecurringNow);

  document
    .getElementById("show-new-category")
    ?.addEventListener("click", () => {
      if (!authToken) {
        alert(TRANSLATIONS[currentLang].mustBeLoggedInCategory);
        return;
      }

      document.getElementById("category").classList.add("hidden");
      document.getElementById("show-new-category").classList.add("hidden");
      document.getElementById("new-category-form").classList.remove("hidden");
      document.getElementById("new-category-name").focus();
    });

  document
    .getElementById("cancel-new-category")
    ?.addEventListener("click", () => {
      hideNewCategoryForm();
    });

  document
    .getElementById("add-category-btn")
    ?.addEventListener("click", async () => {
      const name = document.getElementById("new-category-name").value.trim();
      if (!name) {
        alert(TRANSLATIONS[currentLang].enterCategoryName);
        return;
      }

      try {
        const response = await apiFetch("/api/categories", {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({ name }),
        });

        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(err.message || "Failed to create category");
        }

        const newCategory = await response.json();

        await loadCategories();
        document.getElementById("category").value = newCategory.name;

        hideNewCategoryForm();
      } catch (err) {
        alert("Error creating category: " + err.message);
      }
    });

  document
    .getElementById("recurring-checkbox")
    ?.addEventListener("change", (e) => {
      document.getElementById("frequency-select").disabled = !e.target.checked;
    });

  document
    .getElementById("edit-recurring-checkbox")
    ?.addEventListener("change", (e) => {
      document.getElementById("edit-frequency-select").disabled =
        !e.target.checked;
    });

  document
    .getElementById("edit-budgets-btn")
    ?.addEventListener("click", openBudgetsModal);
  document
    .getElementById("budgets-modal-close")
    ?.addEventListener("click", closeBudgetsModal);
  document.getElementById("budgets-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "budgets-modal") closeBudgetsModal();
  });
  document
    .getElementById("add-budget-btn")
    ?.addEventListener("click", handleAddBudget);

  document
    .getElementById("export-import-btn")
    ?.addEventListener("click", openExportImportModal);

  document
    .getElementById("export-import-modal-close")
    ?.addEventListener("click", closeExportImportModal);

  document
    .getElementById("export-import-modal")
    ?.addEventListener("click", (e) => {
      if (e.target.id === "export-import-modal") closeExportImportModal();
    });

  document
    .getElementById("export-csv-btn")
    ?.addEventListener("click", handleExportCsv);

  document
    .getElementById("import-csv-btn")
    ?.addEventListener("click", handleImportCsv);

  updateAuthUI();
});

function setupSettingsUI() {
  const currencySelect = document.getElementById("currency-select");
  const langSelect = document.getElementById("language-select");
  const themeToggleBtn = document.getElementById("theme-toggle");

  currencySelect.value = currentCurrency;
  langSelect.value = currentLang;

  currencySelect.addEventListener("change", (e) => {
    currentCurrency = e.target.value;
    localStorage.setItem("preferred_currency", currentCurrency);
    updateAmountPlaceholder();
    initDashboard();
  });

  langSelect.addEventListener("change", (e) => {
    currentLang = e.target.value;
    localStorage.setItem("preferred_lang", currentLang);
    applyLanguage();
    initDashboard();
  });

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      currentTheme = currentTheme === "dark" ? "light" : "dark";
      localStorage.setItem("preferred_theme", currentTheme);
      applyTheme();

      const currentDays = document.getElementById("filter-days").value;
      loadCategoryTotals(currentDays);
    });
  }
}

function applyTheme() {
  const sun = document.getElementById("theme-icon-sun");
  const moon = document.getElementById("theme-icon-moon");

  if (currentTheme === "dark") {
    document.documentElement.classList.add("dark");
    sun?.classList.remove("hidden");
    moon?.classList.add("hidden");
  } else {
    document.documentElement.classList.remove("dark");
    sun?.classList.add("hidden");
    moon?.classList.remove("hidden");
  }
}

function applyLanguage() {
  document.documentElement.lang = currentLang;

  const dict = TRANSLATIONS[currentLang];

  document.querySelectorAll("[data-i18n]").forEach((elem) => {
    const key = elem.getAttribute("data-i18n");
    if (dict[key]) {
      elem.innerText = dict[key];
    }
  });

  const descInput = document.getElementById("description");
  if (descInput) {
    descInput.placeholder = dict.descriptionPlaceholder;
  }

  const categorySelect = document.getElementById("category");
  if (categorySelect) {
    Array.from(categorySelect.options).forEach((opt) => {
      if (dict.categories[opt.value]) {
        opt.text = dict.categories[opt.value];
      }
    });
  }

  const newCategoryInput = document.getElementById("new-category-name");
  if (newCategoryInput) {
    newCategoryInput.placeholder = dict.categoryNamePlaceholder;
  }

  const importHelp = document.querySelector(
    "#export-import-modal .cursor-help",
  );
  if (importHelp) {
    importHelp.title = dict.importTooltip;
  }

  updateAmountPlaceholder();
  updateAuthUI();
}

function updateAmountPlaceholder() {
  const input = document.getElementById("amount");
  if (!input) return;

  input.placeholder = currentCurrency === "BRL" ? "0,00" : "0.00";
}

async function apiFetch(url, options = {}) {
  const response = await fetch(url, options);
  if (response.status === 401 && authToken) {
    handleSessionExpired();
  }
  return response;
}

function handleSessionExpired() {
  logout();
  showToast(TRANSLATIONS[currentLang].sessionExpired, "error");
}

function getAuthHeaders() {
  const headers = { "Content-Type": "application/json" };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  return headers;
}

async function initDashboard() {
  const currentDays = document.getElementById("filter-days").value;
  await Promise.all([
    loadMonthlyReport(),
    loadCategoryTotals(currentDays),
    loadTransactions(currentDays),
    loadBudgets(),
  ]);
}

async function loadMonthlyReport() {
  try {
    const response = await apiFetch(`${API_BASE_URL}/monthly-report`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch monthly report");
    const report = await response.json();

    document.getElementById("current-month-total").innerText = formatCurrency(
      report.currentTotal || 0,
    );
    document.getElementById("previous-month-total").innerText = formatCurrency(
      report.previousTotal || 0,
    );

    const variance = report.percentageChange ?? 0;
    const varianceElem = document.getElementById("month-variance");

    let varianceColor = "text-slate-500 dark:text-slate-400";
    if (variance > 0) varianceColor = "text-amber-600 dark:text-amber-400";
    if (variance < 0) varianceColor = "text-emerald-600 dark:text-emerald-400";
    const sign = variance > 0 ? "+" : "";

    varianceElem.innerText = `${sign}${variance.toFixed(1)}%`;
    varianceElem.className = `text-3xl font-extrabold mt-2 ${varianceColor}`;
  } catch (err) {
    console.error("Error loading monthly report: ", err);
  }
}

async function loadCategoryTotals(days = "") {
  try {
    const url = days
      ? `${API_BASE_URL}/category-totals?days=${days}`
      : `${API_BASE_URL}/category-totals`;
    const response = await apiFetch(url, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch category totals");
    const totals = await response.json();

    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const labels = sorted.map(([key]) => key);
    const data = sorted.map(([, value]) => value);

    renderChart(labels, data);
  } catch (err) {
    console.error("Error loading category totals:", err);
  }
}

function renderChart(labels, data) {
  const ctx = document.getElementById("category-chart").getContext("2d");

  if (categoryChart) {
    categoryChart.destroy();
  }

  const isDark = currentTheme === "dark";
  const legendTextColor = isDark ? "#cbd5e1" : "#475569";
  const sliceBorderColor = isDark ? "#1e293b" : "#ffffff";

  const dict = TRANSLATIONS[currentLang];
  const translatedLabels = labels.map((key) => {
    const upper = key.toUpperCase();
    return (
      dict.categories[upper] ||
      key.charAt(0).toUpperCase() + key.slice(1).toLowerCase()
    );
  });

  const backgroundColors = labels.map(
    (label) => CATEGORY_COLORS[label.toUpperCase()] || "#94a3b8",
  );

  categoryChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: translatedLabels,
      datasets: [
        {
          data: data,
          backgroundColor: backgroundColors,
          borderColor: sliceBorderColor,
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: legendTextColor,
            padding: 16,
            usePointStyle: true,
            pointStyle: "circle",
          },
        },
        tooltip: {
          backgroundColor: isDark ? "#0f172a" : "#ffffff",
          titleColor: isDark ? "#f8fafc" : "#0f172a",
          bodyColor: isDark ? "#e2e8f0" : "#334155",
          borderColor: isDark ? "#334155" : "#e2e8f0",
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: (context) => ` ${formatCurrency(context.raw)}`,
          },
        },
      },
    },
  });
}

async function loadTransactions(days = "", append = false) {
  try {
    const tbody = document.getElementById("expense-table-body");
    const showMoreBtn = document.getElementById("show-more-btn");
    const dict = TRANSLATIONS[currentLang];

    const scrollContainer = tbody.closest(".overflow-y-auto");
    const previousScrollTop =
      append && scrollContainer ? scrollContainer.scrollTop : 0;

    if (!append) {
      loadedExpenses = [];
      currentPage = 0;
      tbody.innerHTML = "";
    }

    const params = new URLSearchParams();
    if (days) params.set("days", days);
    params.set("page", currentPage);
    params.set("size", 20);

    const url = `${API_BASE_URL}?${params.toString()}`;
    const response = await apiFetch(url, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch transactions");

    const page = await response.json();
    const expenses = page.content || [];
    hasMore = !page.last;

    if (expenses.length === 0 && !append) {
      tbody.innerHTML = html` <tr>
        <td
          colspan="5"
          class="pt-8 text-center text-slate-400 dark:text-slate-500"
        >
          ${dict.noTransactions}
        </td>
      </tr>`;
      if (showMoreBtn) showMoreBtn.classList.add("hidden");
      return;
    }

    expenses.forEach((exp) => {
      const tr = document.createElement("tr");
      tr.className = "hover:bg-slate-50 dark:hover:bg-slate-700/50 transition";
      const localizedCategory =
        dict.categories[exp.category] ||
        exp.category.charAt(0).toUpperCase() +
          exp.category.slice(1).toLowerCase();

      const recurringIcon = exp.recurring
        ? rawHtml`<svg class="w-3.5 h-3.5 inline-block ml-1 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>`
        : "";

      tr.innerHTML = html`
        <td class="py-3 font-mono text-xs text-slate-500 dark:text-slate-400">
          ${formatDate(exp.date) || "N/A"}
        </td>
        <td class="py-3 font-medium text-slate-800 dark:text-slate-200 max-w-0">
          <div class="truncate" title="${exp.description}">
            ${exp.description} ${recurringIcon}
          </div>
        </td>
        <td class="py-3 max-w-0">
          <span
            class="inline-block max-w-full truncate px-2 py-1 rounded text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
            title="${localizedCategory}"
          >
            ${localizedCategory}
          </span>
        </td>
        <td
          class="py-3 text-right font-bold text-slate-900 dark:text-slate-100"
        >
          ${formatCurrency(exp.amount)}
        </td>
        <td class="py-3 text-center whitespace-nowrap">
          <div class="flex items-center justify-center">
            <button
              data-id="${exp.id}"
              class="edit-btn text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium text-xs px-2 py-1 rounded hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition"
            >
              ${dict.editBtn}
            </button>
            <button
              data-id="${exp.id}"
              class="delete-expense-btn text-rose-500 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 font-medium text-xs px-2 py-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
            >
              ${dict.deleteBtn}
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    loadedExpenses = append ? loadedExpenses.concat(expenses) : expenses;

    document.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.dataset.id);
        const expense = loadedExpenses.find((e) => e.id === id);
        if (expense) openEditModal(expense);
      };
    });

    document.querySelectorAll(".delete-expense-btn").forEach((btn) => {
      btn.onclick = () => deleteExpense(Number(btn.dataset.id));
    });

    if (showMoreBtn) {
      showMoreBtn.classList.toggle("hidden", !hasMore);
    }

    if (append && scrollContainer) {
      requestAnimationFrame(() => {
        scrollContainer.scrollTop = previousScrollTop;
      });
    }
  } catch (err) {
    console.error("Error loading transactions:", err);
  }
}

async function handleAddExpense(e) {
  e.preventDefault();

  const dict = TRANSLATIONS[currentLang];

  const rawAmount = document.getElementById("amount").value;
  const amount = parseAmount(rawAmount);
  const category = document.getElementById("category").value;
  const description = document.getElementById("description").value;
  const recurring = document.getElementById("recurring-checkbox").checked;
  const frequencyDays = recurring
    ? Number(document.getElementById("frequency-select").value)
    : null;

  if (amount === null || amount <= 0) {
    alert(dict.invalidAmount);
    return;
  }

  try {
    const response = await apiFetch(API_BASE_URL, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        amount,
        category,
        description,
        recurring,
        frequencyDays,
      }),
    });

    if (!response.ok) throw new Error("Failed to create expense");

    document.getElementById("expense-form").reset();
    await initDashboard();
  } catch (err) {
    alert("Error adding expense: " + err.message);
  }
}

async function deleteExpense(id) {
  const dict = TRANSLATIONS[currentLang];
  const expense = loadedExpenses.find((e) => e.id === id);

  if (!confirm(dict.deleteConfirm)) return;

  let stopRecurring = false;
  if (expense && expense.recurring) {
    const message = (dict.stopRecurringConfirm || "").replace(
      "{n}",
      expense.frequencyDays || "?",
    );
    stopRecurring = confirm(message);
  }

  try {
    const url = stopRecurring
      ? `${API_BASE_URL}/${id}?stopRecurring=true`
      : `${API_BASE_URL}/${id}`;

    const response = await apiFetch(url, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) throw new Error("Failed to delete expense");

    await initDashboard();
  } catch (err) {
    alert("Error deleting expense: " + err.message);
  }
}

async function loadCategories() {
  try {
    const response = await apiFetch("/api/categories", {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to load categories");

    const categories = await response.json();
    populateCategorySelects(categories);
  } catch (err) {
    console.error("Error loading categories:", err);
  }
}

function populateCategorySelects(categories) {
  const dict = TRANSLATIONS[currentLang];

  const selects = [
    document.getElementById("category"),
    document.getElementById("edit-category"),
  ];

  selects.forEach((select) => {
    if (!select) return;

    const currentValue = select.value;

    select.innerHTML = "";

    categories.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat.name;
      option.textContent =
        dict.categories[cat.name] ||
        cat.name.charAt(0).toUpperCase() + cat.name.slice(1).toLowerCase();
      select.appendChild(option);
    });

    if (currentValue) {
      select.value = currentValue;
    }
  });
}

function hideNewCategoryForm() {
  document.getElementById("new-category-form").classList.add("hidden");
  document.getElementById("category").classList.remove("hidden");
  document.getElementById("show-new-category").classList.remove("hidden");
  document.getElementById("new-category-name").value = "";
}

async function loadBudgets() {
  const list = document.getElementById("budgets-list");
  if (!list) return;

  if (!authToken) {
    list.innerHTML = html` <p
      class="text-xs text-slate-400 dark:text-slate-500 text-center py-7"
    >
      ${TRANSLATIONS[currentLang].noBudgets}
    </p>`;
    const warning = document.getElementById("budgets-warning");
    if (warning) {
      warning.classList.add("hidden");
      warning.title = "";
    }
    return;
  }

  try {
    const response = await apiFetch("/api/budgets", {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to load budgets");

    const budgets = await response.json();
    renderBudgets(budgets);
  } catch (err) {
    console.error("Error loading budgets:", err);
  }
}

function renderBudgets(budgets) {
  const list = document.getElementById("budgets-list");
  const warning = document.getElementById("budgets-warning");
  const dict = TRANSLATIONS[currentLang];

  list.innerHTML = "";

  if (!budgets || budgets.length === 0) {
    list.innerHTML = html`<p
      class="text-xs text-slate-400 dark:text-slate-500 text-center py-7"
    >
      ${TRANSLATIONS[currentLang].noBudgets}
    </p>`;
    if (warning) warning.classList.add("hidden");
    return;
  }

  budgets.sort((a, b) => b.percentage - a.percentage);

  const overBudget = budgets.filter((b) => b.percentage >= 100);
  if (warning) {
    if (overBudget.length > 0) {
      const names = overBudget.map((b) => {
        const name =
          dict.categories[b.category] ||
          b.category.charAt(0).toUpperCase() +
            b.category.slice(1).toLowerCase();
        return `${name} (${Math.round(b.percentage)}%)`;
      });
      warning.title = dict.limitReached + ": " + names.join(", ");
      warning.classList.remove("hidden");
    } else {
      warning.classList.add("hidden");
      warning.title = "";
    }
  }

  budgets.forEach((b) => {
    const categoryName =
      dict.categories[b.category] ||
      b.category.charAt(0).toUpperCase() + b.category.slice(1).toLowerCase();

    const pct = Math.min(b.percentage, 100);
    let barColor = "bg-emerald-500";
    if (b.percentage >= 80) barColor = "bg-amber-500";
    if (b.percentage >= 100) barColor = "bg-rose-500";

    const row = document.createElement("div");
    row.className = "flex flex-col gap-0.5";
    row.innerHTML = html`
      <div class="flex justify-between text-xs">
        <span class="font-medium text-slate-700 dark:text-slate-300"
          >${categoryName}</span
        >
        <span class="text-slate-500 dark:text-slate-400">
          ${formatCurrency(b.spent)} / ${formatCurrency(b.limit)}
        </span>
      </div>
      <div class="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5">
        <div
          class="${barColor} h-1.5 rounded-full"
          style="width: ${pct}%"
        ></div>
      </div>
    `;
    list.appendChild(row);
  });
}

function formatCurrency(amount) {
  const locale = currentCurrency === "BRL" ? "pt-BR" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currentCurrency,
  }).format(amount);
}

function formatDate(isoDate) {
  if (!isoDate) return "N/A";
  const [year, month, day] = isoDate.split("-");
  if (currentLang === "pt") {
    return `${day}/${month}/${year}`;
  }
  return `${month}/${day}/${year}`;
}

/**
 * Parses a user-entered amount string that may use
 * either comma or dot as decimal separator and may contain
 * thousand separators (depending on the selected currency).
 * Returns a number or null if invalid.
 */
function parseAmount(value) {
  if (!value || typeof value !== "string") return null;

  let cleaned = value.trim().replace(/[^\d.,]/g, "");
  if (cleaned === "") return null;

  const isBR = currentCurrency === "BRL";

  if (isBR) {
    // Brazilian format: 1.234,56
    cleaned = cleaned.replace(/\./g, "");
    cleaned = cleaned.replace(",", ".");
  } else {
    // US format: 1,234.56
    cleaned = cleaned.replace(/,/g, "");
  }

  const number = parseFloat(cleaned);
  return isNaN(number) ? null : number;
}

// ==================
// Edit Expense Modal
// ==================

function openEditModal(expense) {
  document.getElementById("edit-id").value = expense.id;
  document.getElementById("edit-amount").value = expense.amount;
  document.getElementById("edit-category").value = expense.category;
  document.getElementById("edit-description").value = expense.description;
  document.getElementById("edit-date").value = expense.date;

  const recurringCheckbox = document.getElementById("edit-recurring-checkbox");
  const frequencySelect = document.getElementById("edit-frequency-select");

  recurringCheckbox.checked = expense.recurring === true;
  frequencySelect.disabled = !expense.recurring;
  if (expense.frequencyDays) {
    frequencySelect.value = expense.frequencyDays;
  }

  const modal = document.getElementById("edit-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeEditModal() {
  const modal = document.getElementById("edit-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

async function handleEditSubmit(e) {
  e.preventDefault();

  const id = document.getElementById("edit-id").value;
  const rawAmount = document.getElementById("edit-amount").value;
  const amount = parseAmount(rawAmount);
  const category = document.getElementById("edit-category").value;
  const description = document.getElementById("edit-description").value;
  const date = document.getElementById("edit-date").value;
  const recurring = document.getElementById("edit-recurring-checkbox").checked;
  const frequencyDays = recurring
    ? Number(document.getElementById("edit-frequency-select").value)
    : null;

  if (amount === null || amount <= 0) {
    alert(TRANSLATIONS[currentLang].invalidAmount);
    return;
  }

  try {
    const response = await apiFetch(`${API_BASE_URL}/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        amount,
        category,
        description,
        date,
        recurring,
        frequencyDays,
      }),
    });

    if (!response.ok) throw new Error("Failed to update expense");

    closeEditModal();
    await initDashboard();
  } catch (err) {
    alert("Error updating expense: " + err.message);
  }
}

// =========================
// Authentication UI & Logic
// =========================

function updateAuthUI() {
  const authButton = document.getElementById("auth-button");
  if (!authButton) return;

  const dict = TRANSLATIONS[currentLang];

  if (authToken && currentUser) {
    authButton.textContent = `${currentUser} ${dict.logoutSuffix}`;
    authButton.classList.remove("bg-indigo-600", "hover:bg-indigo-700");
    authButton.classList.add("bg-slate-600", "hover:bg-slate-700");
  } else {
    authButton.textContent = dict.authButton;
    authButton.classList.remove(
      "bg-slate-600",
      "hover:bg-slate-700",
      "dark:bg-slate-500",
      "dark:hover:bg-slate-600",
    );
    authButton.classList.add("bg-indigo-600", "hover:bg-indigo-700");
  }

  document
    .getElementById("admin-button")
    ?.classList.toggle("hidden", !isAdmin());
}

function openAuthModal() {
  const modal = document.getElementById("auth-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.getElementById("auth-error").classList.add("hidden");
  document.getElementById("auth-form").reset();
  switchAuthTab("login");
}

function closeAuthModal() {
  const modal = document.getElementById("auth-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function switchAuthTab(tab) {
  const loginTab = document.getElementById("tab-login");
  const registerTab = document.getElementById("tab-register");
  const title = document.getElementById("auth-modal-title");
  const submitBtn = document.getElementById("auth-submit");
  const dict = TRANSLATIONS[currentLang];

  if (tab === "login") {
    loginTab.classList.add(
      "text-indigo-600",
      "dark:text-indigo-400",
      "border-b-2",
      "border-indigo-600",
      "dark:border-indigo-400",
    );
    loginTab.classList.remove("text-slate-500", "dark:text-slate-400");
    registerTab.classList.remove(
      "text-indigo-600",
      "dark:text-indigo-400",
      "border-b-2",
      "border-indigo-600",
      "dark:border-indigo-400",
    );
    registerTab.classList.add("text-slate-500", "dark:text-slate-400");
    title.textContent = dict.login;
    submitBtn.textContent = dict.loginButton;
  } else {
    registerTab.classList.add(
      "text-indigo-600",
      "dark:text-indigo-400",
      "border-b-2",
      "border-indigo-600",
      "dark:border-indigo-400",
    );
    registerTab.classList.remove("text-slate-500", "dark:text-slate-400");
    loginTab.classList.remove(
      "text-indigo-600",
      "dark:text-indigo-400",
      "border-b-2",
      "border-indigo-600",
      "dark:border-indigo-400",
    );
    loginTab.classList.add("text-slate-500", "dark:text-slate-400");
    title.textContent = dict.register;
    submitBtn.textContent = dict.registerButton;
  }
}

async function handleAuthSubmit(e) {
  e.preventDefault();

  const username = document.getElementById("auth-username").value.trim();
  const password = document.getElementById("auth-password").value;
  const errorElem = document.getElementById("auth-error");
  const dict = TRANSLATIONS[currentLang];
  const isLogin =
    document.getElementById("auth-modal-title").textContent === dict.login;

  errorElem.classList.add("hidden");

  try {
    if (isLogin) {
      // --- LOGIN ---
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error(dict.invalidCredentials);
      }

      const data = await response.json();
      authToken = data.token;
      currentUser = data.username;
      currentRole = data.role;

      localStorage.setItem("jwt_token", authToken);
      localStorage.setItem("current_user", currentUser);
      localStorage.setItem("current_role", currentRole);

      closeAuthModal();
      updateAuthUI();
      await loadCategories();
      await initDashboard();
    } else {
      // --- REGISTER ---
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (response.status === 409) {
        throw new Error(dict.usernameTaken);
      }
      if (!response.ok) {
        throw new Error(dict.registrationFailed);
      }

      switchAuthTab("login");
      errorElem.textContent = dict.accountCreated;
      errorElem.classList.remove("hidden");
      errorElem.classList.remove("text-rose-600", "dark:text-rose-400");
      errorElem.classList.add("text-emerald-600", "dark:text-emerald-400");
    }
  } catch (err) {
    errorElem.textContent = err.message;
    errorElem.classList.remove("hidden");
    errorElem.classList.add("text-rose-600", "dark:text-rose-400");
    errorElem.classList.remove("text-emerald-600", "dark:text-emerald-400");
  }
}

function logout() {
  authToken = null;
  currentUser = null;
  currentRole = null;
  localStorage.removeItem("jwt_token");
  localStorage.removeItem("current_user");
  localStorage.removeItem("current_role");
  closeAdminModal();
  updateAuthUI();
  loadCategories();
  initDashboard();
}

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

// ===========
// Admin Modal
// ===========

function isAdmin() {
  return Boolean(authToken) && currentRole === "ADMIN";
}

function openAdminModal() {
  if (!isAdmin()) return;
  const modal = document.getElementById("admin-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  adminPage = 0;
  loadAdminUsers();
}

function closeAdminModal() {
  const modal = document.getElementById("admin-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

const ADMIN_PAGE_SIZE = 10;
let adminPage = 0;

function handleAdminForbidden() {
  currentRole = "USER";
  localStorage.setItem("current_role", currentRole);
  closeAdminModal();
  updateAuthUI();
  showToast(TRANSLATIONS[currentLang].adminForbidden, "error");
}

async function loadAdminUsers() {
  const dict = TRANSLATIONS[currentLang];
  const response = await apiFetch(
    `/api/admin/users?page=${adminPage}&size=${ADMIN_PAGE_SIZE}`,
    { headers: getAuthHeaders() },
  );

  if (response.status === 401) return;
  if (response.status === 403) return handleAdminForbidden();
  if (!response.ok) {
    showToast(dict.adminLoadError, "error");
    return;
  }

  const data = await response.json();

  if (data.content.length === 0 && adminPage > 0) {
    adminPage -= 1;
    return loadAdminUsers();
  }

  renderAdminUsers(data);
}

function renderAdminUsers(data) {
  const dict = TRANSLATIONS[currentLang];
  const body = document.getElementById("admin-users-body");

  body.replaceChildren();
  data.content.forEach((user) => body.appendChild(buildAdminUserRow(user)));

  adminPage = data.page;
  document.getElementById("admin-page-info").textContent = dict.adminPageInfo
    .replace("{page}", data.page + 1)
    .replace("{total}", Math.max(data.totalPages, 1));
  document.getElementById("admin-prev").disabled = data.page === 0;
  document.getElementById("admin-next").disabled = data.last;
}

function makeActionButton(
  label,
  classes,
  onClick,
  disabled = false,
  title = "",
) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.className = classes;
  button.disabled = disabled;
  if (title) button.title = title;
  button.addEventListener("click", onClick);
  return button;
}

function buildAdminUserRow(user) {
  const dict = TRANSLATIONS[currentLang];
  const isSelf = user.username === currentUser;
  const isTargetAdmin = user.role === "ADMIN";
  const buttonBase =
    "text-xs px-2.5 py-1 rounded-lg border transition duration-200 disabled:opacity-40 disabled:cursor-not-allowed";

  const row = document.createElement("tr");

  const nameCell = document.createElement("td");
  nameCell.className = "px-3 py-2 text-slate-900 dark:text-slate-100 truncate";
  nameCell.textContent = isSelf
    ? `${user.username} ${dict.adminYou}`
    : user.username;
  nameCell.title = user.username;

  const roleCell = document.createElement("td");
  roleCell.className = "px-3 py-2";
  const badge = document.createElement("span");
  badge.textContent = user.role;
  badge.className = isTargetAdmin
    ? "inline-block px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300"
    : "inline-block px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300";
  roleCell.appendChild(badge);

  const actionsCell = document.createElement("td");
  actionsCell.className = "px-3 py-2";
  const actions = document.createElement("div");
  actions.className = "flex flex-wrap justify-end gap-2";

  actions.appendChild(
    makeActionButton(
      isTargetAdmin ? dict.adminDemote : dict.adminPromote,
      `${buttonBase} border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700`,
      () => changeUserRole(user, isTargetAdmin ? "USER" : "ADMIN"),
      isSelf,
    ),
  );
  actions.appendChild(
    makeActionButton(
      dict.adminDelete,
      `${buttonBase} border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30`,
      () => deleteUser(user),
      isSelf || isTargetAdmin,
      isTargetAdmin && !isSelf ? dict.adminDemoteFirst : "",
    ),
  );

  actionsCell.appendChild(actions);
  row.append(nameCell, roleCell, actionsCell);
  return row;
}

async function changeUserRole(user, newRole) {
  const response = await apiFetch(`/api/admin/users/${user.id}/role`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ role: newRole }),
  });

  if (adminActionSucceeded(response)) {
    showToast(TRANSLATIONS[currentLang].adminRoleChanged);
    loadAdminUsers();
  }
}

async function deleteUser(user) {
  const dict = TRANSLATIONS[currentLang];

  const typed = prompt(
    dict.adminDeletePrompt.replace("{name}", () => user.username),
  );
  if (typed === null) return;
  if (typed !== user.username) {
    showToast(dict.adminDeleteMismatch, "error");
    return;
  }

  const response = await apiFetch(`/api/admin/users/${user.id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (adminActionSucceeded(response)) {
    showToast(dict.adminUserDeleted);
    loadAdminUsers();
  }
}

async function generateRecurringNow() {
  const dict = TRANSLATIONS[currentLang];
  const button = document.getElementById("admin-generate-recurring");
  button.disabled = true;

  try {
    const response = await apiFetch("/api/recurring/generate", {
      method: "POST",
      headers: getAuthHeaders(),
    });

    if (response.status === 401) return;
    if (response.status === 403) return handleAdminForbidden();
    if (!response.ok) {
      showToast(dict.adminActionError, "error");
      return;
    }

    const text = await response.text();
    const count = (text.match(/\d+/) || ["0"])[0];
    showToast(dict.adminRecurringGenerated.replace("{count}", count));
    initDashboard();
  } finally {
    button.disabled = false;
  }
}

function adminActionSucceeded(response) {
  if (response.ok) return true;
  if (response.status === 401) return false;

  showToast(TRANSLATIONS[currentLang].adminActionError, "error");
  loadAdminUsers();
  return false;
}

// =============================
// Add/Edit Budget Modal & Logic
// =============================

function openBudgetsModal() {
  if (!authToken) {
    alert(TRANSLATIONS[currentLang].mustBeLoggedInBudgets);
    return;
  }

  const modal = document.getElementById("budgets-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");

  populateBudgetCategorySelect();
  loadBudgetsForModal();
}

function closeBudgetsModal() {
  const modal = document.getElementById("budgets-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

async function populateBudgetCategorySelect() {
  const select = document.getElementById("budget-category");
  if (!select) return;

  try {
    const response = await apiFetch("/api/categories", {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to load categories");

    const categories = await response.json();
    const dict = TRANSLATIONS[currentLang];

    select.innerHTML = "";
    categories.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat.name;
      option.textContent =
        dict.categories[cat.name] ||
        cat.name.charAt(0).toUpperCase() + cat.name.slice(1).toLowerCase();
      select.appendChild(option);
    });
  } catch (err) {
    console.error(err);
  }
}

async function loadBudgetsForModal() {
  const container = document.getElementById("budgets-modal-list");
  if (!container) return;

  try {
    const response = await apiFetch("/api/budgets", {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to load budgets");

    const budgets = await response.json();
    renderBudgetsInModal(budgets);
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class="text-sm text-slate-400">Could not load budgets</p>`;
  }
}

function renderBudgetsInModal(budgets) {
  const container = document.getElementById("budgets-modal-list");
  const dict = TRANSLATIONS[currentLang];

  container.innerHTML = "";

  if (!budgets || budgets.length === 0) {
    container.innerHTML = html`<p
      class="text-sm text-slate-400 dark:text-slate-500"
    >
      ${dict.noBudgets}
    </p>`;
    return;
  }

  budgets.forEach((b) => {
    const categoryName =
      dict.categories[b.category] ||
      b.category.charAt(0).toUpperCase() + b.category.slice(1).toLowerCase();

    const row = document.createElement("div");
    row.className = "flex items-center gap-2";
    row.innerHTML = html`
      <span
        class="flex-1 text-sm font-medium text-slate-700 dark:text-slate-300"
      >
        ${categoryName}
      </span>
      <input
        type="text"
        value="${b.limit}"
        data-id="${b.id}"
        data-category="${b.category}"
        class="budget-amount-input w-24 px-2 py-1 text-sm border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-lg text-right focus:outline-none focus:ring-0"
      />
      <button
        type="button"
        data-id="${b.id}"
        class="delete-budget-btn text-rose-500 hover:text-rose-700 text-sm px-1"
        title="${TRANSLATIONS[currentLang].deleteBtn}"
      >
        ✕
      </button>
    `;
    container.appendChild(row);
  });

  // Listeners
  container.querySelectorAll(".budget-amount-input").forEach((input) => {
    input.addEventListener("change", handleBudgetAmountChange);
  });

  container.querySelectorAll(".delete-budget-btn").forEach((btn) => {
    btn.addEventListener("click", handleDeleteBudget);
  });
}

async function handleBudgetAmountChange(e) {
  const input = e.target;
  const amount = parseAmount(input.value);
  const category = input.dataset.category;

  if (amount === null || amount <= 0) {
    alert(TRANSLATIONS[currentLang].invalidAmount);
    return;
  }

  try {
    const response = await apiFetch("/api/budgets", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ category, amount }),
    });

    if (!response.ok) throw new Error("Failed to update budget");

    await loadBudgets();
    await loadBudgetsForModal();
  } catch (err) {
    alert("Error updating budget: " + err.message);
  }
}

async function handleDeleteBudget(e) {
  const id = e.target.dataset.id;
  if (!confirm(TRANSLATIONS[currentLang].deleteBudgetConfirm)) return;

  try {
    const response = await apiFetch(`/api/budgets/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) throw new Error("Failed to delete budget");

    await loadBudgets();
    await loadBudgetsForModal();
  } catch (err) {
    console.error("Error deleting budget: " + err.message);
  }
}

async function handleAddBudget() {
  const category = document.getElementById("budget-category").value;
  const rawAmount = document.getElementById("budget-amount").value;
  const amount = parseAmount(rawAmount);

  if (amount === null || amount <= 0) {
    alert(TRANSLATIONS[currentLang].invalidAmount);
    return;
  }

  try {
    const response = await apiFetch("/api/budgets", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ category, amount }),
    });

    if (!response.ok) throw new Error("Failed to create budget");

    document.getElementById("budget-amount").value = "";
    await loadBudgets();
    await loadBudgetsForModal();
  } catch (err) {
    alert("Error creating budget: " + err.message);
  }
}

// =====================
// Export / Import Modal
// =====================

function openExportImportModal() {
  const modal = document.getElementById("export-import-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");

  document.getElementById("import-file").value = "";
}

function closeExportImportModal() {
  const modal = document.getElementById("export-import-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

async function handleExportCsv() {
  try {
    const response = await apiFetch(`${API_BASE_URL}/export`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) throw new Error("Failed to export");

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "expenses.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);

    closeExportImportModal();
  } catch (err) {
    showToast("Error exporting CSV: " + err.message, "error");
  }
}

async function handleImportCsv() {
  const fileInput = document.getElementById("import-file");
  const file = fileInput.files[0];

  if (!file) {
    alert("Please select a CSV file first");
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await apiFetch(`${API_BASE_URL}/import`, {
      method: "POST",
      headers: {
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: formData,
    });

    if (!response.ok) throw new Error("Import failed");

    const result = await response.json();
    const message = TRANSLATIONS[currentLang].importFinished
      .replace("{added}", result.added)
      .replace("{failed}", result.failed);

    showToast(message, "success");

    closeExportImportModal();
    await initDashboard();
  } catch (err) {
    showToast("Error importing CSV: " + err.message, "error");
  }
}

// ===================
// Toast Notifications
// ===================

function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");

  const baseClasses =
    "pointer-events-auto px-4 py-3 rounded-lg shadow-lg text-sm font-medium flex items-center gap-3 min-w-[260px] max-w-sm transform transition-all duration-300 translate-y-4 opacity-0";

  const typeClasses =
    type === "success"
      ? "bg-emerald-600 text-white"
      : type === "error"
        ? "bg-rose-600 text-white"
        : "bg-slate-700 text-white";

  toast.className = `${baseClasses} ${typeClasses}`;

  toast.innerHTML = html`
    <span class="flex-1">${message}</span>
    <button
      class="text-white/80 hover:text-white text-lg leading-none"
      aria-label="Close"
    >
      &times;
    </button>
  `;

  // Close button
  toast.querySelector("button").addEventListener("click", () => {
    removeToast(toast);
  });

  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.classList.remove("translate-y-4", "opacity-0");
    toast.classList.add("translate-y-0", "opacity-100");
  });

  // Auto remove
  setTimeout(() => {
    removeToast(toast);
  }, 5000);
}

function removeToast(toast) {
  toast.classList.add("translate-y-4", "opacity-0");
  setTimeout(() => {
    toast.remove();
  }, 300);
}
