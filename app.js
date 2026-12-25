

// SUPABASE CONNECTION
const SUPABASE_URL = "https://clrlevvaxpjderohizmb.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNscmxldnZheHBqZGVyb2hpem1iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NDM0ODcsImV4cCI6MjExMjAxOTQ4N30.sQfUDRKAawTYEFG32C2ciF9MN8ka4z-Kc3RywYDtWPw";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

document.addEventListener("DOMContentLoaded", function () {

  // 1. JOB DATA

  const jobs = [
    {
      title: "Frontend Developer",
      company: "Global Tech",
      location: "Remote",
      type: "Full-time",
      category: "IT & Software"
    },
    {
      title: "Python Junior Developer",
      company: "Digital Solutions",
      location: "Nepal",
      type: "Part-time",
      category: "IT & Software"
    },
    {
      title: "Graphic Designer",
      company: "Creative Studio",
      location: "Worldwide",
      type: "Freelance",
      category: "Design"
    }
  ];

  // 2. FREELANCE PROJECT DATA

const projects = [
  {
    title: "Build a Business Website",
    client: "Small Business Client",
    budget: "NPR 15,000 - 30,000",
    description: "Create a professional, mobile-friendly website for a small business. The website should include Home, About, Services and Contact pages.",
    skills: "HTML, CSS, JavaScript, Web Design",
    deadline: "15 days"
  },
  {
    title: "Create a Mobile App Design",
    client: "Digital Agency",
    budget: "NPR 10,000 - 20,000",
    description: "Design a clean and modern mobile app interface with easy navigation and user-friendly screens.",
    skills: "UI/UX Design, Figma, Mobile App Design",
    deadline: "10 days"
  }
];
  // 3. FIND HTML ELEMENTS
  const jobsList = document.getElementById("jobsList");
  const projectsList = document.getElementById("projectsList");
  
  
  // CURRENCY CONVERSION SETTINGS

  let usdToNprRate = 135;
  let piToUsdRate = 0;
  let piToNprRate = 0;
  let currencyRatesUpdatedAt = null;
  let currencyRateSource = "Manual fallback";
  let currencyHistoryStatus = "";

// LOAD LIVE CURRENCY RATES

// LOAD LIVE CURRENCY RATES WITH SAVED FALLBACK

async function loadCurrencyRate() {

  const information =
    document.getElementById("currencyRateInformation");

  // UPDATE PUBLIC AND ADMIN RATE DISPLAYS

  function updateRateDisplay() {

    const usdNprSummary =
      document.getElementById("liveUsdNprSummary");

    const piUsdSummary =
      document.getElementById("livePiUsdSummary");

    const piNprSummary =
      document.getElementById("livePiNprSummary");

    const liveRatesUpdatedAt =
      document.getElementById("liveRatesUpdatedAt");

    if (usdNprSummary) {
      usdNprSummary.textContent =
        "1 USD = " + usdToNprRate.toFixed(2) + " NPR";
    }

    if (piUsdSummary) {
      piUsdSummary.textContent =
        piToUsdRate > 0
          ? "1 PI = $" + piToUsdRate.toFixed(6) + " USD"
          : "PI/USD: Unavailable";
    }

    if (piNprSummary) {
      piNprSummary.textContent =
        piToNprRate > 0
          ? "1 PI = " + piToNprRate.toFixed(4) + " NPR"
          : "PI/NPR: Unavailable";
    }

    if (liveRatesUpdatedAt) {
      liveRatesUpdatedAt.textContent =
        currencyRatesUpdatedAt
          ? "Last updated: " +
            new Date(currencyRatesUpdatedAt).toLocaleString()
          : "Last updated: Not available";
    }

    // ADMIN LIVE RATE DISPLAY

    const adminUsdNpr =
      document.getElementById("adminLiveUsdNpr");

    const adminPiUsd =
      document.getElementById("adminLivePiUsd");

    const adminPiNpr =
      document.getElementById("adminLivePiNpr");

    const adminUpdatedAt =
      document.getElementById("adminLiveRatesUpdatedAt");

    const adminSource =
      document.getElementById("adminLiveRatesSource");

    if (adminUsdNpr) {
      adminUsdNpr.textContent =
        usdToNprRate > 0
          ? usdToNprRate.toFixed(2) + " NPR"
          : "Unavailable";
    }

    if (adminPiUsd) {
      adminPiUsd.textContent =
        piToUsdRate > 0
          ? "$" + piToUsdRate.toFixed(6)
          : "Unavailable";
    }

    if (adminPiNpr) {
      adminPiNpr.textContent =
        piToNprRate > 0
          ? piToNprRate.toFixed(4) + " NPR"
          : "Unavailable";
    }

    
    if (adminUpdatedAt) {
      adminUpdatedAt.textContent =
        "Last updated: " +
        (currencyRatesUpdatedAt
          ? new Date(currencyRatesUpdatedAt).toLocaleString()
          : "Not available");
    }

    if (adminSource) {
      adminSource.textContent =
        "Rate source: " + currencyRateSource +
        (currencyHistoryStatus
          ? " | " + currencyHistoryStatus
          : "");
    }

  }

  try {

    // LOAD ADMIN FALLBACK RATE

    const { data: settings, error: settingsError } =
      await supabaseClient
        .from("currency_settings")
        .select("exchange_rate")
        .eq("base_currency", "USD")
        .eq("target_currency", "NPR")
        .limit(1)
        .maybeSingle();

    if (
      !settingsError &&
      settings &&
      Number(settings.exchange_rate) > 0
    ) {
      usdToNprRate = Number(settings.exchange_rate);
    }

    // LOAD LIVE RATES

    const { data, error } =
      await supabaseClient.functions.invoke("currency-rates");

    if (error || !data || !data.success || !data.rates) {
      throw new Error("Live currency rates unavailable.");
    }

    const liveUsdNpr = Number(data.rates.USD_NPR);
    const livePiUsd = Number(data.rates.PI_USD);
    const livePiNpr = Number(data.rates.PI_NPR);

    if (
      !Number.isFinite(liveUsdNpr) ||
      !Number.isFinite(livePiUsd) ||
      !Number.isFinite(livePiNpr) ||
      liveUsdNpr <= 0 ||
      livePiUsd <= 0 ||
      livePiNpr <= 0
    ) {
      throw new Error("Invalid live currency rates.");
    }

    // GET PREVIOUSLY SAVED RATES BEFORE UPDATING THEM

    let previousRates = null;

    try {
      previousRates = JSON.parse(
        localStorage.getItem("kaamkhoj_last_currency_rates") || "null"
      );
    } catch (storageError) {
      console.error("Could not read previous currency rates:", storageError);
    }

    
    // SAVE HISTORY ONLY FOR AUTHENTICATED ADMINISTRATORS

    try {

      const { data: authData, error: authError } =
        await supabaseClient.auth.getUser();

      if (authError) {
        throw authError;
      }

      const currentUser = authData && authData.user;

      if (!currentUser) {
        throw new Error("No logged-in user found.");
      }

      const { data: profile, error: profileError } =
        await supabaseClient
          .from("profiles")
          .select("role")
          .eq("id", currentUser.id)
          .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      if (!profile || profile.role !== "admin") {
        throw new Error("Logged-in account is not an administrator.");
      }

      const { error: historyError } =
        await supabaseClient
          .from("currency_rate_history")
          .insert({
            previous_usd_npr:
              Number(previousRates?.USD_NPR) > 0
                ? Number(previousRates.USD_NPR)
                : null,

            new_usd_npr: liveUsdNpr,

            previous_pi_usd:
              Number(previousRates?.PI_USD) > 0
                ? Number(previousRates.PI_USD)
                : null,

            new_pi_usd: livePiUsd,

            previous_pi_npr:
              Number(previousRates?.PI_NPR) > 0
                ? Number(previousRates.PI_NPR)
                : null,

            new_pi_npr: livePiNpr,

            rate_source: "Nepal Rastra Bank + CoinGecko"
          });

      if (historyError) {
        throw historyError;
      }

      currencyHistoryStatus =
  "Currency history saved successfully.";

updateRateDisplay();

    } catch (historyError) {

      console.error("Currency history error:", historyError);

    currencyHistoryStatus =
  "HISTORY ERROR: " + historyError.message;

updateRateDisplay();
    }

    // SAVE SUCCESSFUL LIVE RATES

    usdToNprRate = liveUsdNpr;
    piToUsdRate = livePiUsd;
    piToNprRate = livePiNpr;

    currencyRatesUpdatedAt = data.updatedAt;
    currencyRateSource = "Live rates";

    const savedRates = {
      USD_NPR: liveUsdNpr,
      PI_USD: livePiUsd,
      PI_NPR: livePiNpr,
      updatedAt: data.updatedAt,
      rateDate: data.rateDate
    };

    localStorage.setItem(
      "kaamkhoj_last_currency_rates",
      JSON.stringify(savedRates)
    );

    updateRateDisplay();

    if (information) {
      information.textContent =
        "LIVE RATES | USD/NPR: " +
        usdToNprRate.toFixed(2) +
        " | PI/USD: " +
        piToUsdRate.toFixed(6) +
        " | Rate date: " +
        data.rateDate +
        " | Updated: " +
        new Date(data.updatedAt).toLocaleString();
    }

    console.log("Live currency rates loaded:", data.rates);

    // CHECK ALERTS ONLY WITH LIVE RATES

    checkCurrencyAlerts();

    // REFRESH JOB CARDS

    if (typeof refreshJobsFromSupabase === "function") {
      await refreshJobsFromSupabase();
    }

  } catch (error) {

    console.error("Currency rate loading error:", error);

    // LOAD LAST SUCCESSFUL SAVED RATES

    let savedRates = null;

    try {
      savedRates = JSON.parse(
        localStorage.getItem("kaamkhoj_last_currency_rates") || "null"
      );
    } catch (storageError) {
      console.error(
        "Saved currency rates could not be read:",
        storageError
      );
    }

    if (
      savedRates &&
      Number(savedRates.USD_NPR) > 0 &&
      Number(savedRates.PI_USD) > 0 &&
      Number(savedRates.PI_NPR) > 0
    ) {

      usdToNprRate = Number(savedRates.USD_NPR);
      piToUsdRate = Number(savedRates.PI_USD);
      piToNprRate = Number(savedRates.PI_NPR);

      currencyRatesUpdatedAt = savedRates.updatedAt || null;
      currencyRateSource = "Saved fallback rates";

      updateRateDisplay();

      if (information) {
        information.textContent =
          "LIVE API UNAVAILABLE. Using saved fallback rates. " +
          "Last successful update: " +
          (currencyRatesUpdatedAt
            ? new Date(currencyRatesUpdatedAt).toLocaleString()
            : "Unknown");
      }

      console.log("Using saved currency fallback rates.");

    } else {

      currencyRateSource = "Manual fallback";

      updateRateDisplay();

      if (information) {
        information.textContent =
          "Live rates unavailable. No saved live rates found. " +
          "Using admin fallback USD/NPR rate: " +
          usdToNprRate;
      }

      console.log("Using manual USD/NPR fallback rate.");
    }

    // REFRESH JOB CARDS WITH AVAILABLE RATES

    if (typeof refreshJobsFromSupabase === "function") {
      await refreshJobsFromSupabase();
    }
  }
}


  function getSalaryComparison(salary, currency) {

    const amount = Number(
      String(salary || "").replace(/,/g, "").trim()
    );

    if (!Number.isFinite(amount) || amount <= 0) {
      return "";
    }

    if (currency === "USD") {

      let result =
        "Estimated NPR: " +
        (amount * usdToNprRate).toLocaleString("en-US", {
          maximumFractionDigits: 2
        });

      if (piToUsdRate > 0) {
        result +=
          " | Estimated PI: " +
          (amount / piToUsdRate).toLocaleString("en-US", {
            maximumFractionDigits: 4
          });
      }

      return result;
    }

    if (currency === "NPR") {

      let result =
        "Estimated USD: $" +
        (amount / usdToNprRate).toLocaleString("en-US", {
          maximumFractionDigits: 2
        });

      if (piToNprRate > 0) {
        result +=
          " | Estimated PI: " +
          (amount / piToNprRate).toLocaleString("en-US", {
            maximumFractionDigits: 4
          });
      }

      return result;
    }

    if (currency === "PI") {

      if (piToUsdRate <= 0 || piToNprRate <= 0) {
        return "";
      }

      return (
        "Estimated USD: $" +
        (amount * piToUsdRate).toLocaleString("en-US", {
          maximumFractionDigits: 2
        }) +
        " | Estimated NPR: " +
        (amount * piToNprRate).toLocaleString("en-US", {
          maximumFractionDigits: 2
        })
      );
    }

    return "";
  }

  // LOAD CURRENCY RATES
  loadCurrencyRate();
  
// CLEAR CURRENCY CONVERTER

const clearConverterButton =
  document.getElementById("clearConverterButton");

if (clearConverterButton) {

  clearConverterButton.addEventListener("click", function() {

    document.getElementById("converterAmount").value = "";

    document.getElementById(
      "currencyConversionResult"
    ).textContent = "Your conversion result will appear here.";

    document.getElementById("converterAmount").focus();

  });
}

  
// SWAP CONVERTER CURRENCIES

const swapCurrenciesButton =
  document.getElementById("swapCurrenciesButton");

if (swapCurrenciesButton) {

  swapCurrenciesButton.addEventListener("click", function() {

    const fromCurrency =
      document.getElementById("converterFrom");

    const toCurrency =
      document.getElementById("converterTo");

    const previousFrom = fromCurrency.value;

    fromCurrency.value = toCurrency.value;
    toCurrency.value = previousFrom;

    // AUTOMATICALLY CONVERT AGAIN IF AN AMOUNT EXISTS

    const amountInput =
      document.getElementById("converterAmount");

    if (amountInput && amountInput.value.trim() !== "") {
      convertButton.click();
    }
  });
}

  // AUTOMATIC CONVERSION CONTROL

let isAutomaticConversion = false;
  
// PUBLIC CURRENCY CONVERTER

const convertButton =
  document.getElementById("convertCurrencyButton");

if (convertButton) {
  convertButton.addEventListener("click", function() {

    const amount = Number(
      document.getElementById("converterAmount").value
    );

    const from = document.getElementById("converterFrom").value;
    const to = document.getElementById("converterTo").value;

    const result =
      document.getElementById("currencyConversionResult");

    const information =
      document.getElementById("currencyRateInformation");

    if (!Number.isFinite(amount) || amount <= 0) {
      result.textContent = "Please enter a valid amount.";
      return;
    }

    if (from === to) {
      result.textContent =
        amount.toLocaleString("en-US") + " " + to;
      return;
    }

    if (usdToNprRate <= 0) {
      result.textContent = "Exchange rate is unavailable.";
      return;
    }

    if (piToUsdRate <= 0 || piToNprRate <= 0) {
      if (from === "PI" || to === "PI") {
        result.textContent =
          "Live PI exchange rate is not available yet.";
        return;
      }
    }

    // CONVERT SOURCE CURRENCY TO USD
    let amountInUSD;

    if (from === "USD") {
      amountInUSD = amount;
    } else if (from === "NPR") {
      amountInUSD = amount / usdToNprRate;
    } else {
      amountInUSD = amount * piToUsdRate;
    }

    // CONVERT USD TO TARGET CURRENCY
    let convertedAmount;

    if (to === "USD") {
      convertedAmount = amountInUSD;
    } else if (to === "NPR") {
      convertedAmount = amountInUSD * usdToNprRate;
    } else {
      convertedAmount = amountInUSD / piToUsdRate;
    }

    result.textContent =
      amount.toLocaleString("en-US") + " " + from +
      " = " +
      convertedAmount.toLocaleString("en-US", {
        maximumFractionDigits: 6
      }) + " " + to;
    
    // DISPLAY CONVERSION DATE AND TIME

const conversionDateTime =
  document.getElementById("conversionDateTime");

if (conversionDateTime) {
  conversionDateTime.textContent =
    "Converted on: " + new Date().toLocaleString();
}
    
// DISPLAY EXCHANGE RATE EXPLANATION

const rateExplanation =
  document.getElementById("currencyRateExplanation");

if (rateExplanation) {

  const unitRate = convertedAmount / amount;

  rateExplanation.textContent =
    "Exchange rate: 1 " + from +
    " = " +
    unitRate.toLocaleString("en-US", {
      maximumFractionDigits: 8
    }) +
    " " + to;
}


    information.textContent =
      "Rate source: Nepal Rastra Bank and CoinGecko. " +
      "Last updated: " +
      (currencyRatesUpdatedAt
        ? new Date(currencyRatesUpdatedAt).toLocaleString()
        : "Using available fallback rates");
  });
}

  // ADMIN CURRENCY SETTINGS

  async function setupAdminCurrencySettings() {
    const rateDisplay =
      document.getElementById("adminCurrentExchangeRate");

    const rateInput =
      document.getElementById("adminNewExchangeRate");

    const updateButton =
      document.getElementById("updateCurrencyRate");

    const message =
      document.getElementById("currencySettingsMessage");

    if (!rateDisplay || !rateInput || !updateButton || !message) {
      return;
    }

    // CHECK ADMIN LOGIN
    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      message.textContent = "Please login as administrator.";
      return;
    }

    // VERIFY ADMIN ROLE
    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError || !profile || profile.role !== "admin") {
      message.textContent = "Administrator access required.";
      return;
    }

    // LOAD CURRENT EXCHANGE RATE
    const { data: settings, error: settingsError } =
      await supabaseClient
        .from("currency_settings")
        .select("exchange_rate")
        .eq("base_currency", "USD")
        .eq("target_currency", "NPR")
        .maybeSingle();

    if (settingsError || !settings) {
  console.error("Currency settings error:", settingsError);

  message.textContent = settingsError
    ? "Could not load exchange rate: " + settingsError.message
    : "Currency settings record not found.";

  return;
}

    rateDisplay.textContent =
      Number(settings.exchange_rate).toFixed(2);

    rateInput.value = settings.exchange_rate;

    message.textContent = "Currency settings loaded successfully.";

    // UPDATE EXCHANGE RATE
    updateButton.addEventListener("click", async function() {
      const newRate = Number(rateInput.value);

      if (!Number.isFinite(newRate) || newRate <= 0) {
        message.textContent = "Please enter a valid exchange rate.";
        return;
      }

      updateButton.disabled = true;
      message.textContent = "Updating exchange rate...";

      const { data, error } = await supabaseClient
        .from("currency_settings")
        .update({
          exchange_rate: newRate,
          updated_at: new Date().toISOString()
        })
        .eq("base_currency", "USD")
        .eq("target_currency", "NPR")
        .select("exchange_rate")
        .maybeSingle();

      updateButton.disabled = false;

      if (error) {
        message.textContent =
          "Update failed: " + error.message;
        return;
      }

      if (!data) {
        message.textContent =
          "No currency settings record was updated.";
        return;
      }

      usdToNprRate = Number(data.exchange_rate);

      rateDisplay.textContent =
        usdToNprRate.toFixed(2);

      message.textContent =
        "Exchange rate updated successfully!";
    });
  }

  setupAdminCurrencySettings();
  
  // PRINT CURRENCY CONVERSION RESULT

const printConversionResultButton =
  document.getElementById("printConversionResult");

if (printConversionResultButton) {

  printConversionResultButton.addEventListener("click", function() {

    const result =
      document.getElementById("currencyConversionResult");

    const resultText = result.textContent.trim();

    if (
      !resultText ||
      resultText === "Your conversion result will appear here."
    ) {
      alert("Please convert an amount first.");
      return;
    }

    const printContent = document.createElement("div");

    printContent.innerHTML = `
      <h2>KaamKhoj Jobs</h2>
      <h3>Currency Conversion Result</h3>
      <p>${resultText}</p>
      <p>Printed: ${new Date().toLocaleString()}</p>
      <p>Note: Currency rates are estimates and may change.</p>
    `;

    const originalContent = document.body.innerHTML;

    document.body.innerHTML = printContent.outerHTML;

    window.print();

    document.body.innerHTML = originalContent;

    location.reload();

  });
}
  // COPY CURRENCY CONVERSION RESULT

const copyConversionResultButton =
  document.getElementById("copyConversionResult");

if (copyConversionResultButton) {

  copyConversionResultButton.addEventListener("click", async function() {

    const result =
      document.getElementById("currencyConversionResult");

    const resultText = result.textContent.trim();

    if (
      !resultText ||
      resultText === "Your conversion result will appear here."
    ) {
      alert("Please convert an amount first.");
      return;
    }

    try {

      await navigator.clipboard.writeText(resultText);

      alert("Conversion result copied successfully!");

    } catch (error) {

      alert("Copy is not available in this preview. You can copy the result manually.");

    }

  });
}
  
// AUTOMATIC CONVERSION WHEN AMOUNT OR CURRENCY CHANGES

function runAutomaticConversion() {

  const amountInput =
    document.getElementById("converterAmount");

  if (!amountInput || amountInput.value.trim() === "") {
    return;
  }

  isAutomaticConversion = true;

  convertButton.click();

  isAutomaticConversion = false;
}

// LISTEN FOR AMOUNT CHANGES

const automaticAmountInput =
  document.getElementById("converterAmount");

if (automaticAmountInput) {
  automaticAmountInput.addEventListener(
    "input",
    runAutomaticConversion
  );
}

// LISTEN FOR SOURCE CURRENCY CHANGES

const automaticFromCurrency =
  document.getElementById("converterFrom");

if (automaticFromCurrency) {
  automaticFromCurrency.addEventListener(
    "change",
    runAutomaticConversion
  );
}

// LISTEN FOR TARGET CURRENCY CHANGES

const automaticToCurrency =
  document.getElementById("converterTo");

if (automaticToCurrency) {
  automaticToCurrency.addEventListener(
    "change",
    runAutomaticConversion
  );
}

  
// CURRENCY CONVERSION HISTORY

function displayCurrencyHistory() {

  const historyContainer =
    document.getElementById("currencyConversionHistory");

  if (!historyContainer) return;

  const history = JSON.parse(
    localStorage.getItem("kaamkhoj_currency_history") || "[]"
  );

  historyContainer.textContent = "";

  if (history.length === 0) {
    historyContainer.textContent = "No conversion history yet.";
    return;
  }

  history.forEach(function(item) {

    const entry = document.createElement("p");

    entry.textContent =
      item.conversion +
      " | " +
      item.date;

    historyContainer.appendChild(entry);
  });
}

// SAVE EACH SUCCESSFUL CONVERSION

const historyConvertButton =
  document.getElementById("convertCurrencyButton");

if (historyConvertButton) {

  historyConvertButton.addEventListener("click", function() {

    const amount = Number(
      document.getElementById("converterAmount").value
    );

    const from =
      document.getElementById("converterFrom").value;

    const to =
      document.getElementById("converterTo").value;

    const result =
      document.getElementById("currencyConversionResult");

    if (
  isAutomaticConversion ||
  !Number.isFinite(amount) ||
  amount <= 0
) return;

    if (
      result.textContent.startsWith("Please") ||
      result.textContent.startsWith("Exchange rate") ||
      result.textContent.startsWith("Live PI")
    ) {
      return;
    }

    const history = JSON.parse(
      localStorage.getItem("kaamkhoj_currency_history") || "[]"
    );

    history.unshift({
      conversion: result.textContent,
      date: new Date().toLocaleString()
    });

    // KEEP ONLY THE 10 MOST RECENT CONVERSIONS
    localStorage.setItem(
      "kaamkhoj_currency_history",
      JSON.stringify(history.slice(0, 10))
    );

    displayCurrencyHistory();
  });
}

// CLEAR CONVERSION HISTORY

const clearHistoryButton =
  document.getElementById("clearCurrencyHistory");

if (clearHistoryButton) {

  clearHistoryButton.addEventListener("click", function() {

    localStorage.removeItem("kaamkhoj_currency_history");

    displayCurrencyHistory();
  });
}
  
// EXPORT CURRENCY CONVERSION HISTORY

const exportCurrencyHistoryButton =
  document.getElementById("exportCurrencyHistory");

if (exportCurrencyHistoryButton) {

  exportCurrencyHistoryButton.addEventListener("click", function() {

    const history = JSON.parse(
      localStorage.getItem("kaamkhoj_currency_history") || "[]"
    );

    if (history.length === 0) {
      alert("There is no conversion history to export.");
      return;
    }

    // PREPARE CSV DATA

    function escapeCsv(value) {
      return '"' + String(value || "").replace(/"/g, '""') + '"';
    }

    const rows = [
      ["Conversion", "Date"],
      ...history.map(function(item) {
        return [item.conversion, item.date];
      })
    ];

    const csv = rows
      .map(function(row) {
        return row.map(escapeCsv).join(",");
      })
      .join("\r\n");

    // CREATE CSV DOWNLOAD

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "kaamkhoj-conversion-history.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Conversion history export started!");

  });
}

// COPY CURRENCY CONVERSION HISTORY

const copyCurrencyHistoryButton =
  document.getElementById("copyCurrencyHistory");

if (copyCurrencyHistoryButton) {

  copyCurrencyHistoryButton.addEventListener("click", async function() {

    const history = JSON.parse(
      localStorage.getItem("kaamkhoj_currency_history") || "[]"
    );

    if (history.length === 0) {
      alert("There is no conversion history to copy.");
      return;
    }

    function escapeCopyCsv(value) {
      return '"' + String(value || "").replace(/"/g, '""') + '"';
    }

    const rows = [
      ["Conversion", "Date"],
      ...history.map(function(item) {
        return [item.conversion, item.date];
      })
    ];

    const csv = rows
      .map(function(row) {
        return row.map(escapeCopyCsv).join(",")
      })
      .join("\r\n");

    try {

      if (navigator.clipboard && navigator.clipboard.writeText) {

        await navigator.clipboard.writeText(csv);

      } else {

        const textArea = document.createElement("textarea");
        textArea.value = csv;
        document.body.appendChild(textArea);
        textArea.select();

        const copied = document.execCommand("copy");

        document.body.removeChild(textArea);

        if (!copied) {
          throw new Error("Copy failed");
        }
      }

      alert("Conversion history copied! Open Google Sheets and paste it.");

    } catch (error) {

      alert("Could not copy history. Please try again.");

      console.error("Copy history error:", error);
    }
  });
}


// DISPLAY SAVED HISTORY WHEN PAGE OPENS

displayCurrencyHistory();

// CURRENCY RATE ALERT SYSTEM

function getCurrentCurrencyRate(pair) {

  if (pair === "USD_NPR") return usdToNprRate;
  if (pair === "PI_USD") return piToUsdRate;
  if (pair === "PI_NPR") return piToNprRate;

  return 0;
}

// DISPLAY SAVED ALERTS



// DISPLAY, EDIT, PAUSE, RESUME AND DELETE CURRENCY ALERTS

function displayCurrencyAlerts() {

  const list = document.getElementById("currencyAlertList");
  if (!list) return;

  const alerts = JSON.parse(
    localStorage.getItem("kaamkhoj_currency_alerts") || "[]"
  );

  list.textContent = "";

  if (alerts.length === 0) {
    list.textContent = "No rate alerts set yet.";
    return;
  }

  alerts.forEach(function(item, index) {

    const entry = document.createElement("div");

    const details = document.createElement("p");

    const currentRate = getCurrentCurrencyRate(item.pair);

    
const direction = item.direction || "above";

details.textContent =
  item.pair.replace("_", " / ") +
  " | Current: " +
  (currentRate > 0
    ? currentRate.toLocaleString("en-US", {
        maximumFractionDigits: 6
      })
    : "Unavailable") +
  " | Target: " +
  item.target +
  " | Condition: " +
  (direction === "below" ? "Falls to or below" : "Rises to or above") +
  (item.paused
    ? " — Paused"
    : item.triggered
      ? " — Alert reached!"
      : " — Waiting");


    entry.appendChild(details);

    
    // EDIT ALERT WITH SAVE AND CANCEL BUTTONS

    const editButton = document.createElement("button");
    editButton.textContent = "Edit Alert";

    editButton.addEventListener("click", function() {

      const editArea = document.createElement("div");

      // EDIT TARGET RATE
      const targetInput = document.createElement("input");
      targetInput.type = "number";
      targetInput.min = "0";
      targetInput.step = "any";
      targetInput.value = item.target;
      targetInput.placeholder = "Enter new target rate";

      // EDIT ALERT DIRECTION
      const directionSelect = document.createElement("select");

      const aboveOption = document.createElement("option");
      aboveOption.value = "above";
      aboveOption.textContent = "When rate rises to or above target";

      const belowOption = document.createElement("option");
      belowOption.value = "below";
      belowOption.textContent = "When rate falls to or below target";

      directionSelect.appendChild(aboveOption);
      directionSelect.appendChild(belowOption);

      directionSelect.value = item.direction || "above";

      const saveButton = document.createElement("button");
      saveButton.textContent = "Save";

      const cancelButton = document.createElement("button");
      cancelButton.textContent = "Cancel";

      const editMessage = document.createElement("p");

      saveButton.addEventListener("click", function() {

        const newTarget = Number(targetInput.value);
        const newDirection = directionSelect.value;

        if (!Number.isFinite(newTarget) || newTarget <= 0) {
          editMessage.textContent = "Please enter a valid target rate.";
          return;
        }

        const savedAlerts = JSON.parse(
          localStorage.getItem("kaamkhoj_currency_alerts") || "[]"
        );

        savedAlerts[index].target = newTarget;
        savedAlerts[index].direction = newDirection;
        savedAlerts[index].triggered = false;
        savedAlerts[index].waitingForDrop = false;

        localStorage.setItem(
          "kaamkhoj_currency_alerts",
          JSON.stringify(savedAlerts)
        );

        displayCurrencyAlerts();
      });

      cancelButton.addEventListener("click", function() {
        displayCurrencyAlerts();
      });

      editArea.appendChild(targetInput);
      editArea.appendChild(directionSelect);
      editArea.appendChild(saveButton);
      editArea.appendChild(cancelButton);
      editArea.appendChild(editMessage);

      entry.insertBefore(editArea, pauseButton);

      editButton.disabled = true;
    });

    entry.appendChild(editButton);

    // PAUSE OR RESUME ALERT

    const pauseButton = document.createElement("button");

    pauseButton.textContent = item.paused
      ? "Resume Alert"
      : "Pause Alert";

    pauseButton.addEventListener("click", function() {

      const savedAlerts = JSON.parse(
        localStorage.getItem("kaamkhoj_currency_alerts") || "[]"
      );

      savedAlerts[index].paused =
        !savedAlerts[index].paused;

      localStorage.setItem(
        "kaamkhoj_currency_alerts",
        JSON.stringify(savedAlerts)
      );

      displayCurrencyAlerts();
    });

    entry.appendChild(pauseButton);

    
    // RESET TRIGGERED ALERT

    if (item.triggered) {

      const resetButton = document.createElement("button");

      resetButton.textContent = "Reset Alert";

      resetButton.addEventListener("click", function() {

        const savedAlerts = JSON.parse(
          localStorage.getItem("kaamkhoj_currency_alerts") || "[]"
        );

        const savedDirection =
          savedAlerts[index].direction || "above";

        savedAlerts[index].triggered = false;
        savedAlerts[index].waitingForDrop = true;

        savedAlerts[index].resetDirection = savedDirection;

        localStorage.setItem(
          "kaamkhoj_currency_alerts",
          JSON.stringify(savedAlerts)
        );

        displayCurrencyAlerts();
      });

      entry.appendChild(resetButton);
    }

    // DELETE ALERT

    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete Alert";

    deleteButton.addEventListener("click", function() {

      const savedAlerts = JSON.parse(
        localStorage.getItem("kaamkhoj_currency_alerts") || "[]"
      );

      savedAlerts.splice(index, 1);

      localStorage.setItem(
        "kaamkhoj_currency_alerts",
        JSON.stringify(savedAlerts)
      );

      displayCurrencyAlerts();
    });

    entry.appendChild(deleteButton);

    list.appendChild(entry);
  });
}



// CREATE A NEW RATE ALERT

const addCurrencyAlertButton =
  document.getElementById("addCurrencyAlert");

if (addCurrencyAlertButton) {

  addCurrencyAlertButton.addEventListener("click", function() {

    const pair =
      document.getElementById("alertCurrencyPair").value;

    const direction =
      document.getElementById("alertDirection").value;

    const target = Number(
      document.getElementById("alertTargetRate").value
    );

    const message =
      document.getElementById("currencyAlertMessage");

    if (!Number.isFinite(target) || target <= 0) {
      message.textContent = "Please enter a valid target rate.";
      return;
    }

    // LOAD EXISTING ALERTS

    const alerts = JSON.parse(
      localStorage.getItem("kaamkhoj_currency_alerts") || "[]"
    );

    // PREVENT DUPLICATE ALERTS

    const duplicateAlert = alerts.some(function(item) {
      return item.pair === pair &&
             (item.direction || "above") === direction &&
             Number(item.target) === target;
    });

    if (duplicateAlert) {
      message.textContent =
        "This exact currency alert already exists.";
      return;
    }

    // SAVE NEW ALERT

    alerts.push({
      pair: pair,
      direction: direction,
      target: target,
      triggered: false,
      paused: false
    });

    localStorage.setItem(
      "kaamkhoj_currency_alerts",
      JSON.stringify(alerts)
    );

    document.getElementById("alertTargetRate").value = "";

    message.textContent = "Your currency rate alert has been saved.";

    displayCurrencyAlerts();
  });
}


// BROWSER CURRENCY NOTIFICATIONS

const enableCurrencyNotificationsButton =
  document.getElementById("enableCurrencyNotifications");

if (enableCurrencyNotificationsButton) {

  enableCurrencyNotificationsButton.addEventListener("click", async function() {

    const status =
      document.getElementById("currencyNotificationStatus");

    if (!("Notification" in window)) {
      status.textContent =
        "Your browser does not support notifications.";
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      status.textContent =
        "Browser notifications enabled successfully!";

      new Notification("KaamKhoj Jobs", {
        body: "Currency rate notifications are now enabled."
      });

    } else if (permission === "denied") {
      status.textContent =
        "Notifications are blocked. Please enable them in browser settings.";

    } else {
      status.textContent =
        "Notification permission was not granted.";
    }
  });
}

// DISPLAY CURRENCY ALERT NOTIFICATION HISTORY

function displayCurrencyNotificationHistory() {

  const historyContainer =
    document.getElementById("currencyNotificationHistory");

  if (!historyContainer) return;

  const history = JSON.parse(
    localStorage.getItem("kaamkhoj_currency_notification_history") || "[]"
  );

  historyContainer.textContent = "";

  if (history.length === 0) {
    historyContainer.textContent = "No notification history yet.";
    return;
  }

  history.forEach(function(item) {

    const entry = document.createElement("p");

    entry.textContent =
      item.message + " | " + item.date;

    historyContainer.appendChild(entry);
  });
}

// CLEAR NOTIFICATION HISTORY

const clearCurrencyNotificationHistoryButton =
  document.getElementById("clearCurrencyNotificationHistory");

if (clearCurrencyNotificationHistoryButton) {

  clearCurrencyNotificationHistoryButton.addEventListener("click", function() {

    localStorage.removeItem(
      "kaamkhoj_currency_notification_history"
    );

    displayCurrencyNotificationHistory();
  });
}

// EXPORT CURRENCY ALERT NOTIFICATION HISTORY

const exportCurrencyNotificationHistoryButton =
  document.getElementById("exportCurrencyNotificationHistory");

if (exportCurrencyNotificationHistoryButton) {

  exportCurrencyNotificationHistoryButton.addEventListener("click", function() {

    const history = JSON.parse(
      localStorage.getItem("kaamkhoj_currency_notification_history") || "[]"
    );

    if (history.length === 0) {
      alert("There is no alert history to export.");
      return;
    }

    // PREPARE CSV DATA

    function escapeAlertCsv(value) {
      return '"' + String(value || "").replace(/"/g, '""') + '"';
    }

    const rows = [
      ["Alert Message", "Date"],
      ...history.map(function(item) {
        return [item.message, item.date];
      })
    ];

    const csv = rows
      .map(function(row) {
        return row.map(escapeAlertCsv).join(",");
      })
      .join("\r\n");

    // CREATE CSV DOWNLOAD

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "kaamkhoj-currency-alert-history.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Alert history export started!");

  });
}
  
// COPY CURRENCY ALERT NOTIFICATION HISTORY

const copyCurrencyNotificationHistoryButton =
  document.getElementById("copyCurrencyNotificationHistory");

if (copyCurrencyNotificationHistoryButton) {

  copyCurrencyNotificationHistoryButton.addEventListener("click", async function() {

    const history = JSON.parse(
      localStorage.getItem("kaamkhoj_currency_notification_history") || "[]"
    );

    if (history.length === 0) {
      alert("There is no alert history to copy.");
      return;
    }

    function escapeAlertCopyCsv(value) {
      return '"' + String(value || "").replace(/"/g, '""') + '"';
    }

    const rows = [
      ["Alert Message", "Date"],
      ...history.map(function(item) {
        return [item.message, item.date];
      })
    ];

    const csv = rows
      .map(function(row) {
        return row.map(escapeAlertCopyCsv).join(",");
      })
      .join("\r\n");

    try {

      if (navigator.clipboard && navigator.clipboard.writeText) {

        await navigator.clipboard.writeText(csv);

      } else {

        const textArea = document.createElement("textarea");
        textArea.value = csv;
        document.body.appendChild(textArea);
        textArea.select();

        const copied = document.execCommand("copy");

        document.body.removeChild(textArea);

        if (!copied) {
          throw new Error("Copy failed");
        }
      }

      alert("Alert history copied! Open Google Sheets and paste it.");

    } catch (error) {

      alert("Could not copy alert history. Please try again.");
      console.error("Copy alert history error:", error);
    }
  });
}


// SHOW HISTORY WHEN PAGE OPENS

displayCurrencyNotificationHistory();



// CHECK WHETHER ANY TARGET RATE HAS BEEN REACHED

function checkCurrencyAlerts() {

  const alerts = JSON.parse(
    localStorage.getItem("kaamkhoj_currency_alerts") || "[]"
  );

  let changed = false;

  alerts.forEach(function(item) {

    // SKIP PAUSED ALERTS
    if (item.paused) return;

    const currentRate = getCurrentCurrencyRate(item.pair);

    if (currentRate <= 0) return;

    const direction = item.direction || "above";

    // AFTER RESET, WAIT FOR RATE TO MOVE AWAY FROM TARGET

    if (item.waitingForDrop) {

      if (
        (direction === "above" && currentRate < item.target) ||
        (direction === "below" && currentRate > item.target)
      ) {
        item.waitingForDrop = false;
        changed = true;
      }

      return;
    }

    // CHECK SELECTED ALERT DIRECTION

    const targetReached =
      direction === "below"
        ? currentRate <= item.target
        : currentRate >= item.target;

    if (!item.triggered && targetReached) {

      item.triggered = true;
      changed = true;

      // CREATE ALERT MESSAGE

      const alertMessage =
        item.pair.replace("_", " / ") +
        " has reached " +
        currentRate +
        ". Your target was " +
        item.target +
        ". Condition: " +
        direction + ".";

      // SAVE ALERT IN NOTIFICATION HISTORY

      const notificationHistory = JSON.parse(
        localStorage.getItem("kaamkhoj_currency_notification_history") || "[]"
      );

      notificationHistory.unshift({
        message: alertMessage,
        date: new Date().toLocaleString()
      });

      // KEEP ONLY 20 RECENT ALERTS

      localStorage.setItem(
        "kaamkhoj_currency_notification_history",
        JSON.stringify(notificationHistory.slice(0, 20))
      );

      // SHOW NOTIFICATION

      if (
        "Notification" in window &&
        Notification.permission === "granted"
      ) {

        new Notification("KaamKhoj Currency Alert!", {
          body: alertMessage
        });

      } else {

        alert("Currency Rate Alert!\n\n" + alertMessage);
      }

      // REFRESH NOTIFICATION HISTORY

      displayCurrencyNotificationHistory();
    }
  });

  if (changed) {
    localStorage.setItem(
      "kaamkhoj_currency_alerts",
      JSON.stringify(alerts)
    );
  }

  displayCurrencyAlerts();
}


// SHOW SAVED ALERTS WHEN PAGE OPENS

displayCurrencyAlerts();



// REFRESH LIVE CURRENCY RATES

const refreshCurrencyButton =
  document.getElementById("refreshCurrencyRates");

if (refreshCurrencyButton) {

  refreshCurrencyButton.addEventListener("click", async function() {

    refreshCurrencyButton.disabled = true;
    refreshCurrencyButton.textContent = "Refreshing...";

    const information =
      document.getElementById("currencyRateInformation");

    if (information) {
      information.textContent = "Refreshing live exchange rates...";
    }

    try {

      await loadCurrencyRate();

      if (information) {
        information.textContent =
          currencyRateSource === "Live rates"
            ? "Live rates refreshed successfully. Updated: " +
              new Date(currencyRatesUpdatedAt).toLocaleString()
            : "Live API unavailable. Using " +
              currencyRateSource + ".";
      }

      const amountInput =
        document.getElementById("converterAmount");

      if (
        amountInput &&
        amountInput.value.trim() !== "" &&
        typeof runAutomaticConversion === "function"
      ) {
        runAutomaticConversion();
      }

    } catch (error) {

      console.error("Currency refresh error:", error);

      if (information) {
        information.textContent =
          "Could not refresh live rates. Available fallback rates are being used.";
      }
    }

    refreshCurrencyButton.disabled = false;
    refreshCurrencyButton.textContent = "Refresh Live Rates";
  });
}

// ADMIN DASHBOARD LIVE RATE REFRESH

const adminRefreshLiveRatesButton =
  document.getElementById("adminRefreshLiveRates");

if (adminRefreshLiveRatesButton) {

  adminRefreshLiveRatesButton.addEventListener(
    "click",
    async function() {

      adminRefreshLiveRatesButton.disabled = true;
      adminRefreshLiveRatesButton.textContent =
        "Refreshing...";

      const sourceDisplay =
        document.getElementById("adminLiveRatesSource");

      try {

        await loadCurrencyRate();

        // Keep the history result message visible.
// Do not overwrite it here.

      } catch (error) {

        console.error(
          "Admin currency refresh error:",
          error
        );

        if (sourceDisplay) {
          sourceDisplay.textContent =
            "Rate refresh failed. Using available fallback rates.";
        }

      }

      adminRefreshLiveRatesButton.disabled = false;
      adminRefreshLiveRatesButton.textContent =
        "Refresh Live Rates";

    }
  );

}
let currencyHistoryDisplayLimit = 5;

// LOAD ADMIN CURRENCY RATE HISTORY

async function loadAdminCurrencyHistory() {

  const historyList =
    document.getElementById("adminCurrencyHistoryList");

  const showMoreButton =
    document.getElementById("showMoreCurrencyHistory");

  if (!historyList) return;

  historyList.textContent = "Loading currency history...";

  if (showMoreButton) {
    showMoreButton.style.display = "none";
  }

  try {

    const { data, error } = await supabaseClient
      .from("currency_rate_history")
      .select(`
        previous_usd_npr,
        new_usd_npr,
        previous_pi_usd,
        new_pi_usd,
        previous_pi_npr,
        new_pi_npr,
        rate_source,
        created_at
      `)
      .order("created_at", { ascending: false })
      .limit(currencyHistoryDisplayLimit + 1);

    if (error) throw error;

    historyList.innerHTML = "";

    if (!data || data.length === 0) {
      historyList.textContent =
        "No currency history records found.";
      return;
    }

    const hasMore =
      data.length > currencyHistoryDisplayLimit;

    const visibleRecords =
      data.slice(0, currencyHistoryDisplayLimit);

    visibleRecords.forEach(function(item) {

      const card = document.createElement("div");
      card.className = "job-card";

      const date = document.createElement("p");
      date.textContent =
        "Updated: " +
        new Date(item.created_at).toLocaleString();

      card.appendChild(date);

      const details = [
        ["USD/NPR Previous", item.previous_usd_npr],
        ["USD/NPR New", item.new_usd_npr],
        ["PI/USD Previous", item.previous_pi_usd],
        ["PI/USD New", item.new_pi_usd],
        ["PI/NPR Previous", item.previous_pi_npr],
        ["PI/NPR New", item.new_pi_npr]
      ];

      details.forEach(function(detail) {

        const line = document.createElement("p");

        line.textContent =
          detail[0] + ": " +
          (detail[1] === null || detail[1] === undefined
            ? "Not available"
            : detail[1]);

        card.appendChild(line);

      });

      const source = document.createElement("p");

      source.textContent =
        "Source: " + (item.rate_source || "Not specified");

      card.appendChild(source);

      historyList.appendChild(card);

    });

    if (showMoreButton && hasMore) {
      showMoreButton.style.display = "block";
    }

  } catch (error) {

    console.error("Currency history loading error:", error);

    historyList.textContent =
      "Could not load currency history: " + error.message;

  }
}


 // SHOW MORE CURRENCY HISTORY

const showMoreCurrencyHistoryButton =
  document.getElementById("showMoreCurrencyHistory");

if (showMoreCurrencyHistoryButton) {

  showMoreCurrencyHistoryButton.addEventListener(
    "click",
    async function() {

      showMoreCurrencyHistoryButton.disabled = true;
      showMoreCurrencyHistoryButton.textContent = "Loading...";

      currencyHistoryDisplayLimit += 5;

      await loadAdminCurrencyHistory();

      showMoreCurrencyHistoryButton.disabled = false;
      showMoreCurrencyHistoryButton.textContent = "Show More";

    }
  );

}

// REFRESH ADMIN CURRENCY HISTORY BUTTON

const refreshCurrencyHistoryButton =
  document.getElementById("refreshCurrencyHistory");

if (refreshCurrencyHistoryButton) {

  refreshCurrencyHistoryButton.addEventListener(
    "click",
    async function() {

      refreshCurrencyHistoryButton.disabled = true;

      refreshCurrencyHistoryButton.textContent =
        "Refreshing...";

      await loadAdminCurrencyHistory();

      refreshCurrencyHistoryButton.disabled = false;

      refreshCurrencyHistoryButton.textContent =
        "Refresh Currency History";

    }
  );

}

  // 4. DISPLAY JOBS AND PROJECTS

  function showJobs(items, container, isJob) {
    if (!container) {
      console.error("Listing container not found.");
      return;
    }

    container.innerHTML = "";

    items.forEach(item => {
      const card = document.createElement("div");
      card.className = "job-card";

      // JOB TITLE
      const heading = document.createElement("h3");
      heading.textContent = item.title;
      card.appendChild(heading);
      // FREELANCE PROJECT CATEGORY
if (!isJob && item.category) {
  const categoryLabel = document.createElement("p");
  categoryLabel.className = "project-category";

  categoryLabel.textContent =
    "Category: " + item.category;

  categoryLabel.style.color = "#173f85";
  categoryLabel.style.fontWeight = "bold";

  card.appendChild(categoryLabel);
}

      // COMPANY NAME
      if (isJob) {
        const company = document.createElement("p");
        company.textContent =
          "Company: " + (item.company || "Not specified");
        card.appendChild(company);

        // VERIFIED EMPLOYER BADGE
        if (item.isVerified) {
          const verifiedBadge = document.createElement("span");
          verifiedBadge.textContent = "✓ Verified Employer";
          verifiedBadge.style.color = "green";
          verifiedBadge.style.fontWeight = "bold";
          verifiedBadge.style.display = "block";
          verifiedBadge.style.marginBottom = "10px";
          card.appendChild(verifiedBadge);
        }

        // LOCATION
        const location = document.createElement("p");
        location.textContent =
          "Location: " + (item.location || "Not specified");
        card.appendChild(location);

        // JOB TYPE
        const type = document.createElement("p");
        type.textContent =
          "Job type: " + (item.type || "Not specified");
        card.appendChild(type);

        
        // SALARY WITH CURRENCY
        const salary = document.createElement("p");
        const currency = ["NPR", "USD", "PI"].includes(item.currency)
          ? item.currency
          : "NPR";

        let salaryAmount = item.salary || "Not specified";

        if (salaryAmount !== "Not specified") {
          salaryAmount = String(salaryAmount).replace(
            /^(NPR|USD|PI)\s*/i,
            ""
          );
        }

const salaryPeriodLabels = {
  Hourly: "Per Hour",
  Daily: "Per Day",
  Weekly: "Per Week",
  Monthly: "Per Month",
  Yearly: "Per Year",
  Fixed: "Fixed Project Price",
  "Fixed Project Price": "Fixed Project Price"
};

const salaryPeriod = salaryPeriodLabels[
  item.salaryPeriod || "Monthly"
] || "Per Month";

salary.textContent =
  "Salary: " + currency + " " + salaryAmount +
  " - " + salaryPeriod;

        card.appendChild(salary);

        // SHOW ESTIMATED CURRENCY COMPARISON
        const numericSalary = Number(
          String(salaryAmount).replace(/,/g, "")
        );

        if (
          salaryAmount !== "Not specified" &&
          Number.isFinite(numericSalary) &&
          numericSalary > 0
        ) {
          const salaryComparison = getSalaryComparison(
            numericSalary,
            currency
          );

          if (salaryComparison) {
            const comparison = document.createElement("p");
            comparison.textContent = salaryComparison;
            comparison.style.color = "#16803c";
            comparison.style.fontSize = "14px";
            card.appendChild(comparison);
          }
        }
       }
      
      
      // VIEW DETAILS BUTTON
      const detailsButton = document.createElement("button");
      detailsButton.textContent = "View Details";

      const detailsBox = document.createElement("div");
      detailsBox.className = "job-details hidden";

      // JOB DESCRIPTION
      function addDetail(label, value) {
        if (value === undefined || value === null || value === "") {
          return;
        }

        const p = document.createElement("p");
        p.textContent = label + ": " + value;
        detailsBox.appendChild(p);
      }

      addDetail("Job Title", item.title);

      if (isJob) {
        addDetail("Company", item.company);
        addDetail("Location", item.location);
        addDetail("Category", item.category);
        addDetail("Job Type", item.type);

        const currency = ["NPR", "USD", "PI"].includes(item.currency)
          ? item.currency
          : "NPR";

        let salaryAmount = item.salary || "Not specified";

        if (salaryAmount !== "Not specified") {
          salaryAmount = String(salaryAmount).replace(
            /^(NPR|USD|PI)\s*/i,
            ""
          );
        }

        const periodLabels = {
          Hourly: "Per Hour",
          Daily: "Per Day",
          Weekly: "Per Week",
          Monthly: "Per Month",
          Yearly: "Per Year",
          Fixed: "Fixed Project Price",
          "Fixed Project Price": "Fixed Project Price"
        };

        const period = periodLabels[
          item.salaryPeriod || "Monthly"
        ] || "Per Month";

        addDetail(
          "Salary",
          currency + " " + salaryAmount + " - " + period
        );

        addDetail("Description", item.description);

        addDetail(
          "Employer Verification",
          item.isVerified ? "Verified Employer" : "Not Verified"
        );
            } else {
        addDetail("Client", item.client);
        addDetail("Description", item.description);
        addDetail("Category", item.category);
        addDetail("Required Skills", item.skills);
        addDetail("Budget", item.budget);
        addDetail("Delivery Deadline", item.deadline);
      }

      detailsButton.addEventListener("click", function() {

  detailsBox.classList.toggle("hidden");

  detailsButton.textContent =
    detailsBox.classList.contains("hidden")
      ? "View Details"
      : "Hide Details";

  // SAVE RECENTLY VIEWED ONLINE JOB
  if (
    isJob &&
    item.source === "supabase" &&
    Number.isInteger(Number(item.id))
  ) {
    let recentlyViewed = JSON.parse(
      localStorage.getItem("kaamkhoj_recently_viewed") || "[]"
    );

    recentlyViewed = recentlyViewed.filter(
      job => Number(job.id) !== Number(item.id)
    );

    recentlyViewed.unshift({
      id: Number(item.id),
      viewedAt: new Date().toISOString()
    });

    recentlyViewed = recentlyViewed.slice(0, 20);

    localStorage.setItem(
      "kaamkhoj_recently_viewed",
      JSON.stringify(recentlyViewed)
    );
  }

});

      
      card.appendChild(detailsButton);
      card.appendChild(detailsBox);

      // SAVE JOB / FAVOURITE BUTTON
      if (isJob) {
        const favoriteButton = document.createElement("button");
        favoriteButton.textContent = "⭐ Save Job";

        favoriteButton.addEventListener("click", function() {
          toggleFavoriteJob(item, favoriteButton);
        });

        card.appendChild(favoriteButton);
      }

      // APPLY OR SEND PROPOSAL BUTTON

      const button = document.createElement("button");

      if (isJob) {
        button.textContent = "Apply";

        button.addEventListener("click", function() {
          if (item.source !== "supabase") {
            alert(
              "This is a sample job. Please select an online job from Supabase."
            );
            return;
          }

          applyForJob(item);
        });
      } else {
  button.textContent = "Send Proposal";

  button.addEventListener("click", function() {
    const proposalForm =
      document.getElementById("freelanceProposalForm");

    if (!proposalForm) {
      alert("Proposal form not found.");
      return;
    }

    proposalForm.classList.remove("hidden");

    const projectName = document.getElementById("proposalProjectName");

    if (projectName) {
      projectName.textContent = item.title;
    }

    proposalForm.dataset.projectTitle = item.title;
    proposalForm.dataset.projectId =
  item.source === "supabase" ? item.id : "";
    console.log("TEST PROJECT ID:", item.id);
console.log("PROPOSAL FORM PROJECT ID:", proposalForm.dataset.projectId);
    proposalForm.dataset.clientName = item.client || "";
    proposalForm.dataset.projectBudget = item.budget || "";

    proposalForm.scrollIntoView({ behavior: "smooth" });
  });
}

      card.appendChild(button);
      container.appendChild(card);
    });
  }


// 4A. SAVE OR REMOVE FAVOURITE JOB

async function toggleFavoriteJob(job, button) {

  if (
    job.source !== "supabase" ||
    !Number.isInteger(Number(job.id))
  ) {
    alert("Only online jobs can be saved.");
    return;
  }

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    alert("Please login to save your favourite jobs.");
    return;
  }

  button.disabled = true;
  button.textContent = "Please wait...";

  try {

    const { data: existing, error: checkError } =
      await supabaseClient
        .from("user_favorite_jobs")
        .select("id")
        .eq("user_id", user.id)
        .eq("job_id", Number(job.id))
        .maybeSingle();

    if (checkError) {
      throw checkError;
    }

    // REMOVE EXISTING FAVOURITE

    if (existing) {

      const { error: deleteError } =
        await supabaseClient
          .from("user_favorite_jobs")
          .delete()
          .eq("id", existing.id);

      if (deleteError) {
        throw deleteError;
      }

      button.textContent = "⭐ Save Job";
      alert("Job removed from your favourites.");

    } else {

      // SAVE NEW FAVOURITE

      const { error: insertError } =
        await supabaseClient
          .from("user_favorite_jobs")
          .insert({
            user_id: user.id,
            job_id: Number(job.id)
          });

      if (insertError) {

        // HANDLE DUPLICATE FAVOURITE

        if (insertError.code === "23505") {
          button.textContent = "★ Saved";
          alert("This job is already in your favourites.");
          return;
        }

        throw insertError;
      }

      button.textContent = "★ Saved";
      alert("Job added to your favourites!");
    }

  } catch (error) {

    console.error("Favourite job error:", error);

    button.textContent = "⭐ Save Job";

    alert(
      "Could not update favourite job: " + error.message
    );

  } finally {

    button.disabled = false;

  }
}


  // 5. APPLY FOR A JOB
  
let selectedJobForApplication = null;


async function applyForJob(job) {

  selectedJobForApplication = job;
    // OPEN JOBS PAGE BEFORE SHOWING APPLICATION FORM

  document.querySelectorAll(".page").forEach(page => {
    page.classList.add("hidden");
  });

  const jobsPage = document.getElementById("jobsPage");

  if (jobsPage) {
    jobsPage.classList.remove("hidden");
  }

  document.querySelectorAll(".tab").forEach(tab => {
    tab.classList.toggle(
      "active",
      tab.dataset.page === "jobs"
    );
  });

  const form = document.getElementById("applicationForm");
  const title = document.getElementById("selectedJobTitle");
  const result = document.getElementById("applicationMessage");

  if (form && title) {
    title.textContent = "Applying for: " + job.title;
    form.classList.remove("hidden");
    form.scrollIntoView({ behavior: "smooth" });
  }

  // Load the logged-in user's profile from Supabase
  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    if (result) {
      result.textContent = "Please login to load your saved profile.";
    }
    return;
  }

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    if (result) {
      result.textContent = "Could not load profile: " + error.message;
    }
    return;
  }

  if (!profile) {
    if (result) {
      result.textContent = "No saved Supabase profile found.";
    }
    return;
  }
  

// Fill My Profile fields
document.getElementById("userName").value =
  profile.full_name || "";

document.getElementById("userPhone").value =
  profile.phone || "";

document.getElementById("userEmail").value =
  profile.email || "";

document.getElementById("userCV").value =
  profile.cv_url || "";
  
  // LOAD SAVED PROFILE PHOTO

  const profilePhotoPreview =
    document.getElementById("profilePhotoPreview");

  if (profilePhotoPreview) {
    if (profile.avatar_url) {
      profilePhotoPreview.src = profile.avatar_url;
      profilePhotoPreview.style.display = "block";
    } else {
      profilePhotoPreview.src = "";
      profilePhotoPreview.style.display = "none";
    }
  }


document.getElementById("userSkills").value =
  profile.skills || "";

document.getElementById("userEducation").value =
  profile.education || "";

document.getElementById("userExperience").value =
  profile.experience || "";

document.getElementById("userLocation").value =
  profile.location || "";

document.getElementById("jobType").value =
  profile.preferred_job_type || "Full-time";
  updateProfileCompletion();

// Fill application form with Supabase profile details
document.getElementById("applicantName").value =
  profile.full_name || "";

document.getElementById("applicantPhone").value =
  profile.phone || "";

document.getElementById("applicantEmail").value =
  profile.email || "";

document.getElementById("applicantCV").value =
  profile.cv_url || "";

document.getElementById("applicantSkills").value =
  profile.skills || "";

document.getElementById("applicantEducation").value =
  profile.education || "";

document.getElementById("applicantExperience").value =
  profile.experience || "";

document.getElementById("applicantLocation").value =
  profile.location || "";

if (result) {
  result.textContent =
    "Your Supabase profile has been loaded successfully.";
  }
}
  
// SUBMIT JOB APPLICATION

const submitApplication = document.getElementById("submitApplication");

if (submitApplication) {
  submitApplication.addEventListener("click", async function () {

    const name = document.getElementById("applicantName").value.trim();
    const phone = document.getElementById("applicantPhone").value.trim();
    const email = document.getElementById("applicantEmail").value.trim();
    const cv = document.getElementById("applicantCV").value.trim();
    const message = document.getElementById("applicantMessage").value.trim();
    const result = document.getElementById("applicationMessage");
    const skills = document.getElementById("applicantSkills").value.trim();
    const education = document.getElementById("applicantEducation").value.trim();
    const experience = document.getElementById("applicantExperience").value.trim();
    const location = document.getElementById("applicantLocation").value.trim();

    if (!name || !phone || !email) {
      result.textContent =
        "Please enter your name, phone number and email.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  result.textContent =
    "Please enter a valid email address.";
  return;
}
    const phoneDigits = phone.replace(/\D/g, "");

if (phoneDigits.length < 7 || phoneDigits.length > 15) {
  result.textContent =
    "Please enter a valid phone number with 7 to 15 digits.";
  return;
}

    if (!selectedJobForApplication) {
      result.textContent = "Please select a job first.";
      return;
    }

    if (
      selectedJobForApplication.source !== "supabase" ||
      !Number.isInteger(Number(selectedJobForApplication.id))
    ) {
      result.textContent =
        "Please select an online job loaded from Supabase.";
      return;
    }

    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      result.textContent =
        "Please login before applying for this online job.";
      return;
    }

    result.textContent = "Submitting your application...";

    const { error: applicationError } = await supabaseClient
      .from("applications")
      .insert({
        job_id: Number(selectedJobForApplication.id),
        applicant_id: user.id,
        applicant_name: name,
        applicant_phone: phone,
        applicant_email: email,
        applicant_skills: skills,
        applicant_education: education,
        applicant_experience: experience,
        applicant_location: location,
        message: message,
        cv_url: cv,
        status: "pending"
      });

    if (applicationError) {
      if (applicationError.code === "23505") {
        result.textContent =
          "You have already applied for this job.";
      } else {
        result.textContent =
          "Could not submit application: " +
          applicationError.message;
        console.error("Application submission error:", applicationError);
      }
      return;
    }

    addEmployerNotification(
      "New application received for " +
      selectedJobForApplication.title +
      " from " + name
    );

    result.textContent =
      "Your application has been submitted successfully. Current status: Pending.";

    document.getElementById("applicantName").value = "";
    document.getElementById("applicantPhone").value = "";
    document.getElementById("applicantEmail").value = "";
    document.getElementById("applicantCV").value = "";
    document.getElementById("applicantSkills").value = "";
    document.getElementById("applicantEducation").value = "";
    document.getElementById("applicantExperience").value = "";
    document.getElementById("applicantLocation").value = "";
    document.getElementById("applicantMessage").value = "";

  });
}
 
// 5A. DISPLAY MY FAVOURITE JOBS

async function displayMyFavoriteJobs() {

  const list = document.getElementById("myFavoriteJobsList");
  const message = document.getElementById("favoriteJobsMessage");

  if (!list) return;

  list.innerHTML = "";

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    message.textContent = "Please login to view your favourite jobs.";
    return;
  }

  message.textContent = "Loading your favourite jobs...";

  const { data: favorites, error } = await supabaseClient
    .from("user_favorite_jobs")
    .select("job_id")
    .eq("user_id", user.id);

  if (error) {
    message.textContent = "Could not load favourites: " + error.message;
    return;
  }

  if (!favorites || favorites.length === 0) {
    message.textContent = "You have not saved any favourite jobs yet.";
    return;
  }

  const favoriteIds = favorites.map(item => Number(item.job_id));

  const favoriteJobs = publicJobs.filter(job =>
    favoriteIds.includes(Number(job.id))
  );

  if (favoriteJobs.length === 0) {
    message.textContent = "Your saved jobs are currently unavailable.";
    return;
  }

  message.textContent = "Your saved jobs: " + favoriteJobs.length;

  showJobs(favoriteJobs, list, true);
}

// VIEW FAVOURITE JOBS BUTTON

const viewFavoriteJobsButton =
  document.getElementById("viewFavoriteJobs");

if (viewFavoriteJobsButton) {
  viewFavoriteJobsButton.addEventListener("click", function() {
    displayMyFavoriteJobs();
  });
}
  // 5B. DISPLAY RECENTLY VIEWED JOBS

function displayRecentlyViewedJobs() {

  const list = document.getElementById("recentlyViewedJobsList");
  const message = document.getElementById("recentlyViewedJobsMessage");

  if (!list || !message) return;

  list.innerHTML = "";

  const recentlyViewed = JSON.parse(
    localStorage.getItem("kaamkhoj_recently_viewed") || "[]"
  );

  if (recentlyViewed.length === 0) {
    message.textContent = "You have not viewed any online jobs yet.";
    return;
  }

  const viewedIds = recentlyViewed.map(
    item => Number(item.id)
  );

  const viewedJobs = viewedIds
    .map(id => publicJobs.find(
      job => Number(job.id) === id
    ))
    .filter(job =>
      job && job.source === "supabase"
    );

  if (viewedJobs.length === 0) {
    message.textContent = "Your recently viewed jobs are currently unavailable.";
    return;
  }

  message.textContent =
    "Recently viewed jobs: " + viewedJobs.length;

  showJobs(viewedJobs, list, true);
}

// VIEW RECENTLY VIEWED JOBS BUTTON

const viewRecentlyViewedJobsButton =
  document.getElementById("viewRecentlyViewedJobs");

if (viewRecentlyViewedJobsButton) {
  viewRecentlyViewedJobsButton.addEventListener("click", function() {
    displayRecentlyViewedJobs();
  });
}

  // 6. DISPLAY INITIAL LISTINGS

  const employerJobs = JSON.parse(
    localStorage.getItem("kaamkhoj_employer_jobs") || "[]"
  );

  const approvedEmployerJobs = employerJobs.filter(
    job => job.status === "Approved"
  );

  // Keep the existing sample jobs and approved employer jobs
  let publicJobs = [...jobs, ...approvedEmployerJobs];

  // Display existing jobs immediately
  showJobs(publicJobs, jobsList, true);
  
  publicJobs.map(job => job.title + " — " + job.company).join("\n")

  showJobs(projects, projectsList, false);

  
// LOAD APPROVED FREELANCE PROJECTS FROM SUPABASE

async function refreshFreelanceProjectsFromSupabase() {
const { data, error } = await supabaseClient
  .from("freelance_projects")
  .select("*")
  .eq("status", "approved")
  .order("created_at", { ascending: false })
  .limit(100);

  if (error) {
    console.error(
      "Freelance project loading error:",
      error.message
    );
    return;
  }
console.log("SUPABASE APPROVED PROJECT DATA:", data);
console.log("TOTAL APPROVED PROJECTS:", data ? data.length : 0);
  const approvedProjects = (data || []).map(function(project) {


    return {
      id: Number(project.id),
      source: "supabase",
      title: project.title,
        category: project.category || "Other",
      client: "Verified Project Listing",
      budget: project.budget,
      currency: project.currency || "NPR",
      description: project.description || "",
      skills: project.required_skills || "Not specified",
      deadline: project.deadline_days
        ? project.deadline_days + " days"
        : "Not specified"
    };

  });

  // DISPLAY REAL APPROVED PROJECTS

  projectsList.innerHTML = "";

  if (approvedProjects.length === 0) {
    projectsList.textContent =
      "No approved freelance projects available yet.";
    return;
  }

  showJobs(approvedProjects, projectsList, false);


  console.log(
    "Approved freelance projects loaded:",
    approvedProjects
  );
}

// START LOADING APPROVED FREELANCE PROJECTS


// FREELANCE PROJECT SEARCH AND CATEGORY FILTER

const freelanceSearchInput =
  document.getElementById("freelanceProjectSearch");

const freelanceCategory =
  document.getElementById("freelanceProjectCategory");

const clearFreelanceSearch =
  document.getElementById("clearFreelanceSearch");

function applyFreelanceFilters() {

  const searchText =
    freelanceSearchInput.value.toLowerCase().trim();

  const selectedCategory =
    freelanceCategory.value;

  const projectCards =
    document.getElementById("projectsList").children;

  let visibleProjects = 0;

  Array.from(projectCards).forEach(function(card) {

    const projectText =
      card.textContent.toLowerCase();

    const matchesSearch =
      projectText.includes(searchText);

    let matchesCategory = true;

if (selectedCategory !== "all") {

  const projectCategory =
    (card.querySelector(".project-category")?.textContent || "")
      .replace("Category:", "")
      .trim()
      .toLowerCase();

  matchesCategory =
    projectCategory === selectedCategory.toLowerCase();
}

    if (matchesSearch && matchesCategory) {
      card.style.display = "";
      visibleProjects++;
    } else {
      card.style.display = "none";
    }

  });

  const message =
    document.getElementById("freelanceSearchMessage");

  if (message) {
    message.textContent =
      visibleProjects + " matching project(s) found.";
  }
}

if (freelanceSearchInput) {
  freelanceSearchInput.addEventListener(
    "input",
    applyFreelanceFilters
  );
}

if (freelanceCategory) {
  freelanceCategory.addEventListener(
    "change",
    applyFreelanceFilters
  );
}

if (clearFreelanceSearch) {
  clearFreelanceSearch.addEventListener("click", function() {
    freelanceSearchInput.value = "";
    freelanceCategory.value = "all";
    applyFreelanceFilters();
  });
}

// END FREELANCE PROJECT SEARCH AND CATEGORY FILTER


// LOAD APPROVED JOBS FROM SUPABASE
  
async function refreshJobsFromSupabase() {

  const { data, error } = await supabaseClient
    .from("jobs")
    .select("*")
    .eq("status", "approved");

  if (error) {
    console.error("Supabase job loading error:", error.message);
    return;
  }

  // LOAD VERIFIED EMPLOYERS

  const { data: verifiedEmployers, error: employerError } =
    await supabaseClient
      .from("employer_profiles")
      .select("id, is_verified")
      .eq("is_verified", true);

  if (employerError) {
    console.error(
      "Employer verification loading error:",
      employerError.message
    );
  }

  const verifiedEmployerIds = new Set(
    (verifiedEmployers || []).map(
      employer => String(employer.id)
    )
  );

  // CONVERT SUPABASE JOBS

  const supabaseJobs = (data || []).map(function(job) {
    return {
      id: Number(job.id),
      source: "supabase",
      title: job.title,
      company: job.company || "Not specified",
      location: job.location || "Not specified",
      salary: job.salary || "Not specified",
      currency: job.currency || "NPR",
      salaryPeriod: job.salary_period || "Monthly",
      employerId: job.employer_id,
      isVerified: verifiedEmployerIds.has(
        String(job.employer_id)
      ),
      description: job.description || "",
      type: job.job_type || "Full-time",
      category: job.category || "Other",
      status: "Approved"
    };
  });

  // DISPLAY APPROVED JOBS

  publicJobs = [...supabaseJobs];

  showJobs(publicJobs, jobsList, true);

  console.log("KaamKhoj jobs loaded:", publicJobs);
}


// Start loading approved jobs
refreshJobsFromSupabase();


  
// ========================================
// 7. NAVIGATION
// ========================================

document.querySelectorAll(".tab").forEach(tab => {

  tab.addEventListener("click", async function () {

    // VERIFY ADMIN BEFORE OPENING ADMIN PAGE
    if (tab.dataset.page === "admin") {

      const isAdmin = await kaamKhojIsAdminUser();

      if (!isAdmin) {
        alert("Access denied. Administrator access required.");
        return;
      }
    }

    document.querySelectorAll(".tab").forEach(t => {
      t.classList.remove("active");
    });

    document.querySelectorAll(".page").forEach(page => {
      page.classList.add("hidden");
    });

    tab.classList.add("active");

    const pageName = tab.dataset.page + "Page";
    const selectedPage = document.getElementById(pageName);

    if (selectedPage) {

      selectedPage.classList.remove("hidden");

      // REFRESH APPROVED FREELANCE PROJECTS
      if (tab.dataset.page === "projects") {
        refreshFreelanceProjectsFromSupabase();
      }

      // LOAD ADMIN DASHBOARD
      if (tab.dataset.page === "admin") {

        displayAdminBackupHistory();
        displayAdminDashboardOverview();
        displayApplicationExportStatistics();
        displayAdminJobs();

      }

    } else {

      console.error("Page not found:", pageName);

    }

  });

});

  
  // 8. JOB SEARCH, CATEGORY AND TYPE FILTER

function filterJobs() {
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("jobCategoryFilter");
  const jobTypeFilter = document.getElementById("jobTypeFilter");

  if (!searchInput || !categoryFilter || !jobTypeFilter) {
    return;
  }

  const query = searchInput.value.toLowerCase().trim();
  const selectedCategory = categoryFilter.value;
  const selectedType = jobTypeFilter.value;

  const results = publicJobs.filter(job => {

    const searchableText = [
      job.title,
      job.company,
      job.location,
      job.description,
      job.category,
      job.type,
      job.skills
    ].join(" ").toLowerCase();

    const matchesSearch =
      query === "" || searchableText.includes(query);

    const jobCategory = job.category || "Other";

    const matchesCategory =
      selectedCategory === "All" ||
      jobCategory === selectedCategory;

    const matchesType =
      selectedType === "All" ||
      job.type === selectedType;

    return matchesSearch && matchesCategory && matchesType;
  });

  showJobs(results, jobsList, true);

  document.querySelectorAll(".page").forEach(page => {
    page.classList.add("hidden");
  });

  const jobsPage = document.getElementById("jobsPage");

  if (jobsPage) {
    jobsPage.classList.remove("hidden");
  }

  document.querySelectorAll(".tab").forEach(tab => {
    tab.classList.toggle(
      "active",
      tab.dataset.page === "jobs"
    );
  });
}
// CONNECT SEARCH BUTTON AND FILTERS

const searchButton = document.getElementById("searchButton");

if (searchButton) {
  searchButton.addEventListener("click", filterJobs);
}

const searchInput = document.getElementById("searchInput");

if (searchInput) {
  searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      filterJobs();
    }
  });
}

const categoryFilter = document.getElementById("jobCategoryFilter");

if (categoryFilter) {
  categoryFilter.addEventListener("change", filterJobs);
}

const jobTypeFilter = document.getElementById("jobTypeFilter");

if (jobTypeFilter) {
  jobTypeFilter.addEventListener("change", filterJobs);
}

  
// 9. EMPLOYER REGISTRATION

const registerButton = document.getElementById("registerButton");

if (registerButton) {
  registerButton.addEventListener("click", function () {
    const form = document.getElementById("employerForm");

    if (form) {
      form.classList.toggle("hidden");
    }
  });
}

const submitEmployer = document.getElementById("submitEmployer");

if (submitEmployer) {
  submitEmployer.addEventListener("click", async function () {

    const name = document.getElementById("companyName").value.trim();
    const contact = document.getElementById("contactName").value.trim();
    const phone = document.getElementById("employerPhone").value.trim();
    const country = document.getElementById("companyCountry").value.trim();

    const message = document.getElementById("employerMessage");

    if (!name || !contact || !country) {
      alert("Please complete all required fields.");
      return;
    }

    submitEmployer.disabled = true;

    if (message) {
      message.textContent = "Submitting your employer registration...";
    }

    try {
      const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

      if (userError || !user) {
        throw new Error("Please log in before registering your company.");
      }

      const { error } = await supabaseClient.rpc(
        "register_my_employer_profile",
        {
          p_company_name: name,
          p_contact_person: contact,
          p_phone: phone,
          p_country: country,
          p_website: null,
          p_description: null
        }
      );

      if (error) {
        throw error;
      }

      if (message) {
        message.textContent =
          "Registration submitted successfully! Your company is waiting for Admin verification.";
      }

      alert("Employer registration submitted successfully!");

    } catch (error) {
      console.error("Employer registration error:", error);

      if (message) {
        message.textContent =
          "Registration failed: " + error.message;
      }

    } finally {
      submitEmployer.disabled = false;
    }
  });
}

// LOAD COMPANY NAME INTO NEW JOB FORM

async function loadCompanyNameForJob() {

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    return;
  }

  const { data: profile, error } = await supabaseClient
    .from("employer_profiles")
    .select("company_name")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Company profile loading error:", error.message);
    return;
  }

  if (profile && profile.company_name) {
    document.getElementById("newJobCompany").value =
      profile.company_name;
  }
}
  

// 9B. POST A NEW JOB TO SUPABASE

loadCompanyNameForJob();

const postNewJob = document.getElementById("postNewJob");

if (postNewJob) {
  postNewJob.addEventListener("click", async function () {

    const title = document.getElementById("newJobTitle").value.trim();
    const company = document.getElementById("newJobCompany").value.trim();
    const location = document.getElementById("newJobLocation").value.trim();
    const salary = document.getElementById("newJobSalary").value.trim();
    const currency = document.getElementById("newJobCurrency").value;
    const salaryPeriod =
  document.getElementById("newJobSalaryPeriod").value;
    const description = document.getElementById("newJobDescription").value.trim();
    const type = document.getElementById("newJobType").value;
    const category = document.getElementById("newJobCategory").value;
    const message = document.getElementById("jobPostMessage");

    if (!title || !company || !location || !description) {
      message.textContent = "Please complete all required fields.";
      return;
    }

    if (!["NPR", "USD", "PI"].includes(currency)) {
      message.textContent = "Please select a valid salary currency.";
      return;
    }

    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      message.textContent = "Please login before posting a job.";
      return;
    }

    const { data, error } = await supabaseClient
      .from("jobs")
      .insert({
        employer_id: user.id,
        title: title,
        company: company,
        location: location,
        salary: salary,
        currency: currency,
        salary_period: salaryPeriod,
        description: description,
        job_type: type,
        category: category,
        status: "pending"
      })
      .select()
      .single();

    if (error) {
      console.error("Job posting error:", error.message);
      message.textContent = "Could not post job: " + error.message;
      return;
    }

    message.textContent =
      "Job submitted successfully! Waiting for admin approval.";

    document.getElementById("newJobTitle").value = "";
    document.getElementById("newJobCompany").value = "";
    document.getElementById("newJobLocation").value = "";
    document.getElementById("newJobSalary").value = "";
    document.getElementById("newJobDescription").value = "";
    document.getElementById("newJobCurrency").value = "NPR";
    document.getElementById("newJobSalaryPeriod").value = "Monthly";

    console.log("Job saved to Supabase:", data);
  });
}

 

// 9C. VIEW MY POSTED JOBS FROM SUPABASE

const viewPostedJobs = document.getElementById("viewPostedJobs");

async function displayPostedJobs() {
  const list = document.getElementById("postedJobsList");
  if (!list) return;

  list.textContent = "Loading your posted jobs...";

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    list.textContent = "Please login to view your posted jobs.";
    return;
  }

  const { data: jobs, error } = await supabaseClient
    .from("jobs")
    .select("*")
    .eq("employer_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Posted jobs error:", error.message);
    list.textContent = "Could not load jobs: " + error.message;
    return;
  }

  list.innerHTML = "";

  if (!jobs || jobs.length === 0) {
    list.textContent = "You have not posted any jobs yet.";
    return;
  }

  jobs.forEach(function(job) {
    const card = document.createElement("div");
    card.className = "job-card";

    function addDetail(label, value) {
      const paragraph = document.createElement("p");
      paragraph.textContent = label + ": " + (value || "Not specified");
      card.appendChild(paragraph);
    }

    const heading = document.createElement("h3");
    heading.textContent = job.title;
    card.appendChild(heading);

    addDetail("Company", job.company);
    addDetail("Location", job.location);

        // SALARY WITH CURRENCY
    let salaryAmount = job.salary || "Not specified";

    const currency = ["NPR", "USD", "PI"].includes(job.currency)
      ? job.currency
      : "NPR";

    if (salaryAmount !== "Not specified") {
      salaryAmount = String(salaryAmount).replace(
        /^(NPR|USD|PI)\s*/i,
        ""
      );
    }

    const salaryPeriod = job.salary_period || "Monthly";

addDetail(
  "Salary",
  currency + " " + salaryAmount + " / " + salaryPeriod
);

    // EDIT JOB BUTTON
    const editButton = document.createElement("button");
    editButton.textContent = "Edit Job";

    editButton.addEventListener("click", function() {
      editMyPostedJob(job.id);
    });

    card.appendChild(editButton);

    list.appendChild(card);
  });
}

if (viewPostedJobs) {
  viewPostedJobs.addEventListener("click", displayPostedJobs);
}

 
// EMPLOYER DASHBOARD - LOAD REAL SUPABASE DATA

async function displayEmployerDashboard() {

  const totalJobsElement =
    document.getElementById("employerTotalJobs");

  const approvedJobsElement =
    document.getElementById("employerApprovedJobs");

  const pendingJobsElement =
    document.getElementById("employerPendingJobs");

  const totalApplicationsElement =
    document.getElementById("employerTotalApplications");

  const underReviewElement =
    document.getElementById("employerUnderReview");

  const acceptedElement =
    document.getElementById("employerAcceptedApplications");

  if (
    !totalJobsElement ||
    !approvedJobsElement ||
    !pendingJobsElement ||
    !totalApplicationsElement ||
    !underReviewElement ||
    !acceptedElement
  ) return;

  // GET LOGGED-IN EMPLOYER

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    [
      totalJobsElement,
      approvedJobsElement,
      pendingJobsElement,
      totalApplicationsElement,
      underReviewElement,
      acceptedElement
    ].forEach(element => element.textContent = "0");

    return;
  }

  // LOAD EMPLOYER'S JOBS

  const { data: jobs, error: jobsError } =
    await supabaseClient
      .from("jobs")
      .select("id, status")
      .eq("employer_id", user.id);

  if (jobsError) {
    console.error("Employer dashboard jobs error:", jobsError.message);
    return;
  }

  const jobList = jobs || [];

  const approvedJobs =
    jobList.filter(job => job.status === "approved").length;

  const pendingJobs =
    jobList.filter(job => job.status === "pending").length;

  const rejectedJobs =
    jobList.filter(job => job.status === "rejected").length;

  // UPDATE JOB STATISTICS

  totalJobsElement.textContent = jobList.length;
  approvedJobsElement.textContent = approvedJobs;
  pendingJobsElement.textContent = pendingJobs;

  // LOAD APPLICATIONS FOR EMPLOYER'S JOBS

  let applicationList = [];

  if (jobList.length > 0) {

    const jobIds = jobList.map(job => job.id);

    const { data: applications, error: applicationsError } =
      await supabaseClient
        .from("applications")
        .select("status")
        .in("job_id", jobIds);

    if (applicationsError) {
      console.error(
        "Employer dashboard applications error:",
        applicationsError.message
      );
      return;
    }

    applicationList = applications || [];
  }

  const pendingApplications =
    applicationList.filter(app => app.status === "pending").length;

  const underReviewApplications =
    applicationList.filter(app => app.status === "under_review").length;

  const acceptedApplications =
    applicationList.filter(app => app.status === "accepted").length;

  const rejectedApplications =
    applicationList.filter(app => app.status === "rejected").length;

  // UPDATE APPLICATION STATISTICS

  totalApplicationsElement.textContent = applicationList.length;
  underReviewElement.textContent = underReviewApplications;
  acceptedElement.textContent = acceptedApplications;

  // EMPLOYER JOB BAR CHART

  const jobBarChart =
    document.getElementById("employerJobBarChart");

  if (jobBarChart) {

    const jobChartData = [
      { name: "Approved", value: approvedJobs, color: "#20a464" },
      { name: "Pending", value: pendingJobs, color: "#f0a52b" },
      { name: "Rejected", value: rejectedJobs, color: "#e05252" }
    ];

    const maximumJobCount = Math.max(
      ...jobChartData.map(item => item.value),
      1
    );

    jobBarChart.innerHTML = "";

    jobChartData.forEach(item => {

      const barHeight =
        (item.value / maximumJobCount) * 170;

      const barItem = document.createElement("div");
      barItem.className = "dashboard-bar-item";

      const value = document.createElement("div");
      value.className = "dashboard-bar-value";
      value.textContent = item.value;

      const track = document.createElement("div");
      track.className = "dashboard-bar-track";

      const fill = document.createElement("div");
      fill.className = "dashboard-bar-fill";
      fill.style.height = barHeight + "px";
      fill.style.backgroundColor = item.color;

      track.appendChild(fill);

      const label = document.createElement("p");
      label.textContent = item.name;

      barItem.appendChild(value);
      barItem.appendChild(track);
      barItem.appendChild(label);

      jobBarChart.appendChild(barItem);

    });
  }

  // EMPLOYER APPLICATION PIE CHART

  const applicationPieChart =
    document.getElementById("employerApplicationPieChart");

  const applicationPieLegend =
    document.getElementById("employerApplicationPieLegend");

  if (applicationPieChart && applicationPieLegend) {

    const applicationChartData = [
      { name: "Pending", value: pendingApplications, color: "#f0a52b" },
      { name: "Under Review", value: underReviewApplications, color: "#3985db" },
      { name: "Accepted", value: acceptedApplications, color: "#20a464" },
      { name: "Rejected", value: rejectedApplications, color: "#e05252" }
    ];

    let currentPercentage = 0;
    const pieSections = [];

    applicationChartData.forEach(item => {

      const percentage = applicationList.length > 0
        ? (item.value / applicationList.length) * 100
        : 0;

      const nextPercentage =
        currentPercentage + percentage;

      if (percentage > 0) {
        pieSections.push(
          item.color + " " +
          currentPercentage + "% " +
          nextPercentage + "%"
        );
      }

      currentPercentage = nextPercentage;

    });

    applicationPieChart.style.background =
      applicationList.length > 0
        ? "conic-gradient(" + pieSections.join(", ") + ")"
        : "#e5eaf2";

    applicationPieLegend.innerHTML = "";

    applicationChartData.forEach(item => {

      const percentage = applicationList.length > 0
        ? ((item.value / applicationList.length) * 100).toFixed(1)
        : "0.0";

      const legendItem = document.createElement("div");
      legendItem.className = "dashboard-legend-item";

      const colorBox = document.createElement("span");
      colorBox.className = "dashboard-legend-color";
      colorBox.style.backgroundColor = item.color;

      const label = document.createElement("span");
      label.textContent =
        item.name + ": " + item.value +
        " (" + percentage + "%)";

      legendItem.appendChild(colorBox);
      legendItem.appendChild(label);

      applicationPieLegend.appendChild(legendItem);

    });
  }

}

// REFRESH EMPLOYER DASHBOARD WHEN HIRE TAB IS CLICKED

const employerDashboardTab =
  document.querySelector('[data-page="hire"]');

if (employerDashboardTab) {
  employerDashboardTab.addEventListener("click", function() {
    displayEmployerDashboard();
  });
}


// 9E. EDIT MY POSTED JOBS

async function editMyPostedJob(jobId) {

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    alert("Please login first.");
    return;
  }

  const { data: job, error } = await supabaseClient
    .from("jobs")
    .select("*")
    .eq("id", jobId)
    .eq("employer_id", user.id)
    .single();

  if (error || !job) {
    alert("Could not find your job: " +
      (error ? error.message : ""));
    return;
  }

  const list = document.getElementById("postedJobsList");
  if (!list) return;

  list.innerHTML = "";

  const heading = document.createElement("h3");
  heading.textContent = "Edit Your Job";
  list.appendChild(heading);

  function addInput(labelText, value, multiline = false) {

    const label = document.createElement("label");
    label.textContent = labelText;

    const field = multiline
      ? document.createElement("textarea")
      : document.createElement("input");

    field.value = value || "";
    field.style.width = "100%";
    field.style.marginBottom = "12px";

    list.appendChild(label);
    list.appendChild(field);

    return field;
  }

  const titleInput = addInput("Job Title", job.title);
  const companyInput = addInput("Company", job.company);
  const locationInput = addInput("Location", job.location);

  let existingSalary = job.salary || "";
  existingSalary = String(existingSalary).replace(
    /^(NPR|USD|PI)\s*/i,
    ""
  );

  const salaryInput = addInput("Salary Amount", existingSalary);

  // SALARY CURRENCY SELECT

  const currencyLabel = document.createElement("label");
  currencyLabel.textContent = "Salary Currency";
  list.appendChild(currencyLabel);

  const currencyInput = document.createElement("select");
  currencyInput.style.width = "100%";
  currencyInput.style.marginBottom = "12px";

  const currencyOptions = [
    { value: "NPR", text: "NPR - Nepalese Rupee" },
    { value: "USD", text: "USD - US Dollar" },
    { value: "PI", text: "PI - Pi Network" }
  ];

  currencyOptions.forEach(function(option) {
    const currencyOption = document.createElement("option");
    currencyOption.value = option.value;
    currencyOption.textContent = option.text;
    currencyInput.appendChild(currencyOption);
  });

  currencyInput.value = ["NPR", "USD", "PI"].includes(job.currency)
    ? job.currency
    : "NPR";

  list.appendChild(currencyInput);

  // SALARY PERIOD SELECT

  const periodLabel = document.createElement("label");
  periodLabel.textContent = "Salary Period";
  list.appendChild(periodLabel);

  const periodInput = document.createElement("select");
  periodInput.style.width = "100%";
  periodInput.style.marginBottom = "12px";

  
const periodOptions = [
  { value: "Hourly", text: "Per Hour" },
  { value: "Daily", text: "Per Day" },
  { value: "Weekly", text: "Per Week" },
  { value: "Monthly", text: "Per Month" },
  { value: "Yearly", text: "Per Year" },
  { value: "Fixed", text: "Fixed Project Price" }
];

periodOptions.forEach(function(period) {
  const option = document.createElement("option");
  option.value = period.value;
  option.textContent = period.text;
  periodInput.appendChild(option);
});

periodInput.value = periodOptions.some(
  period => period.value === job.salary_period
)
  ? job.salary_period
  : "Monthly";


  list.appendChild(periodInput);

  const descriptionInput = addInput(
    "Description",
    job.description,
    true
  );

  const saveButton = document.createElement("button");
  saveButton.textContent = "Save Changes";

  const cancelButton = document.createElement("button");
  cancelButton.textContent = "Cancel";

  list.appendChild(saveButton);
  list.appendChild(cancelButton);

  cancelButton.addEventListener("click", function() {
    displayPostedJobs();
  });

  saveButton.addEventListener("click", async function() {

    const newTitle = titleInput.value.trim();
    const newCompany = companyInput.value.trim();
    const newLocation = locationInput.value.trim();
    const newSalary = salaryInput.value.trim();
    const newCurrency = currencyInput.value;
    const newSalaryPeriod = periodInput.value;
    const newDescription = descriptionInput.value.trim();

    if (!newTitle || !newCompany ||
        !newLocation || !newDescription) {
      alert("Please complete all required fields.");
      return;
    }

    if (!["NPR", "USD", "PI"].includes(newCurrency)) {
      alert("Please select a valid salary currency.");
      return;
    }

    if (!periodOptions.some(
  period => period.value === newSalaryPeriod
)) {
  alert("Please select a valid salary period.");
  return;
}

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    const { data: updatedJob, error: updateError } =
      await supabaseClient
        .from("jobs")
        .update({
          title: newTitle,
          company: newCompany,
          location: newLocation,
          salary: newSalary,
          currency: newCurrency,
          salary_period: newSalaryPeriod,
          description: newDescription,
          status: "pending"
        })
        .eq("id", jobId)
        .eq("employer_id", user.id)
        .select()
        .single();

    if (updateError || !updatedJob) {

      alert(
        "Supabase update not confirmed: " +
        (updateError
          ? updateError.message
          : "No job row was updated.")
      );

      saveButton.disabled = false;
      saveButton.textContent = "Save Changes";
      return;
    }

    alert(
      "Job updated successfully in Supabase! " +
      "Waiting for admin approval."
    );

    displayPostedJobs();
  });
}

 
// DELETE JOB FROM SUPABASE (ADMIN)

async function deleteJob(jobId) {

  const overlay = document.createElement("div");

  overlay.style.position = "fixed";
  overlay.style.top = "0";
  overlay.style.left = "0";
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.background = "rgba(0,0,0,0.7)";
  overlay.style.display = "flex";
  overlay.style.alignItems = "center";
  overlay.style.justifyContent = "center";
  overlay.style.zIndex = "99999";
  overlay.style.padding = "20px";
  overlay.style.boxSizing = "border-box";

  const box = document.createElement("div");

  box.style.background = "white";
  box.style.color = "black";
  box.style.padding = "24px";
  box.style.borderRadius = "12px";
  box.style.width = "100%";
  box.style.maxWidth = "350px";
  box.style.textAlign = "center";

  const message = document.createElement("p");
  message.textContent =
    "Are you sure you want to permanently delete this job?";

  const cancelButton = document.createElement("button");
  cancelButton.textContent = "Cancel";

  const confirmButton = document.createElement("button");
  confirmButton.textContent = "Yes, Delete";

  box.appendChild(message);
  box.appendChild(cancelButton);
  box.appendChild(confirmButton);
  overlay.appendChild(box);
  document.body.appendChild(overlay);

  cancelButton.addEventListener("click", function() {
    overlay.remove();
  });

  confirmButton.addEventListener("click", async function() {

    confirmButton.disabled = true;
    confirmButton.textContent = "Deleting...";

    const { data: deletedJob, error } = await supabaseClient
      .from("jobs")
      .delete()
      .eq("id", jobId)
      .select()
      .single();

    if (error || !deletedJob) {

      message.textContent =
        "Could not delete job: " +
        (error ? error.message : "Job not found.");

      confirmButton.disabled = false;
      confirmButton.textContent = "Try Again";
      return;
    }

    message.textContent = "Job deleted successfully!";
    
    // SAVE JOB DELETION IN ADMIN ACTIVITY LOG

await logAdminActivity(
  "Job Deleted",
  "Job: " + deletedJob.title + " at " + deletedJob.company
);

confirmButton.style.display = "none";
cancelButton.style.display = "none";

setTimeout(function() {
  overlay.remove();
  displayAdminJobs();
}, 300);

});
}


 // 9D. ADMIN JOB APPROVAL FROM SUPABASE

async function displayAdminJobs() {
  const list = document.getElementById("adminJobsList");

  if (!list) return;

  list.textContent = "Checking administrator access...";

  // CHECK ADMIN LOGIN
  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    list.textContent = "Please login with the administrator account.";
    return;
  }

  // VERIFY ADMIN ROLE
  const { data: profile, error: profileError } =
    await supabaseClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || !profile || profile.role !== "admin") {
    list.textContent = "Access denied. Administrator account required.";
    return;
  }

  // CREATE ADMIN FILTER DROPDOWN
  let filterSelect = document.getElementById("adminJobFilter");

  if (!filterSelect) {
    filterSelect = document.createElement("select");
    filterSelect.id = "adminJobFilter";

    filterSelect.innerHTML = `
      <option value="all">All Jobs</option>
      <option value="pending">Pending Jobs</option>
      <option value="approved">Approved Jobs</option>
      <option value="rejected">Rejected Jobs</option>
    `;

    list.parentNode.insertBefore(filterSelect, list);
  }

  filterSelect.onchange = function() {
    displayAdminJobs();
  };

  // LOAD JOBS FROM SUPABASE
  const { data: jobs, error } = await supabaseClient
    .from("jobs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent = "Could not load jobs: " + error.message;
    console.error("Admin jobs error:", error);
    return;
  }

  list.innerHTML = "";

  if (!jobs || jobs.length === 0) {
    list.textContent = "No jobs submitted yet.";
    return;
  }
// UPDATE ADMIN DASHBOARD STATISTICS

const totalJobsElement =
  document.getElementById("totalJobs");

if (totalJobsElement) {
  totalJobsElement.textContent = jobs.length;
}

const overviewJobs =
  document.getElementById("overviewJobs");

if (overviewJobs) {
  overviewJobs.textContent = jobs.length;
}
// REFRESH ADMIN PLATFORM CHART
displayAdminPlatformChart();
const pendingJobsElement =
  document.getElementById("pendingJobs");

if (pendingJobsElement) {
  pendingJobsElement.textContent =
    jobs.filter(job => job.status === "pending").length;
}

const approvedJobsElement =
  document.getElementById("approvedJobs");

if (approvedJobsElement) {
  approvedJobsElement.textContent =
    jobs.filter(job => job.status === "approved").length;
}

const rejectedJobsElement =
  document.getElementById("rejectedJobs");

if (rejectedJobsElement) {
  rejectedJobsElement.textContent =
    jobs.filter(job => job.status === "rejected").length;
}

// UPDATE ADMIN APPLICATION STATISTICS

const { data: allApplications, error: appStatsError } =
  await supabaseClient
    .from("applications")
    .select("status");

if (appStatsError) {
  console.error(
    "Application statistics error:",
    appStatsError.message
  );
} else {
  const applicationData = allApplications || [];

  const totalApplicationsElement =
    document.getElementById("totalApplications");

  if (totalApplicationsElement) {
    totalApplicationsElement.textContent =
      applicationData.length;
  }

  const overviewApplications =
    document.getElementById("overviewApplications");

  if (overviewApplications) {
    overviewApplications.textContent =
      applicationData.length;
  }

  const pendingApplicationsElement =
    document.getElementById("pendingApplications");

  if (pendingApplicationsElement) {
    pendingApplicationsElement.textContent =
      applicationData.filter(
        app => app.status === "pending"
      ).length;
  }

  const underReviewApplicationsElement =
    document.getElementById("underReviewApplications");

  if (underReviewApplicationsElement) {
    underReviewApplicationsElement.textContent =
      applicationData.filter(
        app => app.status === "under_review"
      ).length;
  }

  const acceptedApplicationsElement =
    document.getElementById("acceptedApplications");

  if (acceptedApplicationsElement) {
    acceptedApplicationsElement.textContent =
      applicationData.filter(
        app => app.status === "accepted"
      ).length;
  }

  const rejectedApplicationsElement =
    document.getElementById("rejectedApplications");

  if (rejectedApplicationsElement) {
    rejectedApplicationsElement.textContent =
      applicationData.filter(
        app => app.status === "rejected"
      ).length;
  }
}

  // FILTER JOBS
  const selectedStatus = filterSelect.value;

  const filteredJobs = selectedStatus === "all"
    ? jobs
    : jobs.filter(function(job) {
        return job.status === selectedStatus;
      });

  if (filteredJobs.length === 0) {
    list.textContent = "No jobs found in this category.";
    return;
  }

  // DISPLAY FILTERED JOBS
  filteredJobs.forEach(function(job) {
    const card = document.createElement("div");
    card.className = "job-card";

    const heading = document.createElement("h3");
    heading.textContent = job.title;

    const company = document.createElement("p");
    company.textContent =
      "Company: " + (job.company || "Not specified");

    
const location = document.createElement("p");
location.textContent =
  "Location: " + (job.location || "Not specified");

    // SALARY WITH CURRENCY
    let salaryAmount = job.salary || "Not specified";

    const currency = ["NPR", "USD", "PI"].includes(job.currency)
      ? job.currency
      : "NPR";

    if (salaryAmount !== "Not specified") {
      salaryAmount = String(salaryAmount).replace(
        /^(NPR|USD|PI)\s*/i,
        ""
      );
    }

   const salaryPeriod = job.salary_period || "Monthly";

const salary = document.createElement("p");
salary.textContent =
  "Salary: " + currency + " " + salaryAmount +
  " / " + salaryPeriod; 
const description = document.createElement("p");

    description.textContent =
      "Description: " + (job.description || "");

    const status = document.createElement("p");
    status.textContent = "Status: " + job.status;

    card.append(heading, company, location, salary, description, status);

    // UPDATE JOB STATUS

async function updateJobStatus(newStatus) {

const { error } = await supabaseClient.rpc(
  "admin_update_job_status",
  {
    p_job_id: job.id,
    p_new_status: newStatus
  }
);

  if (error) {
  alert(
    "Could not update job status: " +
    error.message
  );
  return;
}

  alert("Job status updated to " + newStatus + "!");

  // SAVE ADMIN ACTIVITY

  const action = newStatus === "approved"
    ? "Job Approved"
    : "Job Rejected";

  await logAdminActivity(
    action,
    "Job: " + job.title + " at " + job.company
  );

  // REFRESH ADMIN JOB LIST

  displayAdminJobs();

  // REFRESH PUBLIC APPROVED JOB LIST

  await refreshJobsFromSupabase();
}
    // APPROVE AND REJECT BUTTONS
    if (job.status === "pending") {
      const approveButton = document.createElement("button");
      approveButton.textContent = "Approve";
      approveButton.addEventListener("click", function() {
        updateJobStatus("approved");
      });

      const rejectButton = document.createElement("button");
      rejectButton.textContent = "Reject";

      rejectButton.addEventListener("click", function() {
        updateJobStatus("rejected");
      });

      card.append(approveButton, rejectButton);
    }

    // DELETE JOB BUTTON
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete Job";

    deleteButton.addEventListener("click", function() {
      deleteJob(job.id);
    });

    card.appendChild(deleteButton);

    list.appendChild(card);
  });
  // ADMIN EMPLOYER SEARCH EVENT

const adminEmployerSearch =
  document.getElementById("adminEmployerSearch");

if (adminEmployerSearch) {
  adminEmployerSearch.oninput = function() {
    displayAdminEmployers();
  };
}
}
  
// ADMIN APPLICATION MANAGEMENT

async function displayAdminApplications() {

  const list = document.getElementById("adminApplicationsList");

  if (!list) return;

  list.textContent = "Loading all applications...";

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    list.textContent = "Please login as Admin.";
    return;
  }

  const { data: profile, error: profileError } =
    await supabaseClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || !profile || profile.role !== "admin") {
    list.textContent = "Admin access required.";
    return;
  }

  const { data: applications, error } =
    await supabaseClient
      .from("applications")
      .select(`
  id,
  applicant_id,
  applicant_name,
  applicant_email,
  applicant_phone,
  applicant_skills,
  applicant_education,
  applicant_experience,
  applicant_location,
  message,
  cv_url,
  status,
  created_at,
  jobs (
    title,
    company
  )
`)
      .order("created_at", { ascending: false });

  if (error) {
    list.textContent =
      "Could not load applications: " + error.message;
    return;
  }
    // LOAD APPLICANT PROFILE PHOTOS

  const applicantIds = [
    ...new Set(
      (applications || [])
        .map(app => app.applicant_id)
        .filter(Boolean)
    )
  ];

  let applicantProfiles = [];

  if (applicantIds.length > 0) {
    const { data: photoProfiles, error: photoProfilesError } =
      await supabaseClient
        .from("profiles")
        .select("id, avatar_url")
        .in("id", applicantIds);

    if (photoProfilesError) {
      console.error(
        "Could not load applicant photos:",
        photoProfilesError
      );
    } else {
      applicantProfiles = photoProfiles || [];
    }
  }

  const applicantPhotoById = {};

  applicantProfiles.forEach(function(profile) {
    applicantPhotoById[profile.id] = profile.avatar_url;
  });

  const filter = document.getElementById("adminApplicationFilter");

  const selectedStatus = filter ? filter.value : "all";
  // ADMIN APPLICATION SEARCH

const searchInput = document.getElementById("adminApplicationSearch");

const searchText = searchInput
  ? searchInput.value.toLowerCase().trim()
  : "";

  
const filteredApplications = (applications || []).filter(app => {

  const matchesStatus =
    selectedStatus === "all" ||
    app.status === selectedStatus;

  const matchesSearch = [
    app.applicant_name,
    app.applicant_email,
    app.applicant_phone,
    app.jobs?.title,
    app.jobs?.company
  ].some(value =>
    String(value || "").toLowerCase().includes(searchText)
  );

  return matchesStatus && matchesSearch;
});


  list.innerHTML = "";

  if (filteredApplications.length === 0) {
    list.textContent = "No applications found.";
    return;
  }

  filteredApplications.forEach(function(app) {

    const card = document.createElement("div");
    card.className = "job-card";
// DISPLAY APPLICANT PROFILE PHOTO

const photoUrl = applicantPhotoById[app.applicant_id];

if (photoUrl) {
  const applicantPhoto = document.createElement("img");

  applicantPhoto.src = photoUrl;
  applicantPhoto.alt = "Applicant Profile Photo";

  applicantPhoto.style.width = "90px";
  applicantPhoto.style.height = "90px";
  applicantPhoto.style.borderRadius = "50%";
  applicantPhoto.style.objectFit = "cover";
  applicantPhoto.style.display = "block";
  applicantPhoto.style.marginBottom = "12px";

  card.appendChild(applicantPhoto);
}
    const heading = document.createElement("h3");
    heading.textContent = app.applicant_name || "Applicant";

    const job = document.createElement("p");
    job.textContent =
      "Job: " + (app.jobs?.title || "Not available");

    const company = document.createElement("p");
    company.textContent =
      "Company: " + (app.jobs?.company || "Not available");

    const email = document.createElement("p");
    email.textContent =
      "Email: " + (app.applicant_email || "Not provided");

    const phone = document.createElement("p");
    phone.textContent =
      "Phone: " + (app.applicant_phone || "Not provided");

    const status = document.createElement("p");
    status.textContent = "Status: " + app.status;

    card.append(heading, job, company, email, phone, status);
    
    
    // VIEW FULL APPLICATION DETAILS BUTTON

    const detailsButton = document.createElement("button");
    detailsButton.textContent = "View Details";

    const detailsPanel = document.createElement("div");
    detailsPanel.className = "job-card";
    detailsPanel.style.display = "none";

    function addDetail(label, value) {
      const paragraph = document.createElement("p");
      paragraph.textContent =
        label + ": " + (value || "Not provided");
      detailsPanel.appendChild(paragraph);
    }

    addDetail("Applicant Name", app.applicant_name);
    addDetail("Email", app.applicant_email);
    addDetail("Phone", app.applicant_phone);
    addDetail("Skills", app.applicant_skills);
    addDetail("Education", app.applicant_education);
    addDetail("Experience", app.applicant_experience);
    addDetail("Location", app.applicant_location);
    addDetail("Message", app.message);
    addDetail("Application Status", app.status);

    const cvParagraph = document.createElement("p");
    const cvURL = app.cv_url || "";

    if (
      cvURL.startsWith("https://") ||
      cvURL.startsWith("http://")
    ) {
      const cvLink = document.createElement("a");
      cvLink.href = cvURL;
      cvLink.textContent = "Open CV / Portfolio";
      cvLink.target = "_blank";
      cvLink.rel = "noopener noreferrer";
      cvParagraph.appendChild(cvLink);
    } else {
      cvParagraph.textContent = "CV / Portfolio: Not provided";
    }

    detailsPanel.appendChild(cvParagraph);

    detailsButton.addEventListener("click", function() {
      if (detailsPanel.style.display === "none") {
        detailsPanel.style.display = "block";
        detailsButton.textContent = "Hide Details";
      } else {
        detailsPanel.style.display = "none";
        detailsButton.textContent = "View Details";
      }
    });

    card.appendChild(detailsButton);
    card.appendChild(detailsPanel);

   
// ADMIN ACCEPT APPLICATION

const acceptButton = document.createElement("button");
acceptButton.textContent = "Accept Application";

acceptButton.addEventListener("click", async function() {

  const { error } = await supabaseClient
    .from("applications")
    .update({ status: "accepted" })
    .eq("id", app.id);

  if (error) {
    alert("Could not accept application: " + error.message);
    return;
  }
alert("Application accepted successfully!");

await logAdminActivity(
  "Application Accepted",
  "Applicant: " + app.applicant_name +
  " | Job: " + (app.jobs?.title || "Unknown")
);

displayAdminApplications();
  });

if (
  app.status === "pending" ||
  app.status === "under_review"
) {
  card.appendChild(acceptButton);
}
    
// ADMIN MARK APPLICATION UNDER REVIEW

const reviewButton = document.createElement("button");
reviewButton.textContent = "Mark Under Review";

reviewButton.addEventListener("click", async function() {

  const { error } = await supabaseClient
    .from("applications")
    .update({ status: "under_review" })
    .eq("id", app.id);

  if (error) {
    alert("Could not update status: " + error.message);
    return;
  }

  alert("Application marked Under Review!");

  await logAdminActivity(
    "Application Under Review",
    "Applicant: " + app.applicant_name +
    " | Job: " + (app.jobs?.title || "Unknown")
  );

  displayAdminApplications();
});

if (
  String(app.status || "").toLowerCase().trim() === "pending"
) {
  card.appendChild(reviewButton);
}
    
  
// ADMIN REJECT APPLICATION

const rejectButton = document.createElement("button");
rejectButton.textContent = "Reject Application";

rejectButton.addEventListener("click", function() {

  // CREATE CONFIRMATION POPUP
  const overlay = document.createElement("div");

  overlay.style.position = "fixed";
  overlay.style.top = "0";
  overlay.style.left = "0";
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.background = "rgba(0,0,0,0.6)";
  overlay.style.display = "flex";
  overlay.style.justifyContent = "center";
  overlay.style.alignItems = "center";
  overlay.style.zIndex = "99999";
  overlay.style.padding = "20px";
  overlay.style.boxSizing = "border-box";

  const popup = document.createElement("div");

  popup.style.background = "white";
  popup.style.padding = "25px";
  popup.style.borderRadius = "12px";
  popup.style.width = "100%";
  popup.style.maxWidth = "350px";
  popup.style.textAlign = "center";

  const message = document.createElement("p");
  message.textContent =
    "Are you sure you want to reject this application?";

  const yesButton = document.createElement("button");
  yesButton.textContent = "Yes, Reject";

  const cancelButton = document.createElement("button");
  cancelButton.textContent = "Cancel";

  cancelButton.style.marginLeft = "10px";

  // CANCEL BUTTON
  cancelButton.addEventListener("click", function() {
    overlay.remove();
  });

  // YES, REJECT BUTTON
  yesButton.addEventListener("click", async function() {

    yesButton.disabled = true;
    cancelButton.disabled = true;

    yesButton.textContent = "Rejecting...";

    const { error } = await supabaseClient
      .from("applications")
      .update({ status: "rejected" })
      .eq("id", app.id);

    if (error) {
      overlay.remove();
      alert("Could not reject application: " + error.message);
      return;
    }

    overlay.remove();

    await logAdminActivity(
      "Application Rejected",
      "Applicant: " + app.applicant_name +
      " | Job: " + (app.jobs?.title || "Unknown")
    );

    alert("Application rejected successfully!");

    displayAdminApplications();

  });

  popup.appendChild(message);
  popup.appendChild(yesButton);
  popup.appendChild(cancelButton);

  overlay.appendChild(popup);
  document.body.appendChild(overlay);

});

if (
  app.status === "pending" ||
  app.status === "under_review"
) {
  card.appendChild(rejectButton);
}

    list.appendChild(card);
  });
}

// ADMIN APPLICATION FILTER EVENT

const adminApplicationFilter =
  document.getElementById("adminApplicationFilter");

if (adminApplicationFilter) {
  adminApplicationFilter.onchange = function() {
    displayAdminApplications();
  };
}


// ADMIN LOAD REGISTERED USERS


async function displayAdminUsers() {

  const list = document.getElementById("adminUsersList");

  if (!list) return;

  list.textContent = "Loading registered users...";

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    list.textContent = "Please login as Admin.";
    return;
  }

  const { data: profile, error: profileError } =
    await supabaseClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || !profile || profile.role !== "admin") {
    list.textContent = "Admin access required.";
    return;
  }

  const { data: users, error } =
    await supabaseClient
      .from("profiles")
      .select("id, email, role, created_at")
      .order("created_at", { ascending: false });

  if (error) {
    list.textContent = "Could not load users: " + error.message;
    return;
  }

  const userData = users || [];
  // ADMIN USER SEARCH

const searchInput =
  document.getElementById("adminUserSearch");

const searchText = searchInput
  ? searchInput.value.toLowerCase().trim()
  : "";

  const totalUsersElement =
  document.getElementById("totalUsers");

if (totalUsersElement) {
  totalUsersElement.textContent = userData.length;
}
  const overviewUsers =
  document.getElementById("overviewUsers");

if (overviewUsers) {
  overviewUsers.textContent = userData.length;
}

  list.innerHTML = "";

  if (userData.length === 0) {
    list.textContent = "No registered users found.";
    return;
  }

  const filteredUsers = userData.filter(item => {

  const matchesSearch = [
    item.email,
    item.role
  ].some(value =>
    String(value || "").toLowerCase().includes(searchText)
  );

  return matchesSearch;
});

if (filteredUsers.length === 0) {
  list.textContent = "No matching users found.";
  return;
}

filteredUsers.forEach(function(item) {

    const card = document.createElement("div");
    card.className = "job-card";

    const heading = document.createElement("h3");
    heading.textContent = item.email || "Email not available";

    const role = document.createElement("p");
    role.textContent = "Role: " + (item.role || "user");

    const date = document.createElement("p");
    date.textContent = "Registered: " +
      (item.created_at
        ? new Date(item.created_at).toLocaleDateString()
        : "Not available");

    card.append(heading, role, date);
    list.appendChild(card);
  });
}

// CUSTOM EMPLOYER VERIFICATION CONFIRMATION

function showEmployerVerificationConfirm(message) {

  return new Promise(function(resolve) {

    const overlay = document.createElement("div");

    overlay.style.position = "fixed";
    overlay.style.inset = "0";
    overlay.style.background = "rgba(0,0,0,0.6)";
    overlay.style.display = "flex";
    overlay.style.alignItems = "center";
    overlay.style.justifyContent = "center";
    overlay.style.zIndex = "99999";
    overlay.style.padding = "20px";

    const box = document.createElement("div");

    box.style.background = "white";
    box.style.padding = "25px";
    box.style.borderRadius = "12px";
    box.style.width = "100%";
    box.style.maxWidth = "350px";

    const text = document.createElement("p");
    text.textContent = message;
    text.style.fontSize = "18px";

    const yesButton = document.createElement("button");
    yesButton.textContent = "Yes, Remove";

    const cancelButton = document.createElement("button");
    cancelButton.textContent = "Cancel";

    function closeBox(result) {
      overlay.remove();
      resolve(result);
    }

    yesButton.addEventListener("click", function() {
      closeBox(true);
    });

    cancelButton.addEventListener("click", function() {
      closeBox(false);
    });

    box.append(text, yesButton, cancelButton);
    overlay.appendChild(box);
    document.body.appendChild(overlay);

  });
}


// ========================================
// ADMIN LOAD EMPLOYER COMPANIES
// ========================================

async function displayAdminEmployers() {

  const list = document.getElementById("adminEmployersList");

  if (!list) return;

  list.textContent = "Loading employer companies...";

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    list.textContent = "Please login as Admin.";
    return;
  }

  const { data: profile, error: profileError } =
    await supabaseClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || !profile || profile.role !== "admin") {
    list.textContent = "Admin access required.";
    return;
  }

  // LOAD EMPLOYERS THROUGH ADMIN-ONLY DATABASE FUNCTION

  const { data: employers, error } =
    await supabaseClient.rpc("admin_get_employer_profiles");

  if (error) {
    list.textContent =
      "Could not load employers: " + error.message;
    return;
  }

  const employerData = employers || [];

  // ADMIN EMPLOYER SEARCH

  const searchInput =
    document.getElementById("adminEmployerSearch");

  const searchText = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  const totalEmployersElement =
    document.getElementById("totalEmployers");

  if (totalEmployersElement) {
    totalEmployersElement.textContent = employerData.length;
  }

  const overviewEmployers =
    document.getElementById("overviewEmployers");

  if (overviewEmployers) {
    overviewEmployers.textContent = employerData.length;
  }

  list.innerHTML = "";

  if (employerData.length === 0) {
    list.textContent = "No employer companies found.";
    return;
  }

  const filteredEmployers = employerData.filter(employer => {

    const matchesSearch = [
      employer.company_name,
      employer.contact_person,
      employer.country,
      employer.phone
    ].some(value =>
      String(value || "").toLowerCase().includes(searchText)
    );

    return matchesSearch;
  });

  if (filteredEmployers.length === 0) {
    list.textContent = "No matching companies found.";
    return;
  }

  filteredEmployers.forEach(function(employer) {

    const card = document.createElement("div");
    card.className = "job-card";

    const heading = document.createElement("h3");
    heading.textContent =
      employer.company_name || "Company name not provided";

    const contact = document.createElement("p");
    contact.textContent =
      "Contact: " + (employer.contact_person || "Not provided");

    const phone = document.createElement("p");
    phone.textContent =
      "Phone: " + (employer.phone || "Not provided");

    const country = document.createElement("p");
    country.textContent =
      "Country: " + (employer.country || "Not provided");

    const website = document.createElement("p");
    website.textContent =
      "Website: " + (employer.website || "Not provided");

    const description = document.createElement("p");
    description.textContent =
      "Description: " + (employer.description || "Not provided");

    // EMPLOYER VERIFICATION STATUS

    const verificationStatus = document.createElement("p");

    verificationStatus.textContent = employer.is_verified
      ? "Verification: Verified"
      : "Verification: Not Verified";

    // EMPLOYER VERIFICATION BUTTON

    const verifyButton = document.createElement("button");

    verifyButton.textContent = employer.is_verified
      ? "Remove Verification"
      : "Verify Employer";

    verifyButton.addEventListener("click", async function() {

      const newStatus = !employer.is_verified;

      const confirmation = await showEmployerVerificationConfirm(
        newStatus
          ? "Are you sure you want to verify this employer?"
          : "Are you sure you want to remove this employer's verification?"
      );

      if (!confirmation) return;

      verifyButton.disabled = true;
      verifyButton.textContent = "Updating...";

      const { error } = await supabaseClient.rpc(
        "admin_set_employer_verification",
        {
          p_employer_id: employer.id,
          p_is_verified: newStatus
        }
      );

      if (error) {
        alert("Verification update failed: " + error.message);

        verifyButton.disabled = false;
        verifyButton.textContent = employer.is_verified
          ? "Remove Verification"
          : "Verify Employer";

        return;
      }

      // SAVE EMPLOYER VERIFICATION HISTORY

      const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

      if (userError || !user) {
        alert(
          "Verification changed, but Admin history could not identify the user."
        );

        await displayAdminEmployers();
        return;
      }

      const { error: logError } = await supabaseClient
        .from("employer_verification_logs")
        .insert({
          company_name: employer.company_name,
          admin_id: user.id,
          action: newStatus
            ? "Employer Verified"
            : "Employer Verification Removed"
        });

      if (logError) {
        alert(
          "Verification changed, but history could not be saved: " +
          logError.message
        );

        await displayAdminEmployers();
        return;
      }

      alert(
        newStatus
          ? "Employer verified successfully!"
          : "Employer verification removed successfully!"
      );

      await displayAdminEmployers();
    });

    card.append(
      heading,
      contact,
      phone,
      country,
      website,
      description,
      verificationStatus,
      verifyButton
    );

    list.appendChild(card);

  });
}

  // EXPORT EMPLOYER VERIFICATION HISTORY

async function exportEmployerVerificationHistory() {

  const { data, error } = await supabaseClient
    .from("employer_verification_logs")
    .select("company_name, action, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    alert("Export failed: " + error.message);
    return;
  }

  if (!data || data.length === 0) {
    alert("No verification history to export.");
    return;
  }

  const rows = [
    ["Company Name", "Action", "Date"]
  ];

  data.forEach(function(log) {
    rows.push([
      log.company_name,
      log.action,
      log.created_at
    ]);
  });

  const csv = "\uFEFF" + rows.map(function(row) {
    return row.map(function(value) {
      return '"' + String(value || "").replace(/"/g, '""') + '"';
    }).join(",");
  }).join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "employer-verification-history.csv";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  
  URL.revokeObjectURL(url);

  alert("Verification history exported successfully!");
}
  
// EMPLOYER VERIFICATION HISTORY

async function displayEmployerVerificationHistory() {

  const list = document.getElementById(
    "employerVerificationHistoryList"
  );

  if (!list) return;

  list.textContent = "Loading verification history...";

  const { data, error } = await supabaseClient
    .from("employer_verification_logs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent =
      "Could not load verification history: " + error.message;
    return;
  }

  const logs = data || [];

  // UPDATE EMPLOYER VERIFICATION STATISTICS

  const totalActions =
    document.getElementById("totalVerificationActions");

  const totalVerified =
    document.getElementById("totalEmployersVerified");

  const totalRemoved =
    document.getElementById("totalVerificationRemovals");

  if (totalActions) {
    totalActions.textContent = logs.length;
  }

  if (totalVerified) {
    totalVerified.textContent = logs.filter(
      log => log.action === "Employer Verified"
    ).length;
  }

  if (totalRemoved) {
    totalRemoved.textContent = logs.filter(
      log => log.action === "Employer Verification Removed"
    ).length;
  }

  if (logs.length === 0) {
    list.textContent = "No verification history yet.";
    return;
  }

  // VERIFICATION HISTORY SEARCH AND FILTER

  const searchInput = document.getElementById(
    "verificationHistorySearch"
  );

  const searchText = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  const filter = document.getElementById(
    "verificationHistoryFilter"
  );

  const selectedAction = filter
    ? filter.value
    : "all";

  // DATE FILTER

  const startDateInput =
    document.getElementById("verificationHistoryStartDate");

  const endDateInput =
    document.getElementById("verificationHistoryEndDate");

  const startDate = startDateInput
    ? startDateInput.value
    : "";

  const endDate = endDateInput
    ? endDateInput.value
    : "";

  const filteredLogs = logs.filter(function(log) {

    const matchesSearch =
      String(log.company_name || "")
        .toLowerCase()
        .includes(searchText);

    const matchesAction =
      selectedAction === "all" ||
      log.action === selectedAction;

    const logDateObject = new Date(log.created_at);

    const logDate =
      logDateObject.getFullYear() + "-" +
      String(logDateObject.getMonth() + 1).padStart(2, "0") + "-" +
      String(logDateObject.getDate()).padStart(2, "0");

    const matchesStartDate =
      !startDate || logDate >= startDate;

    const matchesEndDate =
      !endDate || logDate <= endDate;

    return matchesSearch &&
      matchesAction &&
      matchesStartDate &&
      matchesEndDate;
  });

  list.innerHTML = "";

  if (filteredLogs.length === 0) {
    list.textContent = "No matching verification records found.";
    return;
  }

  filteredLogs.forEach(function(log) {

    const card = document.createElement("div");

    const company = document.createElement("h4");
    company.textContent = log.company_name || "Unknown Company";

    const action = document.createElement("p");
    action.textContent = "Action: " + log.action;

    const date = document.createElement("p");
    date.textContent =
      "Date: " + new Date(log.created_at).toLocaleString();

    card.append(company, action, date);

    card.style.border = "1px solid #ccc";
    card.style.padding = "10px";
    card.style.marginBottom = "10px";
    card.style.borderRadius = "8px";

    list.appendChild(card);

  });
}


  // ADMIN LOAD NOTIFICATIONS
 async function displayAdminNotifications() {


  const list =
    document.getElementById("adminNotificationsList");

  if (!list) return;

  list.textContent = "Loading notifications...";

  const { data: jobs, error } = await supabaseClient
    .from("jobs")
    .select("id, title, company, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent =
      "Could not load notifications: " + error.message;
    return;
  }

  list.innerHTML = "";

const countElement = document.getElementById(
  "adminPendingJobCount"
);

if (countElement) {
  countElement.textContent = jobs ? jobs.length : 0;
}

if (!jobs || jobs.length === 0) {
  list.textContent = "No new job notifications.";
  return;
}

  jobs.forEach(function(job) {

    const card = document.createElement("div");
    card.className = "job-card";

    const heading = document.createElement("h3");
    heading.textContent = "New Job Submitted";

    const title = document.createElement("p");
    title.textContent = "Job: " + job.title;

    const company = document.createElement("p");
    company.textContent = "Company: " + job.company;

    const status = document.createElement("p");
    status.textContent = "Status: Waiting for approval";
    const date = document.createElement("p");
date.textContent =
  "Submitted: " +
  new Date(job.created_at).toLocaleString();

    card.append(heading, title, company, status, date);
    list.appendChild(card);
  });
} 

// ========================================
// ADMIN EMPLOYER REGISTRATION NOTIFICATIONS
// ========================================

async function displayAdminEmployerNotifications() {

  const list = document.getElementById(
    "adminEmployerNotificationsList"
  );

  const countElement = document.getElementById(
    "adminNewEmployerCount"
  );

  if (!list) return;

  list.textContent = "Loading employer notifications...";

  // LOAD EMPLOYERS THROUGH ADMIN-ONLY DATABASE FUNCTION

  const { data: employers, error } =
    await supabaseClient.rpc("admin_get_employer_profiles");

  if (error) {
    list.textContent =
      "Could not load employer notifications: " + error.message;
    return;
  }

  const employerData = employers || [];

  if (countElement) {
    countElement.textContent = employerData.length;
  }

  list.innerHTML = "";

  if (employerData.length === 0) {
    list.textContent = "No new employer registrations.";
    return;
  }

  employerData.forEach(function(employer) {

    const card = document.createElement("div");
    card.className = "job-card";

    const heading = document.createElement("h3");
    heading.textContent = "New Employer Registration";

    const company = document.createElement("p");
    company.textContent =
      "Company: " + (employer.company_name || "Not provided");

    const contact = document.createElement("p");
    contact.textContent =
      "Contact: " + (employer.contact_person || "Not provided");

    const country = document.createElement("p");
    country.textContent =
      "Country: " + (employer.country || "Not provided");

    const date = document.createElement("p");
    date.textContent =
      "Registered: " +
      new Date(employer.created_at).toLocaleString();

    card.append(heading, company, contact, country, date);

    list.appendChild(card);

  });
}

// REFRESH EMPLOYER NOTIFICATIONS

const refreshEmployerNotifications = document.getElementById(
  "refreshAdminEmployerNotifications"
);

if (refreshEmployerNotifications) {
  refreshEmployerNotifications.addEventListener("click", function() {
    displayAdminEmployerNotifications();
  });
}

// REFRESH EMPLOYER VERIFICATION HISTORY

const refreshVerificationHistoryButton =
  document.getElementById("refreshEmployerVerificationHistory");

if (refreshVerificationHistoryButton) {
  refreshVerificationHistoryButton.addEventListener("click", function() {
    displayEmployerVerificationHistory();
  });
}
   // EXPORT VERIFICATION HISTORY BUTTON

const exportVerificationHistoryButton =
  document.getElementById("exportVerificationHistory");

if (exportVerificationHistoryButton) {
  exportVerificationHistoryButton.addEventListener("click", function() {
    exportEmployerVerificationHistory();
  });
}
// VERIFICATION HISTORY SEARCH EVENT

const verificationHistorySearch =
  document.getElementById("verificationHistorySearch");

if (verificationHistorySearch) {
  verificationHistorySearch.addEventListener("input", function() {
    displayEmployerVerificationHistory();
  });
}

// VERIFICATION HISTORY FILTER EVENT

const verificationHistoryFilter =
  document.getElementById("verificationHistoryFilter");

if (verificationHistoryFilter) {
  verificationHistoryFilter.addEventListener("change", function() {
    displayEmployerVerificationHistory();
  });
}
// VERIFICATION HISTORY DATE FILTER EVENTS

const verificationStartDate =
  document.getElementById("verificationHistoryStartDate");

if (verificationStartDate) {
  verificationStartDate.addEventListener("change", function() {
    displayEmployerVerificationHistory();
  });
}

const verificationEndDate =
  document.getElementById("verificationHistoryEndDate");

if (verificationEndDate) {
  verificationEndDate.addEventListener("change", function() {
    displayEmployerVerificationHistory();
  });
}
// ADMIN USER SEARCH EVENT

const adminUserSearch =
  document.getElementById("adminUserSearch");

if (adminUserSearch) {
  adminUserSearch.addEventListener("input", function() {
    displayAdminUsers();
  });
}
  // ADMIN EMPLOYER SEARCH EVENT

const adminEmployerSearch =
  document.getElementById("adminEmployerSearch");

if (adminEmployerSearch) {
  adminEmployerSearch.addEventListener("input", function() {
    displayAdminEmployers();
  });
}
  // ADMIN APPLICATION SEARCH EVENT

const adminApplicationSearch =
  document.getElementById("adminApplicationSearch");

if (adminApplicationSearch) {
  adminApplicationSearch.addEventListener("input", function() {
    displayAdminApplications();
  });
}

// ========================================
// REFRESH ADMIN DASHBOARD WHEN OPENED
// ========================================

document.querySelectorAll(".tab").forEach(function(tab) {

  tab.addEventListener("click", async function() {

    if (
      tab.dataset.page === "admin" ||
      tab.dataset.page === "adminPage"
    ) {

      // VERIFY ADMIN ACCESS
      const isAdmin = await kaamKhojIsAdminUser();

      if (!isAdmin) {
        return;
      }

      // LOAD ADMIN INFORMATION
      displayAdminJobs();
      displayAdminApplications();
      displayAdminUsers();
      displayAdminEmployers();
      displayEmployerVerificationHistory();
      displayAdminEmployerNotifications();
      displayAdminNotifications();
      displayAdminApplicationNotifications();
      displayAdminActivityLog();

      // LOAD PLATFORM OVERVIEW AND CHART
      displayAdminDashboardOverview().then(function() {
        displayAdminPlatformChart();
      });

      // UPDATE LAST REFRESH TIME
      const refreshTime = document.getElementById(
        "adminNotificationRefreshTime"
      );

      if (refreshTime) {
        refreshTime.textContent =
          new Date().toLocaleString();
      }

    }

  });

});

// ========================================
// END ADMIN DASHBOARD REFRESH
// ========================================

  // AUTO REFRESH ADMIN NOTIFICATIONS

setInterval(function() {

  const adminPage = document.getElementById("adminPage");

  if (adminPage && adminPage.style.display !== "none") {

    displayAdminNotifications();
    displayAdminEmployerNotifications();
    displayAdminApplicationNotifications();

    const refreshTime = document.getElementById(
      "adminNotificationRefreshTime"
    );

    if (refreshTime) {
      refreshTime.textContent = new Date().toLocaleString();
    }

  }

}, 30000);

  // ADMIN NOTIFICATION SOUND

let adminAudioContext = null;

const adminSoundCheckbox = document.getElementById(
  "adminNotificationSound"
);

async function playAdminNotificationSound() {

  const AudioContext =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) return;

  if (!adminAudioContext) {
    adminAudioContext = new AudioContext();
  }

  if (adminAudioContext.state === "suspended") {
    await adminAudioContext.resume();
  }

  const oscillator = adminAudioContext.createOscillator();
  const gain = adminAudioContext.createGain();

  oscillator.connect(gain);
  gain.connect(adminAudioContext.destination);

  oscillator.frequency.value = 800;
  gain.gain.value = 0.15;

  oscillator.start();

  oscillator.stop(
    adminAudioContext.currentTime + 0.25
  );
}
if (adminSoundCheckbox) {

  adminSoundCheckbox.addEventListener("change", function() {

    if (adminSoundCheckbox.checked) {
      playAdminNotificationSound();
    }

  });

}
  // CHECK FOR NEW ADMIN NOTIFICATIONS

let previousPendingJobs = null;
let previousPendingApplications = null;

async function checkForNewAdminNotifications() {

  const { count: jobCount, error: jobError } =
    await supabaseClient
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending");

  const { count: applicationCount, error: applicationError } =
    await supabaseClient
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending");

  if (jobError || applicationError) {
    console.error("Notification check failed");
    return;
  }

  if (
    previousPendingJobs !== null &&
    (
      jobCount > previousPendingJobs ||
      applicationCount > previousPendingApplications
    )
  ) {
    if (adminSoundCheckbox && adminSoundCheckbox.checked) {
      playAdminNotificationSound();
    }
  }

  previousPendingJobs = jobCount;
  previousPendingApplications = applicationCount;
}
  
// ========================================
// AUTOMATIC ADMIN NOTIFICATION SOUND CHECK
// ========================================

setInterval(async function() {

  const activeTab = document.querySelector(".tab.active");

  if (activeTab && activeTab.dataset.page === "admin") {

    const isAdmin = await kaamKhojIsAdminUser();

    if (isAdmin) {
      checkForNewAdminNotifications();
    }

  }

}, 30000);


// ========================================
// REFRESH ADMIN NOTIFICATIONS
// ========================================

const refreshAdminNotifications =
  document.getElementById("refreshAdminNotifications");

if (refreshAdminNotifications) {

  refreshAdminNotifications.addEventListener("click", async function() {

    const isAdmin = await kaamKhojIsAdminUser();

    if (!isAdmin) {
      alert("Administrator access required.");
      return;
    }

    const refreshTime = document.getElementById(
      "adminNotificationRefreshTime"
    );

    if (refreshTime) {
      refreshTime.textContent = "Refreshing...";
    }

    try {

      await displayAdminNotifications();
      await displayAdminApplicationNotifications();
      await checkForNewAdminNotifications();

      if (refreshTime) {
        refreshTime.textContent =
          "Last refreshed: " + new Date().toLocaleString();
      }

    } catch (error) {

      console.error("Admin notification refresh error:", error);

      if (refreshTime) {
        refreshTime.textContent = "Refresh failed. Please try again.";
      }

    }

  });

}

// ========================================
// END ADMIN NOTIFICATION PROTECTION
// ========================================


  // ADMIN APPLICATION NOTIFICATIONS

async function displayAdminApplicationNotifications() {

  const list = document.getElementById(
    "adminApplicationNotificationsList"
  );

  if (!list) return;

  list.textContent = "Loading new applications...";

  const { data: applications, error } =
    await supabaseClient
      .from("applications")
      .select(`
        id,
        applicant_id,
        applicant_name,
        applicant_email,
        status,
        created_at,
        jobs (
          title,
          company
        )
      `)
      .order("created_at", { ascending: false });

  if (error) {
    list.textContent =
      "Could not load applications: " + error.message;
    return;
  }

  list.innerHTML = "";

const countElement = document.getElementById(
  "adminNewApplicationCount"
);

if (countElement) {
  countElement.textContent = applications
    ? applications.filter(app =>
        app.status === "pending"
      ).length
    : 0;
}

if (!applications || applications.length === 0) {
  list.textContent = "No applications yet.";
  return;
}

  applications
  .filter(application => application.status === "pending")
  .forEach(function(application) {

    const card = document.createElement("div");
    card.className = "job-card";

    const heading = document.createElement("h3");
    heading.textContent = "New Job Application";

    const applicant = document.createElement("p");
    applicant.textContent =
      "Applicant: " + application.applicant_name;

    const email = document.createElement("p");
    email.textContent =
      "Email: " + application.applicant_email;

    const job = document.createElement("p");
    job.textContent =
      "Job: " + (
        application.jobs
          ? application.jobs.title
          : "Job information unavailable"
      );

    const status = document.createElement("p");
    status.textContent =
      "Status: " + application.status;
    const date = document.createElement("p");
date.textContent =
  "Submitted: " +
  new Date(application.created_at).toLocaleString();

    card.append(heading, applicant, email, job, status, date);
    list.appendChild(card);
  });
}



       // VIEW APPLICATIONS RECEIVED

const viewReceivedApplications = document.getElementById("viewReceivedApplications");


async function displayReceivedApplications() {
  const list = document.getElementById("receivedApplicationsList");

  if (!list) return;

  list.textContent = "Loading applications...";

  // GET LOGGED-IN EMPLOYER
  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    list.textContent = "Please login to view applications.";
    return;
  }

  // LOAD APPLICATIONS FOR THIS EMPLOYER'S JOBS
  const { data: rows, error } = await supabaseClient
    .from("applications")
    .select(`
      id,
      job_id,
      applicant_id,
      applicant_name,
      applicant_phone,
      applicant_email,
      applicant_skills,
      applicant_education,
      applicant_experience,
      applicant_location,
      message,
      cv_url,
      status,
      created_at,
      jobs!inner (
        title,
        company,
        employer_id
      )
    `)
    .eq("jobs.employer_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Applications loading error:", error);
    list.textContent =
      "Could not load applications: " + error.message;
    return;
  }

  list.innerHTML = "";

  if (!rows || rows.length === 0) {
    list.textContent = "No applications received yet.";
    return;
  }

  // LOAD APPLICANT PROFILE PHOTOS
  const applicantIds = [
    ...new Set(
      rows
        .map(app => app.applicant_id)
        .filter(Boolean)
    )
  ];

  let applicantProfiles = [];

  if (applicantIds.length > 0) {
    const { data: profiles, error: photoProfilesError } =
      await supabaseClient
        .from("profiles")
        .select("id, avatar_url")
        .in("id", applicantIds);

    if (photoProfilesError) {
      console.error(
        "Could not load applicant profile photos:",
        photoProfilesError
      );
    } else {
      applicantProfiles = profiles || [];
    }
  }

  const applicantPhotoById = {};

  applicantProfiles.forEach(function(profile) {
    applicantPhotoById[profile.id] = profile.avatar_url;
  });

  // CONVERT SUPABASE DATA FOR DISPLAY
  const applications = rows.map(row => ({
    id: row.id,
    applicantId: row.applicant_id,
    jobTitle: row.jobs.title,
    company: row.jobs.company,
    applicantName: row.applicant_name,
    phone: row.applicant_phone,
    email: row.applicant_email,
    skills: row.applicant_skills,
    education: row.applicant_education,
    experience: row.applicant_experience,
    location: row.applicant_location,
    message: row.message,
    cv: row.cv_url,
    status: row.status
  }));

  const selectedFilter =
    document.getElementById("applicationFilter")?.value || "All";

  const searchText = (
    document.getElementById("applicationSearch")?.value || ""
  ).toLowerCase().trim();

  const filteredApplications = applications.filter(app => {
    const displayStatus = {
      pending: "Pending",
      under_review: "Under Review",
      accepted: "Accepted",
      rejected: "Rejected"
    }[app.status] || app.status;

    const matchesStatus =
      selectedFilter === "All" ||
      displayStatus === selectedFilter;

    const matchesSearch = [
      app.applicantName,
      app.jobTitle,
      app.phone,
      app.email,
      app.skills,
      app.education,
      app.experience,
      app.location
    ].some(value =>
      String(value || "").toLowerCase().includes(searchText)
    );

    return matchesStatus && matchesSearch;
  });

  if (filteredApplications.length === 0) {
    list.textContent =
      "No applications match your search or filter.";
    return;
  }

  // DISPLAY APPLICATIONS
  filteredApplications.forEach(function(app) {
    const card = document.createElement("div");
    card.className = "job-card";

    // DISPLAY APPLICANT PROFILE PHOTO
    const photoUrl = applicantPhotoById[app.applicantId];

    if (photoUrl) {
      const applicantPhoto = document.createElement("img");

      applicantPhoto.src = photoUrl;
      applicantPhoto.alt = "Applicant Profile Photo";
      applicantPhoto.style.width = "80px";
      applicantPhoto.style.height = "80px";
      applicantPhoto.style.borderRadius = "50%";
      applicantPhoto.style.objectFit = "cover";
      applicantPhoto.style.display = "block";
      applicantPhoto.style.marginBottom = "10px";

      card.appendChild(applicantPhoto);
    }

    const heading = document.createElement("h3");
    heading.textContent =
      app.jobTitle || "Job title not provided";

    card.appendChild(heading);

    function addApplicantDetail(label, value) {
      const paragraph = document.createElement("p");
      paragraph.textContent =
        label + ": " + (value || "Not provided");
      card.appendChild(paragraph);
    }

    addApplicantDetail("Applicant", app.applicantName);
    addApplicantDetail("Phone", app.phone);
    addApplicantDetail("Email", app.email);
    addApplicantDetail("Message", app.message);
    addApplicantDetail("Skills", app.skills);
    addApplicantDetail("Education", app.education);
    addApplicantDetail("Work Experience", app.experience);
    addApplicantDetail("Location", app.location);

    const displayStatus = {
      pending: "Pending",
      under_review: "Under Review",
      accepted: "Accepted",
      rejected: "Rejected"
    }[app.status] || app.status;

    addApplicantDetail("Status", displayStatus);

    // DISPLAY CV / PORTFOLIO LINK
    const cvText = document.createElement("p");
    const cvURL = app.cv || "";

    if (
      cvURL.startsWith("https://") ||
      cvURL.startsWith("http://")
    ) {
      const cvLink = document.createElement("a");
      cvLink.href = cvURL;
      cvLink.textContent = "View CV / Portfolio";
      cvLink.target = "_blank";
      cvLink.rel = "noopener noreferrer";
      cvText.appendChild(cvLink);
    } else {
      cvText.textContent = "CV / Portfolio: Not provided";
    }

    card.appendChild(cvText);

    // UPDATE APPLICATION STATUS IN SUPABASE
    async function changeApplicationStatus(newStatus) {
      const { error } = await supabaseClient
        .from("applications")
        .update({ status: newStatus })
        .eq("id", app.id);

      if (error) {
        alert("Could not update application: " + error.message);
        return;
      }

      addEmployerNotification(
        "Application status updated to " +
        newStatus +
        ": " + app.applicantName
      );

      updateApplicationCounts();
      displayReceivedApplications();
    }

    // SHOW ACTION BUTTONS FOR PENDING APPLICATIONS
    if (
      app.status === "pending" ||
      app.status === "under_review"
    ) {
      const review = document.createElement("button");
      review.textContent = "Mark Under Review";

      review.addEventListener("click", function() {
        changeApplicationStatus("under_review");
      });

      const accept = document.createElement("button");
      accept.textContent = "Accept Application";

      accept.addEventListener("click", function() {
        changeApplicationStatus("accepted");
      });

      const reject = document.createElement("button");
      reject.textContent = "Reject Application";

      reject.addEventListener("click", function() {
        changeApplicationStatus("rejected");
      });

      card.append(review, accept, reject);
    }

    list.appendChild(card);
  });
}


if (viewReceivedApplications) {
  viewReceivedApplications.addEventListener("click", function() {
    displayReceivedApplications();
  });
}
  // LIVE APPLICATION SEARCH

const applicationSearch = document.getElementById("applicationSearch");

if (applicationSearch) {
  applicationSearch.addEventListener("input", function () {
    displayReceivedApplications();
  });
}
  // LIVE APPLICATION STATUS FILTER

const applicationFilter =
  document.getElementById("applicationFilter");

if (applicationFilter) {
  applicationFilter.addEventListener("change", function () {
    displayReceivedApplications();
  });
}
// EMPLOYER DASHBOARD APPLICATION COUNTERS

async function updateApplicationCounts() {

  const pendingElement = document.getElementById("pendingCount");
  const acceptedElement = document.getElementById("acceptedCount");
  const rejectedElement = document.getElementById("rejectedCount");

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    return;
  }

  const { data, error } = await supabaseClient
    .from("applications")
    .select(`
      status,
      jobs!inner (
        employer_id
      )
    `)
    .eq("jobs.employer_id", user.id);

  if (error) {
    console.error("Application counter error:", error.message);
    return;
  }

  const applications = data || [];

  const pending = applications.filter(
    app => app.status === "pending" ||
           app.status === "under_review"
  ).length;

  const accepted = applications.filter(
    app => app.status === "accepted"
  ).length;

  const rejected = applications.filter(
    app => app.status === "rejected"
  ).length;

  if (pendingElement) pendingElement.textContent = pending;
  if (acceptedElement) acceptedElement.textContent = accepted;
  if (rejectedElement) rejectedElement.textContent = rejected;
}

updateApplicationCounts();
  
// EMPLOYER NOTIFICATION SYSTEM

function addEmployerNotification(message) {
  const notifications = JSON.parse(
    localStorage.getItem("kaamkhoj_notifications") || "[]"
  );

  notifications.unshift({
    message: message,
    date: new Date().toLocaleString(),
    read: false
  });

  localStorage.setItem(
    "kaamkhoj_notifications",
    JSON.stringify(notifications)
  );

  updateNotificationCount();
}

// UPDATE NOTIFICATION COUNTER

function updateNotificationCount() {
  const notifications = JSON.parse(
    localStorage.getItem("kaamkhoj_notifications") || "[]"
  );

  const unread = notifications.filter(
    notification => !notification.read
  ).length;

  const count = document.getElementById("notificationCount");

  if (count) {
    count.textContent = unread;
  }
}

// DISPLAY NOTIFICATIONS

function displayEmployerNotifications() {
  const list = document.getElementById("notificationList");

  if (!list) return;

  const notifications = JSON.parse(
    localStorage.getItem("kaamkhoj_notifications") || "[]"
  );

  list.innerHTML = "";

  if (notifications.length === 0) {
    list.textContent = "No notifications yet.";
    return;
  }

  // Mark all notifications as read

  notifications.forEach(function(notification) {
    notification.read = true;
  });

  localStorage.setItem(
    "kaamkhoj_notifications",
    JSON.stringify(notifications)
  );

  updateNotificationCount();

  notifications.forEach(function(notification) {
    const item = document.createElement("p");

    item.textContent =
      notification.message + " — " + notification.date;

    list.appendChild(item);
  });
}

// VIEW NOTIFICATIONS BUTTON

const viewNotifications = document.getElementById("viewNotifications");

if (viewNotifications) {
  viewNotifications.addEventListener("click", function() {
    displayEmployerNotifications();
  });
}

// CLEAR ALL NOTIFICATIONS

const clearNotifications = document.getElementById("clearNotifications");

if (clearNotifications) {
  clearNotifications.addEventListener("click", function() {
    localStorage.setItem("kaamkhoj_notifications", "[]");

    displayEmployerNotifications();
    updateNotificationCount();
  });
}

updateNotificationCount();


// EMPLOYER PROFILE MANAGEMENT - SUPABASE

const saveEmployerProfile =
  document.getElementById("saveEmployerProfile");

// LOAD EMPLOYER PROFILE FROM SUPABASE

async function loadEmployerProfile() {

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    return;
  }

  const { data, error } = await supabaseClient
    .rpc("get_my_employer_profile");

  if (error) {
    console.error(
      "Employer profile loading error:",
      error.message
    );
    return;
  }

  const profile = data && data.length > 0
    ? data[0]
    : null;

  if (!profile) return;

  const companyName =
    document.getElementById("employerCompanyName");

  const contactPerson =
    document.getElementById("employerContactPerson");

  const phone =
    document.getElementById("employerPhone");

  const country =
    document.getElementById("employerCountry");

  if (companyName) companyName.value = profile.company_name || "";
  if (contactPerson) contactPerson.value = profile.contact_person || "";
  if (phone) phone.value = profile.phone || "";
  if (country) country.value = profile.country || "";
}

 // SAVE EMPLOYER PROFILE TO SUPABASE

if (saveEmployerProfile) {

  saveEmployerProfile.addEventListener("click", async function() {

    const message =
      document.getElementById("employerProfileMessage");

    const companyName =
      document.getElementById("editCompanyName").value.trim();

    const contactName =
      document.getElementById("editContactName").value.trim();

    const phone =
      document.getElementById("editEmployerPhone").value.trim();

    const country =
      document.getElementById("editCompanyCountry").value.trim();

    if (!companyName || !contactName || !phone || !country) {
      message.textContent =
        "Please enter company name, contact person, phone and country.";
      return;
    }

    saveEmployerProfile.disabled = true;
    message.textContent = "Saving company profile...";

    try {

      const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

      if (userError || !user) {
        throw new Error("Please login first.");
      }

      const { error } = await supabaseClient.rpc(
        "register_my_employer_profile",
        {
          p_company_name: companyName,
          p_contact_person: contactName,
          p_phone: phone,
          p_country: country,
          p_website: null,
          p_description: null
        }
      );

      if (error) {
        throw error;
      }

      message.textContent =
        "Company profile saved successfully! Waiting for Admin verification.";

    } catch (error) {

      message.textContent =
        "Company profile save error: " + error.message;

      console.error("Employer profile error:", error);

    } finally {

      saveEmployerProfile.disabled = false;

    }

  });
}


// LOAD PROFILES WHEN AUTHENTICATED SESSION CHANGES

supabaseClient.auth.onAuthStateChange((event, session) => {

  setTimeout(async () => {

    const adminTab = document.querySelector(
      '.tab[data-page="admin"]'
    );

    if (adminTab) {

      if (session) {

        const isAdmin = await kaamKhojIsAdminUser();

        adminTab.style.display = isAdmin ? "" : "none";

      } else {

        adminTab.style.display = "none";

      }

    }

    if (
      session &&
      (event === "SIGNED_IN" || event === "INITIAL_SESSION")
    ) {

      loadEmployerProfile();
      loadCompanyNameForJob();

    }

  }, 0);

});

  // 11. LOAD SAVED PROFILE

const savedProfile = JSON.parse(
  localStorage.getItem("kaamkhoj_profile") || "null"
);

if (savedProfile) {
  document.getElementById("userName").value =
    savedProfile.name || "";

  document.getElementById("userPhone").value =
    savedProfile.phone || "";
document.getElementById("userEmail").value =
  savedProfile.email || "";

document.getElementById("userCV").value =
  savedProfile.cv || "";
  document.getElementById("userSkills").value =
    savedProfile.skills || "";

  document.getElementById("userLocation").value =
    savedProfile.location || "";

  document.getElementById("userEducation").value =
    savedProfile.education || "";

  document.getElementById("userExperience").value =
    savedProfile.experience || "";

  document.getElementById("jobType").value =
    savedProfile.jobType || "Full-time";
      updateProfileCompletion();
}

  // 12. LANGUAGE SELECTION
  const language = document.getElementById("language");

  if (language) {
    language.addEventListener("change", function () {

      const messages = {
        en: [
          "Find your next opportunity",
          "Explore jobs and freelance projects from around the world."
        ],
        ne: [
          "आफ्नो अर्को अवसर खोज्नुहोस्",
          "विश्वभरका रोजगारी र फ्रीलान्स परियोजनाहरू खोज्नुहोस्।"
        ],
        hi: [
          "अपना अगला अवसर खोजें",
          "दुनिया भर में नौकरियां और फ्रीलांस प्रोजेक्ट खोजें।"
        ]
      };

      const selected = messages[language.value] || messages.en;

      const title = document.getElementById("welcomeTitle");
      const description = document.getElementById("welcomeText");

      if (title) title.textContent = selected[0];
      if (description) description.textContent = selected[1];
    });
  }

  console.log("KaamKhoj Jobs JavaScript loaded successfully.");

});

  

 // 13. VIEW MY APPLICATIONS WITH STATUS FILTER

const viewApplications = document.getElementById("viewApplications");
const applicationStatusFilter = document.getElementById("applicationStatusFilter");

async function displayMyApplications() {
  const list = document.getElementById("applicationsList");

  if (!list) return;

  list.textContent = "Loading your applications...";

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    list.textContent = "Please login to view your applications.";
    return;
  }

  const { data: applications, error } = await supabaseClient
    .from("applications")
    .select(`
      id,
      status,
      created_at,
      applicant_name,
      applicant_phone,
      applicant_email,
      applicant_skills,
      applicant_education,
      applicant_experience,
      applicant_location,
      cv_url,
      jobs (
        title,
        company
      )
    `)
    .eq("applicant_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("My applications error:", error.message);
    list.textContent = "Could not load applications: " + error.message;
    return;
  }

  list.innerHTML = "";

  if (!applications || applications.length === 0) {
    list.textContent = "You have not applied for any jobs yet.";
    return;
  }

  const selectedStatus = applicationStatusFilter
    ? applicationStatusFilter.value
    : "All";

  const filteredApplications = applications.filter(function(app) {
    const displayStatus = {
      pending: "Pending",
      under_review: "Under Review",
      accepted: "Accepted",
      rejected: "Rejected"
    }[app.status] || app.status;

    return selectedStatus === "All" ||
      displayStatus === selectedStatus;
  });

  if (filteredApplications.length === 0) {
    list.textContent = "No applications found for this status.";
    return;
  }

  filteredApplications.forEach(function(app) {
    const card = document.createElement("div");
    card.className = "job-card";

    const title = document.createElement("h3");
    title.textContent =
      app.jobs?.title || "Job title not available";

    const company = document.createElement("p");
    company.textContent =
      "Company: " + (app.jobs?.company || "Not specified");

    const displayStatus = {
      pending: "Pending",
      under_review: "Under Review",
      accepted: "Accepted",
      rejected: "Rejected"
    }[app.status] || app.status;

    const status = document.createElement("p");
    status.textContent = "Application status: " + displayStatus;

    const message = document.createElement("p");

    if (app.status === "accepted") {
      message.textContent =
        "Congratulations! Your application has been accepted.";
    } else if (app.status === "rejected") {
      message.textContent =
        "Your application was not accepted this time.";
    } else if (app.status === "under_review") {
      message.textContent =
        "Your application is currently under review by the employer.";
    } else {
      message.textContent =
        "Your application is waiting for the employer's decision.";
    }

    const date = document.createElement("p");
    date.textContent =
      "Applied: " + new Date(app.created_at).toLocaleString();

    // VIEW APPLICATION DETAILS BUTTON

    const detailsButton = document.createElement("button");
    detailsButton.textContent = "View Application Details";

    const detailsBox = document.createElement("div");
    detailsBox.style.display = "none";

    function addDetail(label, value) {
      const paragraph = document.createElement("p");
      paragraph.textContent =
        label + ": " + (value || "Not provided");
      detailsBox.appendChild(paragraph);
    }

    addDetail("Applicant Name", app.applicant_name);
    addDetail("Phone", app.applicant_phone);
    addDetail("Email", app.applicant_email);
    addDetail("Skills", app.applicant_skills);
    addDetail("Education", app.applicant_education);
    addDetail("Experience", app.applicant_experience);
    addDetail("Location", app.applicant_location);

    if (
      app.cv_url &&
      (
        app.cv_url.startsWith("https://") ||
        app.cv_url.startsWith("http://")
      )
    ) {
      const cvLink = document.createElement("a");
      cvLink.textContent = "View CV";
      cvLink.href = app.cv_url;
      cvLink.target = "_blank";
      cvLink.rel = "noopener noreferrer";
      detailsBox.appendChild(cvLink);
    }

    detailsButton.addEventListener("click", function() {
      if (detailsBox.style.display === "none") {
        detailsBox.style.display = "block";
        detailsButton.textContent = "Hide Application Details";
      } else {
        detailsBox.style.display = "none";
        detailsButton.textContent = "View Application Details";
      }
    });

    card.append(
      title,
      company,
      status,
      message,
      date,
      detailsButton,
      detailsBox
    );

    list.appendChild(card);
  });
}

if (viewApplications) {
  viewApplications.addEventListener("click", displayMyApplications);
}

if (applicationStatusFilter) {
  applicationStatusFilter.addEventListener("change", displayMyApplications);
}
// REFRESH MY APPLICATIONS

const refreshMyApplications =
  document.getElementById("refreshMyApplications");

if (refreshMyApplications) {
  refreshMyApplications.addEventListener("click", function() {
    displayMyApplications();
  });
}
  
// JOB SEEKER DASHBOARD - LOAD REAL COUNTS

async function displayJobSeekerDashboard() {

  const totalElement =
    document.getElementById("dashboardTotalApplications");

  const pendingElement =
    document.getElementById("dashboardPendingApplications");

  const underReviewElement =
    document.getElementById("dashboardUnderReviewApplications");

  const acceptedElement =
    document.getElementById("dashboardAcceptedApplications");

  const rejectedElement =
    document.getElementById("dashboardRejectedApplications");

  const favoriteElement =
    document.getElementById("dashboardFavoriteJobs");

  if (
    !totalElement ||
    !pendingElement ||
    !underReviewElement ||
    !acceptedElement ||
    !rejectedElement ||
    !favoriteElement
  ) return;

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    totalElement.textContent = "0";
    pendingElement.textContent = "0";
    underReviewElement.textContent = "0";
    acceptedElement.textContent = "0";
    rejectedElement.textContent = "0";
    favoriteElement.textContent = "0";

    return;
  }

  // LOAD APPLICATION DATA

  const { data: applications, error: applicationError } =
    await supabaseClient
      .from("applications")
      .select("status")
      .eq("applicant_id", user.id);

  if (applicationError) {
    console.error("Dashboard applications error:", applicationError.message);
    return;
  }

  const applicationList = applications || [];

  const pendingCount =
    applicationList.filter(app => app.status === "pending").length;

  const underReviewCount =
    applicationList.filter(app => app.status === "under_review").length;

  const acceptedCount =
    applicationList.filter(app => app.status === "accepted").length;

  const rejectedCount =
    applicationList.filter(app => app.status === "rejected").length;

  const totalCount = applicationList.length;

  // UPDATE DASHBOARD CARDS

  totalElement.textContent = totalCount;
  pendingElement.textContent = pendingCount;
  underReviewElement.textContent = underReviewCount;
  acceptedElement.textContent = acceptedCount;
  rejectedElement.textContent = rejectedCount;

  // CHART DATA

  const chartData = [
    { name: "Pending", value: pendingCount, color: "#f0a52b" },
    { name: "Under Review", value: underReviewCount, color: "#3985db" },
    { name: "Accepted", value: acceptedCount, color: "#20a464" },
    { name: "Rejected", value: rejectedCount, color: "#e05252" }
  ];

  // VERTICAL BAR CHART

  const barChart =
    document.getElementById("dashboardBarChart");

  if (barChart) {

    const maximumCount = Math.max(
      ...chartData.map(item => item.value),
      1
    );

    barChart.innerHTML = "";

    chartData.forEach(item => {

      const barHeight =
        (item.value / maximumCount) * 165;

      const barItem = document.createElement("div");
      barItem.className = "dashboard-bar-item";

      const value = document.createElement("div");
      value.className = "dashboard-bar-value";
      value.textContent = item.value;

      const track = document.createElement("div");
      track.className = "dashboard-bar-track";

      const fill = document.createElement("div");
      fill.className = "dashboard-bar-fill";
      fill.style.height = barHeight + "px";
      fill.style.backgroundColor = item.color;

      track.appendChild(fill);

      const label = document.createElement("p");
      label.textContent = item.name;

      barItem.appendChild(value);
      barItem.appendChild(track);
      barItem.appendChild(label);

      barChart.appendChild(barItem);

    });
  }

  // PIE CHART

  const pieChart =
    document.getElementById("dashboardPieChart");

  const pieLegend =
    document.getElementById("dashboardPieLegend");

  if (pieChart && pieLegend) {

    let currentPercentage = 0;
    const pieSections = [];

    chartData.forEach(item => {

      const percentage = totalCount > 0
        ? (item.value / totalCount) * 100
        : 0;

      const nextPercentage =
        currentPercentage + percentage;

      if (percentage > 0) {
        pieSections.push(
          item.color + " " +
          currentPercentage + "% " +
          nextPercentage + "%"
        );
      }

      currentPercentage = nextPercentage;

    });

    pieChart.style.background =
      totalCount > 0
        ? "conic-gradient(" + pieSections.join(", ") + ")"
        : "#e5eaf2";

    pieLegend.innerHTML = "";

    chartData.forEach(item => {

      const percentage = totalCount > 0
        ? ((item.value / totalCount) * 100).toFixed(1)
        : "0.0";

      const legendItem = document.createElement("div");
      legendItem.className = "dashboard-legend-item";

      const colorBox = document.createElement("span");
      colorBox.className = "dashboard-legend-color";
      colorBox.style.backgroundColor = item.color;

      const label = document.createElement("span");
      label.textContent =
        item.name + ": " + item.value +
        " (" + percentage + "%)";

      legendItem.appendChild(colorBox);
      legendItem.appendChild(label);

      pieLegend.appendChild(legendItem);

    });
  }

  // LOAD FAVOURITE JOB COUNT

  const { data: favorites, error: favoriteError } =
    await supabaseClient
      .from("user_favorite_jobs")
      .select("id")
      .eq("user_id", user.id);

  if (favoriteError) {
    console.error("Dashboard favorites error:", favoriteError.message);
    return;
  }

  favoriteElement.textContent = (favorites || []).length;

}


// REFRESH DASHBOARD WHEN DASHBOARD TAB IS CLICKED

const dashboardTab =
  document.querySelector('[data-page="dashboard"]');

if (dashboardTab) {
  dashboardTab.addEventListener("click", function() {
    displayJobSeekerDashboard();
  });
}

 // DASHBOARD APPLICATION CARD NAVIGATION

function openDashboardApplications(status) {

  // Open Profile page
  document.querySelectorAll(".page").forEach(function(page) {
    page.classList.add("hidden");
  });

  const profilePage = document.getElementById("profilePage");

  if (profilePage) {
    profilePage.classList.remove("hidden");
  }

  // Activate Profile tab
  document.querySelectorAll(".tab").forEach(function(tab) {
    tab.classList.remove("active");
  });

  const profileTab =
    document.querySelector('[data-page="profile"]');

  if (profileTab) {
    profileTab.classList.add("active");
  }

  // Select application status
  if (applicationStatusFilter) {
    applicationStatusFilter.value = status;
  }

  // Load applications
  displayMyApplications();
}

// CONNECT APPLICATION CARDS

document.querySelectorAll("[data-dashboard-filter]")
  .forEach(function(card) {

    card.addEventListener("click", function() {
      const status = card.dataset.dashboardFilter;
      openDashboardApplications(status);
    });

  });

// CONNECT FAVOURITE JOBS CARD

const dashboardFavoriteCard =
  document.querySelector('[data-dashboard-action="favorites"]');

if (dashboardFavoriteCard) {
  dashboardFavoriteCard.addEventListener("click", function() {

    document.querySelectorAll(".page").forEach(function(page) {
      page.classList.add("hidden");
    });

    const profilePage = document.getElementById("profilePage");

    if (profilePage) {
      profilePage.classList.remove("hidden");
    }

    document.querySelectorAll(".tab").forEach(function(tab) {
      tab.classList.remove("active");
    });

    const profileTab =
      document.querySelector('[data-page="profile"]');

    if (profileTab) {
      profileTab.classList.add("active");
    }

    displayMyFavoriteJobs();

  });
}


// JOB SEEKER APPLICATION NOTIFICATIONS

let jobSeekerNotificationKeys = [];

async function displayJobSeekerNotifications() {

  const list = document.getElementById("jobSeekerNotificationsList");
  const count = document.getElementById("jobSeekerNotificationCount");

  if (!list || !count) return;

  list.textContent = "Loading notifications...";

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    list.textContent = "Please login to view notifications.";
    count.textContent = "0";

    const profileBadge = document.getElementById("profileNotificationBadge");
    if (profileBadge) {
      profileBadge.style.display = "none";
    }

    return;
  }

  const { data: applications, error } = await supabaseClient
    .from("applications")
    .select(`
      id,
      status,
      created_at,
      jobs (
        title,
        company
      )
    `)
    .eq("applicant_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent = "Could not load notifications: " + error.message;
    return;
  }

  const updates = (applications || []).filter(function(app) {
    return app.status === "under_review" ||
      app.status === "accepted" ||
      app.status === "rejected";
  });

  // TRACK READ NOTIFICATIONS

  const readKey = "kaamkhoj_read_notifications_" + user.id;

  const readNotifications = JSON.parse(
    localStorage.getItem(readKey) || "[]"
  );

  jobSeekerNotificationKeys = updates.map(function(app) {
    return String(app.id) + ":" + app.status;
  });

  const unreadCount = jobSeekerNotificationKeys.filter(function(key) {
    return !readNotifications.includes(key);
  }).length;

  // SHOW TOTAL APPLICATION UPDATES

  count.textContent = updates.length;

  // UPDATE PROFILE NOTIFICATION BADGE

  const profileBadge = document.getElementById("profileNotificationBadge");

  if (profileBadge) {
    profileBadge.textContent = unreadCount;
    profileBadge.style.display =
      unreadCount > 0 ? "inline-block" : "none";
  }

  list.innerHTML = "";

  if (updates.length === 0) {
    list.textContent = "No application updates yet.";
    return;
  }

  updates.forEach(function(app) {

    const card = document.createElement("div");
    card.className = "job-card";

    const title = document.createElement("h3");
    title.textContent = app.jobs?.title || "Job title not available";

    const company = document.createElement("p");
    company.textContent =
      "Company: " + (app.jobs?.company || "Not specified");

    const status = document.createElement("p");

    const messages = {
      under_review: "Your application is now under review.",
      accepted: "Congratulations! Your application has been accepted.",
      rejected: "Your application was not accepted this time."
    };

    status.textContent = messages[app.status];

    const date = document.createElement("small");
    date.textContent = app.created_at
      ? "Applied: " + new Date(app.created_at).toLocaleString()
      : "";

    card.append(title, company, status, date);
    list.appendChild(card);

  });

}

// REFRESH JOB SEEKER NOTIFICATIONS

const refreshJobSeekerNotifications =
  document.getElementById("refreshJobSeekerNotifications");

if (refreshJobSeekerNotifications) {
  refreshJobSeekerNotifications.addEventListener("click", function() {
    displayJobSeekerNotifications();
  });
}

// MARK JOB SEEKER NOTIFICATIONS AS READ

const markJobSeekerNotificationsRead =
  document.getElementById("markJobSeekerNotificationsRead");

if (markJobSeekerNotificationsRead) {
  markJobSeekerNotificationsRead.addEventListener("click", async function() {

    const { data: { user }, error } =
      await supabaseClient.auth.getUser();

    if (error || !user) {
      alert("Please login first.");
      return;
    }

    const readKey = "kaamkhoj_read_notifications_" + user.id;

    const readNotifications = JSON.parse(
      localStorage.getItem(readKey) || "[]"
    );

    const allRead = [
      ...new Set([
        ...readNotifications,
        ...jobSeekerNotificationKeys
      ])
    ];

    localStorage.setItem(readKey, JSON.stringify(allRead));

    await displayJobSeekerNotifications();

    alert("All notifications marked as read.");
  });
}
// AUTOMATIC JOB SEEKER NOTIFICATION REFRESH

setInterval(function() {
  displayJobSeekerNotifications();
}, 30000);

// STEP 22: SUPABASE USER REGISTRATION


const registerButton = document.getElementById("registerAccount");
const loginButton = document.getElementById("loginAccount");
const logoutButton = document.getElementById("logoutAccount");

const profileMessage = document.getElementById("profileMessage");

if (registerButton) {
  registerButton.addEventListener("click", async function () {
  
    const name = document.getElementById("userName").value.trim();
    const email = document.getElementById("userEmail").value.trim();
    const password = document.getElementById("userPassword").value;

    if (!name || !email || !password) {
      profileMessage.textContent =
        "Please enter your name, email and password.";
      return;
    }

    if (password.length < 8) {
      profileMessage.textContent =
        "Password must contain at least 8 characters.";
      return;
    }

    const { data, error } = await supabaseClient.auth.signUp({
      email: email,
      password: password,
      options: {
  data: {
    full_name: name
  },
  emailRedirectTo: "https://rajubhandari616-cyber.github.io/kaamkhoj-jobs/"
}
    });

    if (error) {
      profileMessage.textContent = error.message;
    } else {
      profileMessage.textContent =
        "Account created! Please check your email to confirm your account if requested.";
    }
  });
}
// STEP 26: LOAD PROFILE FROM SUPABASE

async function loadUserProfile() {

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    profileMessage.textContent = "Please login first.";
    return;
  }

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    profileMessage.textContent = error.message;
    return;
  }

  if (!profile) {
    profileMessage.textContent = "No saved profile found yet.";
    return;
  }

  document.getElementById("userName").value =
    profile.full_name || "";

  document.getElementById("userPhone").value =
    profile.phone || "";

  document.getElementById("userEmail").value =
    profile.email || "";

  document.getElementById("userSkills").value =
    profile.skills || "";

  document.getElementById("userEducation").value =
    profile.education || "";

  document.getElementById("userExperience").value =
    profile.experience || "";

  document.getElementById("userLocation").value =
    profile.location || "";

  document.getElementById("userCV").value =
    profile.cv_url || "";
  
  // DISPLAY SAVED PROFILE PHOTO

  const profilePhotoPreview =
    document.getElementById("profilePhotoPreview");

  if (profilePhotoPreview) {
    if (profile.avatar_url) {
      profilePhotoPreview.src = profile.avatar_url;
      profilePhotoPreview.style.display = "block";
    } else {
      profilePhotoPreview.src = "";
      profilePhotoPreview.style.display = "none";
    }
  }

  updateProfileCompletion();


  profileMessage.textContent =
    "Your profile loaded successfully!";
}
// STEP 23: USER LOGIN

if (loginButton) {
  loginButton.addEventListener("click", async function () {
    const email = document.getElementById("userEmail").value.trim();
    const password = document.getElementById("userPassword").value;

    if (!email || !password) {
      profileMessage.textContent =
        "Please enter your email and password.";
      return;
    }

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
      });

    if (error) {
      profileMessage.textContent = error.message;
    } else {
      profileMessage.textContent =
        "Login successful! Welcome to KaamKhoj.";
      await loadUserProfile();
    }
  });
}

// STEP 24: USER LOGOUT

if (logoutButton) {
  logoutButton.addEventListener("click", async function () {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      profileMessage.textContent = error.message;
      return;
    }

    // Clear profile fields from the screen
    const profileFields = [
      "userName",
      "userPhone",
      "userEmail",
      "userPassword",
      "userCV",
      "userSkills",
      "userLocation",
      "userEducation",
      "userExperience"
    ];

    profileFields.forEach(function(id) {
      const field = document.getElementById(id);
      if (field) field.value = "";
    });

    document.getElementById("jobType").value = "Full-time";
    

const profilePhotoPreview =
  document.getElementById("profilePhotoPreview");

if (profilePhotoPreview) {
  profilePhotoPreview.src = "";
  profilePhotoPreview.style.display = "none";
}

const profilePhotoInput =
  document.getElementById("profilePhotoInput");

if (profilePhotoInput) {
  profilePhotoInput.value = "";
}


    // Refresh completion percentage
    updateProfileCompletion();

    profileMessage.textContent =
      "You have logged out successfully.";

  });
}
// STEP 25: SAVE PROFILE TO SUPABASE

const saveProfileButton = document.getElementById("saveProfile");

if (saveProfileButton) {
  saveProfileButton.addEventListener("click", async function () {

    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      profileMessage.textContent = "Please login first.";
      return;
    }

    const profile = {
      full_name: document.getElementById("userName").value.trim(),
      phone: document.getElementById("userPhone").value.trim(),
      email: document.getElementById("userEmail").value.trim(),
      skills: document.getElementById("userSkills").value.trim(),
      education: document.getElementById("userEducation").value.trim(),
      experience: document.getElementById("userExperience").value.trim(),
      location: document.getElementById("userLocation").value.trim(),
      cv_url: document.getElementById("userCV").value.trim(),
preferred_job_type: document.getElementById("jobType").value
    };

    const { error } = await supabaseClient
      .from("profiles")
      .update(profile)
      .eq("id", user.id);

    if (error) {
      profileMessage.textContent =
        "Profile save error: " + error.message;
      console.error("Profile update error:", error);
    } else {
      profileMessage.textContent =
        "Your profile has been updated successfully!";
    }
  });
}

// STEP 27: LOAD APPROVED JOBS FROM SUPABASE

async function loadJobsFromSupabase() {

  const { data, error } = await supabaseClient
    .from("jobs")
    .select("*")
    .eq("status", "approved");

  if (error) {
    console.error("Error loading jobs:", error.message);
    return;
  }

  console.log("Approved jobs from Supabase:", data);
  alert("Supabase loaded " + data.length + " approved job(s).");

}


// EXPORT ADMIN DATA BACKUP

async function exportAdminBackup() {

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    alert("Please login as Admin first.");
    return;
  }

  const results = await Promise.all([

    supabaseClient.from("jobs").select("*"),

    supabaseClient.from("employer_profiles")
      .select("id, company_name, country, website, description, created_at, is_verified"),

    supabaseClient.from("employer_verification_logs")
      .select("company_name, action, created_at"),

    supabaseClient.from("admin_activity_logs")
      .select("action, details, created_at")

  ]);

  const errorResult = results.find(result => result.error);

  if (errorResult) {
    alert("Backup failed: " + errorResult.error.message);
    return;
  }

  const backup = {
    backupDate: new Date().toISOString(),
    jobs: results[0].data || [],
    employers: results[1].data || [],
    verificationHistory: results[2].data || [],
    adminActivityLogs: results[3].data || []
  };

  const backupFile = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(backupFile);

  const link = document.createElement("a");
  link.href = url;
  link.download = "kaamkhoj-admin-backup.json";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // SAVE BACKUP HISTORY IN SUPABASE

  const { error: backupLogError } = await supabaseClient
    .from("admin_backup_logs")
    .insert({
      admin_id: user.id,
      file_name: "kaamkhoj-admin-backup.json"
    });

  URL.revokeObjectURL(url);

  if (backupLogError) {
    alert(
      "Backup download requested, but history could not be saved: " +
      backupLogError.message
    );
    return;
  }

  await displayAdminBackupHistory();

  alert("Backup history saved successfully!");
}

  // CONFIRM BACKUP DOWNLOAD
  

  
// ADMIN DASHBOARD OVERVIEW

async function displayAdminDashboardOverview() {

  const usersElement = document.getElementById("overviewUsers");
  const employersElement = document.getElementById("overviewEmployers");
  const jobsElement = document.getElementById("overviewJobs");
  const applicationsElement = document.getElementById("overviewApplications");

  const [users, employers, jobs, applications] = await Promise.all([

    supabaseClient.from("profiles")
      .select("id", { count: "exact", head: true }),

    supabaseClient.from("employer_profiles")
      .select("id", { count: "exact", head: true }),

    supabaseClient.from("jobs")
      .select("id", { count: "exact", head: true }),

    supabaseClient.from("applications")
      .select("id", { count: "exact", head: true })

  ]);

  if (users.error || employers.error || jobs.error || applications.error) {
    console.error("Dashboard overview error:", {
      users: users.error,
      employers: employers.error,
      jobs: jobs.error,
      applications: applications.error
    });

    return;
  }

  if (usersElement) usersElement.textContent = users.count ?? 0;
  if (employersElement) employersElement.textContent = employers.count ?? 0;
  if (jobsElement) jobsElement.textContent = jobs.count ?? 0;
  if (applicationsElement) applicationsElement.textContent = applications.count ?? 0;
}

// EXPORT ADMIN APPLICATIONS CSV

async function exportAdminApplications() {

  // GET CURRENT ADMIN USER
  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    alert("Please login as Admin first.");
    return;
  }

  const selectedStatus =
    document.getElementById("adminApplicationFilter").value;

  let query = supabaseClient
    .from("applications")
    .select(`
      applicant_name,
      applicant_email,
      applicant_phone,
      applicant_skills,
      applicant_education,
      applicant_experience,
      applicant_location,
      status,
      created_at,
      jobs(title, company)
    `);

  if (selectedStatus !== "all") {
    query = query.eq("status", selectedStatus);
  }

  const { data, error } = await query
    .order("created_at", { ascending: false });

  if (error) {
    alert("Applications export failed: " + error.message);
    return;
  }

  if (!data || data.length === 0) {
    alert("No applications to export.");
    return;
  }

  const rows = [
    [
      "Applicant Name",
      "Email",
      "Phone",
      "Job Title",
      "Company",
      "Skills",
      "Education",
      "Experience",
      "Location",
      "Status",
      "Application Date"
    ]
  ];

  data.forEach(function(app) {
    rows.push([
      app.applicant_name,
      app.applicant_email,
      app.applicant_phone,
      app.jobs ? app.jobs.title : "",
      app.jobs ? app.jobs.company : "",
      app.applicant_skills,
      app.applicant_education,
      app.applicant_experience,
      app.applicant_location,
      app.status,
      app.created_at
    ]);
  });

  const csv = "\uFEFF" + rows.map(function(row) {
    return row.map(function(value) {
      return '"' + String(value || "").replace(/"/g, '""') + '"';
    }).join(",");
  }).join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "kaamkhoj-applications.csv";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);

  // SAVE APPLICATION EXPORT HISTORY
  const { error: historyError } = await supabaseClient
    .from("application_export_logs")
    .insert({
      admin_id: user.id,
      file_name: "kaamkhoj-applications.csv",
      export_status: selectedStatus,
      application_count: data.length
    });

  if (historyError) {
    alert("CSV downloaded, but history save failed: " + historyError.message);
    return;
  }

  await displayApplicationExportHistory();

  alert("Applications exported and history saved successfully!");
}



// ADMIN ACTIVITY LOG

async function displayAdminActivityLog() {

  const activityList =
    document.getElementById("adminActivityLog");

  const searchInput =
    document.getElementById("adminActivitySearch");

  const filterInput =
    document.getElementById("adminActivityFilter");

  const showMoreButton =
    document.getElementById("showMoreAdminActivity");

  if (!activityList) return;

  let activityDisplayLimit = 5;

  if (showMoreButton) {
    showMoreButton.style.display = "none";
  }

  const { data: activities, error } = await supabaseClient
    .from("admin_activity_logs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Activity log error:", error.message);
    activityList.textContent = "Could not load activity log.";
    return;
  }

  if (!activities || activities.length === 0) {
    activityList.textContent = "No admin activity yet.";
    return;
  }

  function showFilteredActivities() {

    const searchText = searchInput
      ? searchInput.value.toLowerCase().trim()
      : "";

    const selectedAction = filterInput
      ? filterInput.value
      : "all";

    const filteredActivities = activities.filter(function(activity) {

      const action = (activity.action || "").toLowerCase();
      const details = (activity.details || "").toLowerCase();

      const matchesSearch =
        action.includes(searchText) ||
        details.includes(searchText);

      const matchesFilter =
        selectedAction === "all" ||
        activity.action === selectedAction;

      return matchesSearch && matchesFilter;

    });

    activityList.innerHTML = "";

    if (filteredActivities.length === 0) {
      activityList.textContent = "No matching activities found.";

      if (showMoreButton) {
        showMoreButton.style.display = "none";
      }

      return;
    }

    const visibleActivities =
      filteredActivities.slice(0, activityDisplayLimit);

    visibleActivities.forEach(function(activity) {

      const card = document.createElement("div");
      card.className = "job-card";

      const action = document.createElement("p");
      action.textContent = activity.action || "Admin action";

      const details = document.createElement("p");
      details.textContent = activity.details || "";

      const date = document.createElement("small");
      date.textContent = activity.created_at
        ? new Date(activity.created_at).toLocaleString()
        : "";

      card.appendChild(action);
      card.appendChild(details);
      card.appendChild(date);

      activityList.appendChild(card);

    });

    if (showMoreButton) {
      showMoreButton.style.display =
        filteredActivities.length > activityDisplayLimit
          ? "block"
          : "none";
    }

  }

  showFilteredActivities();

  if (searchInput && !searchInput.dataset.listenerAdded) {
    searchInput.addEventListener("input", function() {
      activityDisplayLimit = 5;
      showFilteredActivities();
    });

    searchInput.dataset.listenerAdded = "true";
  }

  if (filterInput && !filterInput.dataset.listenerAdded) {
    filterInput.addEventListener("change", function() {
      activityDisplayLimit = 5;
      showFilteredActivities();
    });

    filterInput.dataset.listenerAdded = "true";
  }

  if (showMoreButton) {

    showMoreButton.onclick = function() {

      activityDisplayLimit += 5;

      showFilteredActivities();

    };

  }

}

// EXPORT ADMIN ACTIVITY LOG BUTTON

const exportAdminActivityLogButton =
  document.getElementById("exportAdminActivityLog");

if (exportAdminActivityLogButton) {
  exportAdminActivityLogButton.addEventListener("click", function() {
    exportAdminActivityLog();
  });
}

// EXPORT ADMIN APPLICATIONS BUTTON

const exportAdminApplicationsButton =
  document.getElementById("exportAdminApplications");

if (exportAdminApplicationsButton) {
  exportAdminApplicationsButton.addEventListener("click", function() {
    exportAdminApplications();
  });
}
   // ADMIN DATA BACKUP BUTTON

const exportAdminBackupButton =
  document.getElementById("exportAdminBackup");

const backupConfirmPopup =
  document.getElementById("backupConfirmPopup");

if (exportAdminBackupButton && backupConfirmPopup) {
  exportAdminBackupButton.addEventListener("click", function() {
    backupConfirmPopup.classList.remove("hidden");
  });
}
// BACKUP CONFIRMATION BUTTONS

const confirmBackupYes =
  document.getElementById("confirmBackupYes");

const confirmBackupNo =
  document.getElementById("confirmBackupNo");

// OK BUTTON

if (confirmBackupYes) {
  confirmBackupYes.addEventListener("click", function() {
    backupConfirmPopup.classList.add("hidden");
    exportAdminBackup();
  });
}

// CANCEL BUTTON

if (confirmBackupNo) {
  confirmBackupNo.addEventListener("click", function() {
    backupConfirmPopup.classList.add("hidden");
  });
}

// SAVE ADMIN ACTIVITY

async function logAdminActivity(action, details) {


  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    alert("Activity Error: Admin user not found.");
    return;
  }

  const { data, error } = await supabaseClient
    .from("admin_activity_logs")
    .insert({
      admin_id: user.id,
      action: action,
      details: details
    })
    .select();

  if (error) {
    alert("Activity Save Failed: " + error.message);
    return;
  }

  alert("Activity saved! Row ID: " + data[0].id);

  await displayAdminActivityLog();
}
// DISPLAY ADMIN BACKUP HISTORY

async function displayAdminBackupHistory() {

  const list = document.getElementById("adminBackupHistoryList");

  if (!list) return;

  list.textContent = "Loading backup history...";

  const { data, error } = await supabaseClient
    .from("admin_backup_logs")
    .select("file_name, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent =
      "Could not load backup history: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.textContent = "No backup history yet.";
    return;
  }

  list.innerHTML = "";

  data.forEach(log => {

    const item = document.createElement("div");

    const file = document.createElement("p");
    file.textContent = "File: " + log.file_name;

    const date = document.createElement("p");
    date.textContent =
      "Date: " + new Date(log.created_at).toLocaleString();

    item.append(file, date);
    list.appendChild(item);

  });

}
// REFRESH ADMIN BACKUP HISTORY

const refreshAdminBackupHistoryButton =
  document.getElementById("refreshAdminBackupHistory");

if (refreshAdminBackupHistoryButton) {
  refreshAdminBackupHistoryButton.addEventListener("click", function () {
    displayAdminBackupHistory();
  });
}
   

// DISPLAY APPLICATION EXPORT HISTORY

async function displayApplicationExportHistory() {

  const list = document.getElementById(
    "applicationExportHistoryList"
  );

  const searchInput = document.getElementById(
    "applicationExportHistorySearch"
  );

  const filterInput = document.getElementById(
    "applicationExportHistoryFilter"
  );

  const startDateInput = document.getElementById(
    "applicationExportHistoryStartDate"
  );

  const endDateInput = document.getElementById(
    "applicationExportHistoryEndDate"
  );

  if (!list) return;

  list.textContent = "Loading application export history...";

  const { data, error } = await supabaseClient
    .from("application_export_logs")
    .select("id,file_name, export_status, application_count, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent =
      "Could not load export history: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.textContent = "No application export history yet.";
    return;
  }

  function showFilteredExportHistory() {

    const searchText = searchInput
      ? searchInput.value.toLowerCase().trim()
      : "";

    const selectedStatus = filterInput
      ? filterInput.value
      : "all";

    const startDate = startDateInput
      ? startDateInput.value
      : "";

    const endDate = endDateInput
      ? endDateInput.value
      : "";

    const filteredLogs = data.filter(function(log) {

      const fileName = (log.file_name || "").toLowerCase();

      const matchesSearch = fileName.includes(searchText);

      const matchesStatus =
        selectedStatus === "all" ||
        log.export_status === selectedStatus;

      const logDate = new Date(log.created_at);
      const dateKey =
        logDate.getFullYear() + "-" +
        String(logDate.getMonth() + 1).padStart(2, "0") + "-" +
        String(logDate.getDate()).padStart(2, "0");

      const matchesStartDate =
        !startDate || dateKey >= startDate;

      const matchesEndDate =
        !endDate || dateKey <= endDate;

      return matchesSearch &&
        matchesStatus &&
        matchesStartDate &&
        matchesEndDate;

    });

    list.innerHTML = "";

    if (filteredLogs.length === 0) {
      list.textContent = "No matching export history found.";
      return;
    }

    filteredLogs.forEach(function(log) {

      const item = document.createElement("div");
      item.className = "job-card";

      const file = document.createElement("p");
      file.textContent = "File: " + log.file_name;

      const status = document.createElement("p");
      status.textContent = "Export Status: " + log.export_status;

      const count = document.createElement("p");
      count.textContent =
        "Applications Exported: " + log.application_count;

      const date = document.createElement("p");
      date.textContent =
        "Date: " + new Date(log.created_at).toLocaleString();

      
item.append(file, status, count, date);


// DELETE EXPORT HISTORY BUTTON

const deleteButton = document.createElement("button");

deleteButton.textContent = "Delete Export Record";

item.appendChild(deleteButton);

deleteButton.addEventListener("click", function() {

  if (item.querySelector(".export-delete-confirmation")) {
    return;
  }

  const confirmationBox = document.createElement("div");
  confirmationBox.className = "export-delete-confirmation";

  const message = document.createElement("p");
  message.textContent =
    "Are you sure you want to delete this export history record?";

  const cancelButton = document.createElement("button");
  cancelButton.textContent = "Cancel";

  const yesButton = document.createElement("button");
  yesButton.textContent = "Yes, Delete";

  confirmationBox.append(message, cancelButton, yesButton);

  item.appendChild(confirmationBox);

  cancelButton.addEventListener("click", function() {
    confirmationBox.remove();
  });

  yesButton.addEventListener("click", async function() {

    yesButton.disabled = true;
    yesButton.textContent = "Deleting...";

    const { error: deleteError } = await supabaseClient
      .from("application_export_logs")
      .delete()
      .eq("id", log.id);

    if (deleteError) {
      alert("Delete failed: " + deleteError.message);
      yesButton.disabled = false;
      yesButton.textContent = "Yes, Delete";
      return;
    }

    alert("Export history record deleted successfully!");

    await displayApplicationExportHistory();
    await displayApplicationExportStatistics();

  });

});


      list.appendChild(item);

    });

  }

  showFilteredExportHistory();

  if (searchInput && !searchInput.dataset.listenerAdded) {
    searchInput.addEventListener("input", showFilteredExportHistory);
    searchInput.dataset.listenerAdded = "true";
  }

  if (filterInput && !filterInput.dataset.listenerAdded) {
    filterInput.addEventListener("change", showFilteredExportHistory);
    filterInput.dataset.listenerAdded = "true";
  }

  if (startDateInput && !startDateInput.dataset.listenerAdded) {
    startDateInput.addEventListener("change", showFilteredExportHistory);
    startDateInput.dataset.listenerAdded = "true";
  }

  if (endDateInput && !endDateInput.dataset.listenerAdded) {
    endDateInput.addEventListener("change", showFilteredExportHistory);
    endDateInput.dataset.listenerAdded = "true";
  }

}


// REFRESH APPLICATION EXPORT HISTORY

const refreshApplicationExportHistoryButton =
  document.getElementById("refreshApplicationExportHistory");

if (refreshApplicationExportHistoryButton) {
  refreshApplicationExportHistoryButton.addEventListener("click", function () {
    displayApplicationExportHistory();
  });
}
// EXPORT APPLICATION EXPORT HISTORY BUTTON

const exportApplicationExportHistoryButton =
  document.getElementById("exportApplicationExportHistory");

if (exportApplicationExportHistoryButton) {
  exportApplicationExportHistoryButton.addEventListener("click", function() {
    exportApplicationExportHistory();
  });
}
// APPLICATION EXPORT STATISTICS

async function displayApplicationExportStatistics() {

  const { data, error } = await supabaseClient
    .from("application_export_logs")
    .select("export_status, application_count");

  if (error) {
    console.error("Application export statistics error:", error.message);
    return;
  }

  const logs = data || [];

  const totalExports = logs.length;

  const totalApplications = logs.reduce(function(total, log) {
    return total + (Number(log.application_count) || 0);
  }, 0);

  const pendingExports = logs.filter(function(log) {
    return log.export_status === "pending";
  }).length;

  const acceptedExports = logs.filter(function(log) {
    return log.export_status === "accepted";
  }).length;

  const rejectedExports = logs.filter(function(log) {
    return log.export_status === "rejected";
  }).length;

  document.getElementById("totalApplicationExports").textContent =
    totalExports;

  document.getElementById("totalExportedApplications").textContent =
    totalApplications;

  document.getElementById("pendingApplicationExports").textContent =
    pendingExports;

  document.getElementById("acceptedApplicationExports").textContent =
    acceptedExports;

  document.getElementById("rejectedApplicationExports").textContent =
    rejectedExports;

}

// EXPORT APPLICATION EXPORT HISTORY CSV

async function exportApplicationExportHistory() {

  const { data, error } = await supabaseClient
    .from("application_export_logs")
    .select("file_name, export_status, application_count, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    alert("Export history download failed: " + error.message);
    return;
  }

  if (!data || data.length === 0) {
    alert("No application export history available.");
    return;
  }

  const rows = [
    ["File Name", "Export Status", "Applications Exported", "Date"]
  ];

  data.forEach(function(log) {
    rows.push([
      log.file_name,
      log.export_status,
      log.application_count,
      log.created_at
    ]);
  });

  const csv = "\uFEFF" + rows.map(function(row) {
    return row.map(function(value) {
      return '"' + String(value || "").replace(/"/g, '""') + '"';
    }).join(",");
  }).join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "application-export-history.csv";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);

  alert("Application export history downloaded successfully!");
}
// PROFILE COMPLETION CALCULATOR

function updateProfileCompletion() {

  const profileFields = [
    "userName",
    "userPhone",
    "userEmail",
    "userCV",
    "userSkills",
    "userLocation",
    "userEducation",
    "userExperience",
    "jobType"
  ];

  let completedFields = 0;

  profileFields.forEach(function(id) {

    const field = document.getElementById(id);

    if (field && field.value.trim() !== "") {
      completedFields++;
    }

  });

  const percentage = Math.round(
    (completedFields / profileFields.length) * 100
  );

  document.getElementById("profileCompletionPercent").textContent =
    percentage + "%";

  document.getElementById("profileCompletionBar").value =
    percentage;

  const message =
    document.getElementById("profileCompletionMessage");

  if (percentage === 100) {
    message.textContent = "Excellent! Your profile is complete.";
  } else {
    message.textContent =
      completedFields + " of 9 profile fields completed. Keep going!";
  }

}

// UPDATE WHEN PROFILE FIELDS CHANGE

const profileCompletionFields = [
  "userName",
  "userPhone",
  "userEmail",
  "userCV",
  "userSkills",
  "userLocation",
  "userEducation",
  "userExperience",
  "jobType"
];

profileCompletionFields.forEach(function(id) {

  const field = document.getElementById(id);

  if (field) {
    field.addEventListener("input", updateProfileCompletion);
    field.addEventListener("change", updateProfileCompletion);
  }

});

updateProfileCompletion();

// PROFILE PHOTO UPLOAD

const uploadProfilePhotoButton =
  document.getElementById("uploadProfilePhoto");

if (uploadProfilePhotoButton) {
  uploadProfilePhotoButton.addEventListener("click", async function() {

    const fileInput =
      document.getElementById("profilePhotoInput");

    const message =
      document.getElementById("profilePhotoMessage");

    const preview =
      document.getElementById("profilePhotoPreview");

    const file = fileInput.files[0];

    if (!file) {
      message.textContent = "Please choose a photo first.";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      message.textContent =
        "Please choose a JPG, PNG, or WebP photo.";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.textContent =
        "Photo must be smaller than 5 MB.";
      return;
    }

    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      message.textContent = "Please login first.";
      return;
    }

    message.textContent = "Uploading photo...";

    const fileExtension = file.type.split("/")[1];

    const filePath =
      user.id + "/" + Date.now() + "." + fileExtension;

    const { error: uploadError } =
      await supabaseClient.storage
        .from("profile-photos")
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false
        });

    if (uploadError) {
      message.textContent =
        "Photo upload failed: " + uploadError.message;
      return;
    }

    const { data: publicUrlData } =
      supabaseClient.storage
        .from("profile-photos")
        .getPublicUrl(filePath);

    const avatarUrl = publicUrlData.publicUrl;

    const { error: updateError } =
      await supabaseClient
        .from("profiles")
        .update({ avatar_url: avatarUrl })
        .eq("id", user.id);

    if (updateError) {
      message.textContent =
        "Photo uploaded, but profile update failed: " +
        updateError.message;
      return;
    }

    preview.src = avatarUrl;
    preview.style.display = "block";

    message.textContent =
      "Your profile photo uploaded successfully!";
  });
}

// ADMIN PLATFORM OVERVIEW CHART

function displayAdminPlatformChart() {

  const chart = document.getElementById("adminPlatformChart");

  if (!chart) return;

  const statistics = [
    {
      label: "Users",
      id: "overviewUsers",
      color: "#4285f4"
    },
    {
      label: "Employers",
      id: "overviewEmployers",
      color: "#20a464"
    },
    {
      label: "Jobs",
      id: "overviewJobs",
      color: "#f0a52b"
    },
    {
      label: "Applications",
      id: "overviewApplications",
      color: "#8b5cf6"
    }
  ];

  const values = statistics.map(item => {
    const element = document.getElementById(item.id);
    return element ? (Number(element.textContent) || 0) : 0;
  });

  const maximum = Math.max(...values, 1);

  chart.innerHTML = "";

  statistics.forEach(function(item, index) {

    const value = values[index];

    const itemBox = document.createElement("div");
    itemBox.className = "admin-platform-bar-item";

    const valueText = document.createElement("div");
    valueText.className = "admin-platform-bar-value";
    valueText.textContent = value;

    const track = document.createElement("div");
    track.className = "admin-platform-bar-track";

    const fill = document.createElement("div");
    fill.className = "admin-platform-bar-fill";

    fill.style.background = item.color;
    fill.style.height =
      Math.max((value / maximum) * 100, 2) + "%";

    track.appendChild(fill);

    const label = document.createElement("p");
    label.textContent = item.label;

    itemBox.append(valueText, track, label);
    chart.appendChild(itemBox);

  });

}
// AUTOMATIC ADMIN DASHBOARD REFRESH

setInterval(function() {

  const adminPage = document.getElementById("adminPage");

  if (
    adminPage &&
    !adminPage.classList.contains("hidden")
  ) {

    displayAdminDashboardOverview().then(function() {
      displayAdminPlatformChart();
    });

  }

}, 30000);


// ========================================
// MY FREELANCE PROPOSALS
// ========================================


async function displayMyFreelanceProposals() {

  const list = document.getElementById("freelanceProposalsList");
  const message = document.getElementById("freelanceProposalsMessage");

  if (!list || !message) return;

  list.innerHTML = "";
  message.textContent = "Loading your proposals...";

  try {

    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      message.textContent = "Please login to view your proposals.";
      return;
    }

    const { data: proposals, error } = await supabaseClient
      .from("freelance_proposals")
      .select("*")
      .eq("freelancer_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!proposals || proposals.length === 0) {
      message.textContent = "You have not submitted any freelance proposals yet.";
      return;
    }

    const projectIds = [
      ...new Set(
        proposals
          .filter(function(proposal) {
            return proposal.project_id !== null;
          })
          .map(function(proposal) {
            return proposal.project_id;
          })
      )
    ];

    let linkedProjects = [];

    if (projectIds.length > 0) {

      const { data: projectData, error: projectError } =
        await supabaseClient
          .from("freelance_projects")
          .select("id, status")
          .in("id", projectIds);

      if (projectError) throw projectError;

      linkedProjects = projectData || [];
    }

    message.textContent =
      "You have submitted " + proposals.length + " proposal(s).";

    proposals.forEach(function(proposal) {

      const card = document.createElement("div");
      card.className = "job-card";

      const title = document.createElement("h3");
      title.textContent = proposal.project_title;

      const client = document.createElement("p");
      client.textContent =
        "Client: " + (proposal.client_name || "Not specified");

      const budget = document.createElement("p");
      budget.textContent =
        "Your Proposed Budget: " +
        (proposal.proposed_currency || "NPR") + " " +
        Number(proposal.proposed_budget).toLocaleString();

      const deadline = document.createElement("p");
      deadline.textContent =
        "Delivery Time: " + proposal.delivery_days + " days";

      const status = document.createElement("p");
      status.textContent = "Proposal Status: " + proposal.status;

      const linkedProject = linkedProjects.find(
        function(project) {
          return String(project.id) === String(proposal.project_id);
        }
      );

      const projectProgress = document.createElement("h4");

      const projectStatus = linkedProject
        ? linkedProject.status
        : "";

      const statusInfo = {
        pending: ["🟡 Pending Approval", "orange"],
        approved: ["🟢 Approved", "green"],
        in_progress: ["🔵 In Progress", "blue"],
        completed: ["✅ Completed", "green"],
        rejected: ["❌ Rejected", "red"]
      };

      if (linkedProject) {

        const currentStatus = statusInfo[projectStatus] ||
          ["Status: " + projectStatus.replaceAll("_", " "), "gray"];

        projectProgress.textContent =
          "Project Progress: " + currentStatus[0];

        projectProgress.style.color = currentStatus[1];

        const progress = document.createElement("div");
        progress.style.display = "flex";
        progress.style.gap = "5px";
        progress.style.margin = "12px 0";

        const steps = [
          "Approved",
          "In Progress",
          "Completed"
        ];

        const activeStep =
          projectStatus === "completed" ? 3 :
          projectStatus === "in_progress" ? 2 :
          projectStatus === "approved" ? 1 : 0;

        steps.forEach(function(step, index) {

          const stepBox = document.createElement("div");

          stepBox.textContent = step;
          stepBox.style.flex = "1";
          stepBox.style.textAlign = "center";
          stepBox.style.padding = "8px 3px";
          stepBox.style.fontSize = "11px";
          stepBox.style.borderRadius = "6px";
          stepBox.style.background =
            index < activeStep ? "#d1fae5" : "#eeeeee";

          progress.appendChild(stepBox);

        });

        card.appendChild(projectProgress);
        card.appendChild(progress);

      } else if (!proposal.project_id) {

        projectProgress.textContent =
          "Project Progress: Older proposal without project tracking";

        card.appendChild(projectProgress);

      } else {

        projectProgress.textContent =
          "Project Progress: Not available";

        card.appendChild(projectProgress);
      }

      const date = document.createElement("p");
      date.textContent =
        "Submitted: " + new Date(proposal.created_at).toLocaleString();

      const proposalMessage = document.createElement("p");
      proposalMessage.textContent =
        "Your Message: " + (proposal.proposal_message || "");

      card.prepend(title, client, budget, deadline, status);

      card.append(date, proposalMessage);

      list.appendChild(card);

    });

  } catch (error) {

    console.error("Freelance proposals error:", error);

    message.textContent =
      "Could not load proposals: " + error.message;

  }

}



// VIEW FREELANCE PROPOSALS BUTTON

const viewFreelanceProposalsButton =
  document.getElementById("viewFreelanceProposals");

if (viewFreelanceProposalsButton) {
  viewFreelanceProposalsButton.addEventListener("click", function() {
    displayMyFreelanceProposals();
  });
}

// REFRESH FREELANCE PROPOSALS BUTTON

const refreshFreelanceProposalsButton =
  document.getElementById("refreshFreelanceProposals");

if (refreshFreelanceProposalsButton) {
  refreshFreelanceProposalsButton.addEventListener("click", function() {
    displayMyFreelanceProposals();
  });
}
// ========================================
// SUBMIT FREELANCE PROPOSAL FROM HTML FORM
// ========================================

const submitProposalButton =
  document.getElementById("submitFreelanceProposal");

if (submitProposalButton) {

  submitProposalButton.addEventListener("click", async function() {

    const proposalForm =
      document.getElementById("freelanceProposalForm");

    const message =
      document.getElementById("proposalMessage").value.trim();

    const currency =
      document.getElementById("proposalCurrency").value;

    const budget =
      Number(document.getElementById("proposalBudget").value);

    const deliveryDays =
      Number(document.getElementById("proposalDeliveryDays").value);

    if (!message || !budget || budget <= 0 ||
        !deliveryDays || deliveryDays <= 0) {
      alert("Please complete all proposal fields correctly.");
      return;
    }

    submitProposalButton.disabled = true;
    submitProposalButton.textContent = "Submitting...";

    try {

      const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

      if (userError || !user) {
        throw new Error("Please login before submitting a proposal.");
      }

      const { error } = await supabaseClient
        .from("freelance_proposals")
        .insert({
          freelancer_id: user.id,
          project_id: proposalForm.dataset.projectId
  ? Number(proposalForm.dataset.projectId)
  : null,
          project_title: proposalForm.dataset.projectTitle,
          client_name: proposalForm.dataset.clientName || null,
          project_budget: proposalForm.dataset.projectBudget || null,
          proposal_message: message,
          proposed_budget: budget,
          proposed_currency: currency,
          delivery_days: deliveryDays
        });

      if (error) throw error;

      alert("Your proposal was submitted successfully!");

      proposalForm.classList.add("hidden");
      document.getElementById("proposalMessage").value = "";
      document.getElementById("proposalBudget").value = "";
      document.getElementById("proposalDeliveryDays").value = "";
      document.getElementById("proposalCurrency").value = "NPR";

    } catch (error) {

      console.error("Proposal submission error:", error);
      alert("Could not submit proposal: " + error.message);

    } finally {

      submitProposalButton.disabled = false;
      submitProposalButton.textContent = "Submit Proposal";

    }

  });

}
// ========================================
// EMPLOYER: SUBMIT FREELANCE PROJECT
// ========================================

const submitFreelanceProjectButton =
  document.getElementById("submitFreelanceProject");

if (submitFreelanceProjectButton) {

  submitFreelanceProjectButton.addEventListener("click", async function() {

    const title = document
      .getElementById("freelanceProjectTitle").value.trim();

    const description = document
      .getElementById("freelanceProjectDescription").value.trim();

    const skills = document
      .getElementById("freelanceProjectSkills").value.trim();

    const category = document
      .getElementById("freelanceProjectCategoryInput").value;

    const budget = Number(
      document.getElementById("freelanceProjectBudget").value
    );

    const currency = document
      .getElementById("freelanceProjectCurrency").value;

    const deadline = Number(
      document.getElementById("freelanceProjectDeadline").value
    );

    const message =
      document.getElementById("freelanceProjectMessage");

    if (!title || !description || !skills ||
        !budget || budget <= 0 ||
        !deadline || deadline <= 0) {
      message.textContent = "Please complete all project fields correctly.";
      return;
    }

    submitFreelanceProjectButton.disabled = true;
    submitFreelanceProjectButton.textContent = "Submitting...";

    try {

      const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

      if (userError || !user) {
        throw new Error("Please login before posting a project.");
      }

      const { error } = await supabaseClient
        .from("freelance_projects")
        .insert({
          employer_id: user.id,
          title: title,
          description: description,
          required_skills: skills,
          category: category,
          budget: budget,
          currency: currency,
          deadline_days: deadline,
          status: "pending"
        });

      if (error) throw error;

      message.textContent =
        "Your freelance project was submitted successfully and is pending admin approval.";

      document.getElementById("freelanceProjectTitle").value = "";
      document.getElementById("freelanceProjectDescription").value = "";
      document.getElementById("freelanceProjectSkills").value = "";
      document.getElementById("freelanceProjectCategoryInput").value = "Logo Design";
      document.getElementById("freelanceProjectBudget").value = "";
      document.getElementById("freelanceProjectCurrency").value = "NPR";
      document.getElementById("freelanceProjectDeadline").value = "";

    } catch (error) {

      console.error("Freelance project submission error:", error);

      message.textContent = "Could not submit project: " + error.message;

    } finally {

      submitFreelanceProjectButton.disabled = false;
      submitFreelanceProjectButton.textContent =
        "Submit Project for Approval";
    }

  });
}


// ADMIN: LOAD FREELANCE PROJECTS

async function loadAdminFreelanceProjects() {

  const list = document.getElementById(
    "adminFreelanceProjectsList"
  );

  if (!list) return;

  list.textContent = "Loading freelance projects...";

  
let projects;

try {
  const result = await supabaseClient
    .from("freelance_projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (result.error) {
    list.textContent =
      "Could not load projects: " + result.error.message;
    return;
  }

  projects = result.data || [];

} catch (error) {
  list.textContent =
    "Unexpected error loading projects: " +
    (error.message || String(error));
  return;
}


  const total = projects.length;
  const pending = projects.filter(p => p.status === "pending").length;
  const approved = projects.filter(p => p.status === "approved").length;
  const rejected = projects.filter(p => p.status === "rejected").length;

  document.getElementById("adminTotalFreelanceProjects").textContent = total;
  document.getElementById("adminPendingFreelanceProjects").textContent = pending;
  document.getElementById("adminApprovedFreelanceProjects").textContent = approved;
  document.getElementById("adminRejectedFreelanceProjects").textContent = rejected;

  list.innerHTML = "";

  if (total === 0) {
    list.textContent = "No freelance projects submitted yet.";
    return;
  }

  projects.forEach(project => {

    const card = document.createElement("div");
    card.className = "job-card";

    const title = document.createElement("h4");
    title.textContent = project.title;

    const description = document.createElement("p");
    description.textContent = project.description;

    const skills = document.createElement("p");
    skills.textContent = "Required Skills: " +
      (project.required_skills || "Not specified");

    const budget = document.createElement("p");
    budget.textContent = "Budget: " +
      (project.currency || "NPR") + " " +
      (project.budget ?? "Negotiable");

    const deadline = document.createElement("p");
    deadline.textContent = "Deadline: " +
      (project.deadline_days || "Not specified") + " days";

    const status = document.createElement("p");
    status.textContent = "Status: " + project.status;

    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(skills);
    card.appendChild(budget);
    card.appendChild(deadline);
    card.appendChild(status);

    
    if (project.status === "pending") {

      const approveButton = document.createElement("button");
      approveButton.textContent = "Approve";

      approveButton.addEventListener("click", async function() {

        const { error } = await supabaseClient.rpc(
          "admin_set_freelance_project_status",
          {
            p_project_id: project.id,
            p_new_status: "approved"
          }
        );

        if (error) {
          alert("Approval failed: " + error.message);
          return;
        }

        alert("Freelance project approved!");
        loadAdminFreelanceProjects();

      });

      const rejectButton = document.createElement("button");
      rejectButton.textContent = "Reject";

      rejectButton.addEventListener("click", async function() {

        const { error } = await supabaseClient.rpc(
          "admin_set_freelance_project_status",
          {
            p_project_id: project.id,
            p_new_status: "rejected"
          }
        );

        if (error) {
          alert("Rejection failed: " + error.message);
          return;
        }

        alert("Freelance project rejected!");
        loadAdminFreelanceProjects();

      });

      card.appendChild(approveButton);
      card.appendChild(rejectButton);
    }


    list.appendChild(card);

  });

}

// REFRESH ADMIN FREELANCE PROJECTS

const refreshAdminFreelanceProjectsButton =
  document.getElementById("refreshAdminFreelanceProjects");

if (refreshAdminFreelanceProjectsButton) {
  refreshAdminFreelanceProjectsButton.addEventListener(
    "click",
    loadAdminFreelanceProjects
  );
}

// LOAD FREELANCE PROJECTS WHEN ADMIN TAB OPENS

const adminTabButton = document.querySelector(
  '.tab[data-page="admin"]'
);

if (adminTabButton) {
  adminTabButton.addEventListener("click", function() {
    loadAdminFreelanceProjects();
  });
}
// EMPLOYER: VIEW RECEIVED FREELANCE PROPOSALS

async function loadEmployerFreelanceProposals() {

  const list = document.getElementById(
    "employerFreelanceProposalsList"
  );

  const message = document.getElementById(
    "employerFreelanceProposalsMessage"
  );

  if (!list || !message) return;

  list.textContent = "Loading proposals...";
  message.textContent = "";

  try {

    const { data: userData, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
      list.textContent = "Please log in as an employer.";
      return;
    }

    const userId = userData.user.id;

    // FIND PROJECTS POSTED BY THIS EMPLOYER

    const { data: projects, error: projectError } =
      await supabaseClient
        .from("freelance_projects")
        .select("id, title, status")
        .eq("employer_id", userId);

    if (projectError) throw projectError;

    if (!projects || projects.length === 0) {
      list.textContent = "You have not posted any freelance projects yet.";
      return;
    }

    const projectIds = projects.map(function(project) {
      return project.id;
    });

    // FIND PROPOSALS FOR THESE PROJECTS

    const { data: proposals, error: proposalError } =
      await supabaseClient
        .from("freelance_proposals")
        .select("*")
        .in("project_id", projectIds)
        .order("created_at", { ascending: false });

    if (proposalError) throw proposalError;

    // LOAD FREELANCER PROFILES

    const freelancerIds = [
      ...new Set(
        (proposals || []).map(function(proposal) {
          return proposal.freelancer_id;
        })
      )
    ];

    let freelancerProfiles = [];

    if (freelancerIds.length > 0) {

      const { data: profileData, error: profileError } =
        await supabaseClient
          .from("profiles")
          .select("id, full_name, avatar_url, skills, experience")
          .in("id", freelancerIds);

      if (profileError) {
        console.error("Freelancer profile loading error:", profileError);
      
      } else {
        freelancerProfiles = profileData || [];
      }
    }

    // LOAD FREELANCER PORTFOLIOS

    let freelancerPortfolios = [];

    if (freelancerIds.length > 0) {

      const { data: portfolioData, error: portfolioError } =
        await supabaseClient
          .from("freelancer_portfolio")
          .select("*")
          .in("user_id", freelancerIds)
          .order("created_at", { ascending: false });

      if (portfolioError) {
        console.error(
          "Freelancer portfolio loading error:",
          portfolioError.message
        );
      } else {
        freelancerPortfolios = portfolioData || [];
      }
    }

    list.innerHTML = "";


    if (!proposals || proposals.length === 0) {
      list.textContent = "No proposals received yet.";
      return;
    }

    proposals.forEach(function(proposal) {

      const freelancerProfile = freelancerProfiles.find(
        function(profile) {
          return profile.id === proposal.freelancer_id;
        }
      );

      const project = projects.find(
        function(item) {
          return Number(item.id) === Number(proposal.project_id);
        }
      );

      const projectStatus = project ? project.status : "unknown";
      const card = document.createElement("div");
      card.className = "job-card";

      const title = document.createElement("h4");
      title.textContent = proposal.project_title;

      const freelancer = document.createElement("p");
      freelancer.textContent =
        "Freelancer Name: " +
        (freelancerProfile?.full_name || "Name not available");

      // FREELANCER PROFILE PHOTO

      if (freelancerProfile && freelancerProfile.avatar_url) {

        const photo = document.createElement("img");

        photo.src = freelancerProfile.avatar_url;
        photo.alt = "Freelancer Profile";
        photo.style.width = "75px";
        photo.style.height = "75px";
        photo.style.borderRadius = "50%";
        photo.style.objectFit = "cover";

        card.appendChild(photo);
      }

      // FREELANCER SKILLS

      const skills = document.createElement("p");
      skills.textContent =
        "Skills: " +
        (freelancerProfile && freelancerProfile.skills
          ? freelancerProfile.skills
          : "Not provided");

      
      // FREELANCER EXPERIENCE

      const experience = document.createElement("p");
      experience.textContent =
        "Experience: " +
        (freelancerProfile && freelancerProfile.experience
          ? freelancerProfile.experience
          : "Not provided");

      // FREELANCER PORTFOLIO DISPLAY

      const portfolioSection = document.createElement("div");

      const portfolioHeading = document.createElement("h4");
      portfolioHeading.textContent = "💼 Freelancer Portfolio";

      portfolioSection.appendChild(portfolioHeading);

      const freelancerProjects = freelancerPortfolios.filter(
        function(item) {
          return item.user_id === proposal.freelancer_id;
        }
      );

      if (freelancerProjects.length === 0) {

        const noPortfolio = document.createElement("p");
        noPortfolio.textContent = "No portfolio projects added yet.";
        portfolioSection.appendChild(noPortfolio);

      } else {

        freelancerProjects.forEach(function(item) {

          const portfolioCard = document.createElement("div");
          portfolioCard.className = "job-card";
          
// DISPLAY FREELANCER PORTFOLIO PHOTO
if (item.image_url) {
  const portfolioPhoto = document.createElement("img");

  portfolioPhoto.src = item.image_url;
  portfolioPhoto.alt = item.project_title || "Portfolio Project";
  portfolioPhoto.style.width = "100%";
  portfolioPhoto.style.maxWidth = "300px";
  portfolioPhoto.style.maxHeight = "220px";
  portfolioPhoto.style.objectFit = "cover";
  portfolioPhoto.style.borderRadius = "10px";
  portfolioPhoto.style.marginBottom = "10px";

  portfolioCard.appendChild(portfolioPhoto);
}


          const projectTitle = document.createElement("h5");
          projectTitle.textContent = item.project_title;

          const projectDescription = document.createElement("p");
          projectDescription.textContent = item.project_description;

          const projectSkills = document.createElement("p");
          projectSkills.textContent =
            "Skills Used: " + (item.skills_used || "Not specified");

          portfolioCard.append(
            projectTitle,
            projectDescription,
            projectSkills
          );

          if (item.project_link) {
            const projectLink = document.createElement("a");
            projectLink.href = item.project_link;
            projectLink.textContent = "View Portfolio Project";
            projectLink.target = "_blank";
            projectLink.rel = "noopener noreferrer";

            portfolioCard.appendChild(projectLink);
          }

          portfolioSection.appendChild(portfolioCard);
        });
      }

      const budget = document.createElement("p");
      budget.textContent =
        "Proposed Budget: " +
        (proposal.proposed_currency || "NPR") + " " +
        Number(proposal.proposed_budget).toLocaleString();

      const delivery = document.createElement("p");
      delivery.textContent =
        "Delivery Time: " + proposal.delivery_days + " days";

      const proposalMessage = document.createElement("p");
      proposalMessage.textContent =
        "Proposal Message: " + proposal.proposal_message;

      const status = document.createElement("p");
      status.textContent =
        "Proposal Status: " + proposal.status;

      const projectStatusText = document.createElement("p");
      projectStatusText.textContent =
        "Project Status: " + projectStatus.replace("_", " ");

      card.append(
        title,
        freelancer,
        skills,
        experience,
        portfolioSection,
        budget,
        delivery,
        proposalMessage,
        status,
        projectStatusText
      );


      
      // COMPLETE PROJECT BUTTON
      // Only show when the accepted project is in progress.

      if (
        proposal.status === "accepted" &&
        projectStatus === "in_progress"
      ) {

        const completeButton = document.createElement("button");
        completeButton.textContent = "Mark Project as Completed";
        completeButton.style.backgroundColor = "#198754";

        completeButton.addEventListener("click", async function() {

          const { error } = await supabaseClient.rpc(
            "employer_complete_freelance_project",
            {
              p_project_id: proposal.project_id
            }
          );

          if (error) {
            alert("Could not complete project: " + error.message);
            return;
          }

          alert("Project marked as completed successfully!");
          loadEmployerFreelanceProposals();

        });

        card.appendChild(completeButton);
      }


      // ACCEPT AND REJECT BUTTONS
      // Only show for pending proposals on approved projects.

      if (
        proposal.status === "pending" &&
        projectStatus === "approved"
      ) {

        // ACCEPT PROPOSAL BUTTON

        const acceptButton = document.createElement("button");
        acceptButton.textContent = "Accept Proposal";
        acceptButton.style.backgroundColor = "#198754";

        acceptButton.addEventListener("click", async function() {

        const { error } = await supabaseClient
            .from("freelance_proposals")
            .update({ status: "accepted" })
            .eq("id", proposal.id)
            .eq("status", "pending");

          if (error) {

            if (error.code === "23505") {
              alert(
                "This project already has an accepted freelancer. You cannot accept another proposal."
              );
            } else {
              alert("Could not accept proposal: " + error.message);
            }

            return;
          }

          alert("Proposal accepted successfully!");
          loadEmployerFreelanceProposals();

        });

        card.appendChild(acceptButton);

        // REJECT PROPOSAL BUTTON

        const rejectButton = document.createElement("button");
        rejectButton.textContent = "Reject Proposal";
        rejectButton.style.backgroundColor = "#dc3545";

        rejectButton.addEventListener("click", async function() {

          const confirmed = confirm(
            "Are you sure you want to reject this proposal?"
          );

          if (!confirmed) return;

          const { error } = await supabaseClient
            .from("freelance_proposals")
            .update({ status: "rejected" })
            .eq("id", proposal.id)
            .eq("status", "pending");

          if (error) {
            alert("Could not reject proposal: " + error.message);
            return;
          }

          alert("Proposal rejected.");
          loadEmployerFreelanceProposals();

        });

        card.appendChild(rejectButton);
      }

      // COMPLETED PROJECT NOTICE

      if (projectStatus === "completed") {

        const completedNotice = document.createElement("p");
        completedNotice.textContent =
          "✓ This project has been completed. Proposal actions are closed.";
        completedNotice.style.color = "#198754";
        completedNotice.style.fontWeight = "bold";

        card.appendChild(completedNotice);
      }

      list.appendChild(card);

    });

    message.textContent =
      "Received " + proposals.length + " proposal(s).";

  } catch (error) {

    console.error("Employer proposal loading error:", error);

    list.textContent = "Could not load proposals.";
    message.textContent = error.message;

  }
}


// VIEW PROPOSALS BUTTON

const viewEmployerProposalsButton =
  document.getElementById("viewEmployerFreelanceProposals");

if (viewEmployerProposalsButton) {
  viewEmployerProposalsButton.addEventListener(
    "click",
    loadEmployerFreelanceProposals
  );
}
// ========================================
// EMPLOYER: VIEW MY POSTED FREELANCE PROJECTS
// ========================================


async function loadMyFreelanceProjects() {

  const list = document.getElementById(
    "myFreelanceProjectsList"
  );

  const message = document.getElementById(
    "myFreelanceProjectsMessage"
  );

  if (!list || !message) return;

  list.textContent = "Loading your projects...";
  message.textContent = "";

  try {

    const { data: userData, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
      list.textContent = "Please log in to view your projects.";
      return;
    }

    const userId = userData.user.id;

    const { data: projects, error } = await supabaseClient
      .from("freelance_projects")
      .select("*")
      .eq("employer_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    list.innerHTML = "";

    if (!projects || projects.length === 0) {
      message.textContent =
        "You have not posted any freelance projects yet.";
      return;
    }

    for (const project of projects) {

      const card = document.createElement("div");
      card.className = "job-card";

      const title = document.createElement("h3");
      title.textContent = project.title;

      const budget = document.createElement("p");
      budget.textContent =
        "Budget: " +
        (project.currency || "NPR") + " " +
        Number(project.budget).toLocaleString();

      const deadline = document.createElement("p");
      deadline.textContent =
        "Deadline: " + project.deadline_days + " days";

      const status = document.createElement("h4");

      const projectStatus = project.status || "pending";

      const statusInfo = {
        pending: ["🟡 Pending Approval", "orange"],
        approved: ["🟢 Approved", "green"],
        in_progress: ["🔵 In Progress", "blue"],
        completed: ["✅ Completed", "green"],
        rejected: ["❌ Rejected", "red"]
      };

      const currentStatus = statusInfo[projectStatus] ||
        ["Status: " + projectStatus.replaceAll("_", " "), "gray"];

      status.textContent = currentStatus[0];
      status.style.color = currentStatus[1];

      const progress = document.createElement("div");
      progress.style.display = "flex";
      progress.style.gap = "5px";
      progress.style.margin = "12px 0";

      const progressSteps = [
        "Approved",
        "In Progress",
        "Completed"
      ];

      const activeStep =
        projectStatus === "completed" ? 3 :
        projectStatus === "in_progress" ? 2 :
        projectStatus === "approved" ? 1 : 0;

      progressSteps.forEach((step, index) => {

        const stepBox = document.createElement("div");

        stepBox.textContent = step;
        stepBox.style.flex = "1";
        stepBox.style.textAlign = "center";
        stepBox.style.padding = "8px 3px";
        stepBox.style.fontSize = "11px";
        stepBox.style.borderRadius = "6px";
        stepBox.style.background =
          index < activeStep ? "#d1fae5" : "#eeeeee";

        progress.appendChild(stepBox);

      });

      const { count, error: countError } = await supabaseClient
        .from("freelance_proposals")
        .select("*", { count: "exact", head: true })
        .eq("project_id", project.id);

      const proposals = document.createElement("p");
      proposals.textContent =
        "Proposals Received: " +
        (countError ? "Unavailable" : count);

      card.append(
        title,
        budget,
        deadline,
        status,
        progress,
        proposals
      );

      list.appendChild(card);
    }

    message.textContent =
      "You have posted " + projects.length +
      " freelance project(s).";

  } catch (error) {

    console.error("My freelance projects error:", error);

    list.textContent = "Could not load your projects.";
    message.textContent = error.message;

  }

}


// VIEW MY POSTED PROJECTS BUTTON

const viewMyFreelanceProjectsButton =
  document.getElementById("viewMyFreelanceProjects");

if (viewMyFreelanceProjectsButton) {
  viewMyFreelanceProjectsButton.addEventListener(
    "click",
    loadMyFreelanceProjects
  );
}
// ==================================
// FREELANCER PORTFOLIO SYSTEM
// ==================================

// LOAD MY PORTFOLIO PROJECTS
let editingPortfolioId = null;
  let deletingPortfolioId = null;

async function loadMyPortfolio() {
  const list = document.getElementById("myPortfolioList");
  const message = document.getElementById("portfolioMessage");

  if (!list) return;

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    list.textContent = "Please login to view your portfolio.";
    return;
  }

  const { data, error } = await supabaseClient
    .from("freelancer_portfolio")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Portfolio loading error:", error.message);
    list.textContent = "Could not load portfolio projects.";
    return;
  }

  list.innerHTML = "";

  if (!data || data.length === 0) {
    list.textContent = "You have not added any portfolio projects yet.";
    return;
  }

  data.forEach(function(project) {
    const card = document.createElement("div");
    card.className = "job-card";

    // DISPLAY PORTFOLIO PHOTO
    if (project.image_url) {
      const photo = document.createElement("img");
      photo.src = project.image_url;
      photo.alt = project.project_title || "Portfolio project";
      photo.style.width = "100%";
      photo.style.maxWidth = "300px";
      photo.style.maxHeight = "220px";
      photo.style.objectFit = "cover";
      photo.style.borderRadius = "10px";
      photo.style.marginBottom = "10px";
      card.appendChild(photo);
    }

    const title = document.createElement("h4");
    title.textContent = project.project_title;

    const description = document.createElement("p");
    description.textContent = project.project_description;

    const skills = document.createElement("p");
    skills.textContent = "Skills Used: " +
      (project.skills_used || "Not specified");

    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(skills);

    // EDIT PORTFOLIO BUTTON
    const editButton = document.createElement("button");
    editButton.textContent = "✏️ Edit Portfolio";

    editButton.addEventListener("click", function() {
      editingPortfolioId = project.id;

      document.getElementById("editPortfolioTitle").value =
        project.project_title || "";

      document.getElementById("editPortfolioDescription").value =
        project.project_description || "";

      document.getElementById("editPortfolioSkills").value =
        project.skills_used || "";

      document.getElementById("editPortfolioLink").value =
        project.project_link || "";
      document.getElementById("editPortfolioPhoto").value = "";

      document.getElementById("editPortfolioForm")
        .classList.remove("hidden");
    });

    // DELETE PORTFOLIO BUTTON
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "🗑️ Delete Portfolio";

    deleteButton.addEventListener("click", function() {
      deletingPortfolioId = project.id;

      document.getElementById("editPortfolioForm")
        .classList.add("hidden");

      document.getElementById("deletePortfolioConfirm")
        .classList.remove("hidden");
    });

    card.appendChild(deleteButton);
    card.appendChild(editButton);

    if (project.project_link) {
      const link = document.createElement("a");
      link.href = project.project_link;
      link.textContent = "View Project";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      card.appendChild(link);
    }

    list.appendChild(card);
  });

  if (message) {
    message.textContent = "Your portfolio projects are loaded.";
  }
}


// ADD A NEW PORTFOLIO PROJECT

const addPortfolioButton =
  document.getElementById("addPortfolioProject");

if (addPortfolioButton) {
  addPortfolioButton.addEventListener("click", async function() {

    const title =
      document.getElementById("portfolioTitle").value.trim();

    const description =
      document.getElementById("portfolioDescription").value.trim();

    const skills =
      document.getElementById("portfolioSkills").value.trim();

    const link =
      document.getElementById("portfolioLink").value.trim();

    const photoInput =
      document.getElementById("portfolioPhoto");

    const photo =
      photoInput.files[0];

    const message =
      document.getElementById("portfolioMessage");

    if (!title || !description) {
      message.textContent =
        "Please enter the project title and description.";
      return;
    }

    // CHECK PHOTO SIZE AND FORMAT
    if (photo) {

      if (photo.size > 5 * 1024 * 1024) {
        message.textContent =
          "Photo must be smaller than 5 MB.";
        return;
      }

      if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
        message.textContent =
          "Please select a JPG, PNG or WebP photo.";
        return;
      }
    }

    // CHECK PROJECT LINK
    if (link) {
      try {
        const parsedLink = new URL(link);

        if (!["http:", "https:"].includes(parsedLink.protocol)) {
          throw new Error("Invalid link");
        }
      } catch (error) {
        message.textContent =
          "Please enter a valid project link beginning with https://";
        return;
      }
    }

    // GET LOGGED-IN USER
    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      message.textContent =
        "Please login before adding a portfolio project.";
      return;
    }

    let imageUrl = null;

    // UPLOAD PORTFOLIO PHOTO
if (photo) {

  message.textContent = "Uploading portfolio photo...";

  try {

    const safeFileName =
      photo.name.replace(/[^a-zA-Z0-9._-]/g, "_");

    const filePath =
      user.id + "/" + Date.now() + "_" + safeFileName;

    const uploadPromise = supabaseClient
      .storage
      .from("freelancer- portfolio")
      .upload(filePath, photo, {
        contentType: photo.type,
        upsert: false
      });

    const timeoutPromise = new Promise((resolve, reject) => {
      setTimeout(() => {
        reject(new Error("Upload timed out. Please check your internet connection."));
      }, 45000);
    });

    const { error: uploadError } = await Promise.race([
      uploadPromise,
      timeoutPromise
    ]);

    if (uploadError) {
      throw uploadError;
    }

    const { data: publicUrlData } = supabaseClient
      .storage
      .from("freelancer- portfolio")
      .getPublicUrl(filePath);

    imageUrl = publicUrlData.publicUrl;

    message.textContent = "Photo uploaded. Saving project...";

  } catch (error) {

    console.error("Portfolio photo upload error:", error);
alert("PHOTO UPLOAD ERROR: " + error.message);
    message.textContent =
      "Photo upload failed: " + error.message;

    return;
  }
}
    // SAVE PORTFOLIO PROJECT
    message.textContent = "Saving portfolio project...";

    const { error } = await supabaseClient
      .from("freelancer_portfolio")
      .insert({
        user_id: user.id,
        project_title: title,
        project_description: description,
        skills_used: skills,
        project_link: link || null,
        image_url: imageUrl
      });

    if (error) {
      console.error("Portfolio saving error:", error.message);
      message.textContent =
        "Could not save project: " + error.message;
      return;
    }

    message.textContent =
      "Portfolio project added successfully!";

    document.getElementById("portfolioTitle").value = "";
    document.getElementById("portfolioDescription").value = "";
    document.getElementById("portfolioSkills").value = "";
    document.getElementById("portfolioLink").value = "";

    photoInput.value = "";

    const preview =
      document.getElementById("portfolioPhotoPreview");

    if (preview) {
      preview.src = "";
      preview.style.display = "none";
    }

    await loadMyPortfolio();

  });
}

 // SAVE EDITED PORTFOLIO PROJECT

const savePortfolioButton =
  document.getElementById("savePortfolioChanges");

if (savePortfolioButton) {
  savePortfolioButton.addEventListener("click", async function() {

    if (!editingPortfolioId) return;

    const title =
      document.getElementById("editPortfolioTitle").value.trim();

    const description =
      document.getElementById("editPortfolioDescription").value.trim();

    const skills =
      document.getElementById("editPortfolioSkills").value.trim();

    const link =
      document.getElementById("editPortfolioLink").value.trim();

    const photoInput =
      document.getElementById("editPortfolioPhoto");

    const photo = photoInput.files[0];

    if (!title || !description) {
      alert("Please enter the project title and description.");
      return;
    }

    if (photo) {
      if (photo.size > 5 * 1024 * 1024) {
        alert("Photo must be smaller than 5 MB.");
        return;
      }

      if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
        alert("Please select a JPG, PNG or WebP photo.");
        return;
      }
    }

    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      alert("Please login again.");
      return;
    }

    let updateData = {
      project_title: title,
      project_description: description,
      skills_used: skills,
      project_link: link || null
    };

    // UPLOAD REPLACEMENT PHOTO
    if (photo) {
      try {
        alert("Uploading replacement portfolio photo...");

        const safeFileName =
          photo.name.replace(/[^a-zA-Z0-9._-]/g, "_");

        const filePath =
          user.id + "/" + Date.now() + "_" + safeFileName;

        const { error: uploadError } = await supabaseClient
          .storage
          .from("freelancer- portfolio")
          .upload(filePath, photo, {
            contentType: photo.type,
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabaseClient
          .storage
          .from("freelancer- portfolio")
          .getPublicUrl(filePath);

        updateData.image_url = publicUrlData.publicUrl;

        alert("Replacement photo uploaded successfully!");

      } catch (error) {
        alert("Photo upload failed: " + error.message);
        return;
      }
    }

    const { error } = await supabaseClient
      .from("freelancer_portfolio")
      .update(updateData)
      .eq("id", editingPortfolioId)
      .eq("user_id", user.id);

    if (error) {
      alert("Could not update portfolio: " + error.message);
      return;
    }

    editingPortfolioId = null;
    photoInput.value = "";

    document.getElementById("editPortfolioForm")
      .classList.add("hidden");

    alert("Portfolio updated successfully!");

    await loadMyPortfolio();

  });
}


// CANCEL PORTFOLIO EDIT

const cancelPortfolioButton =
  document.getElementById("cancelPortfolioEdit");

if (cancelPortfolioButton) {
  cancelPortfolioButton.addEventListener("click", function() {

    editingPortfolioId = null;

    document.getElementById("editPortfolioForm")
      .classList.add("hidden");

  });
}
  
// CONFIRM PORTFOLIO DELETION

const confirmDeleteButton =
  document.getElementById("confirmDeletePortfolio");

if (confirmDeleteButton) {
  confirmDeleteButton.addEventListener("click", async function() {

    if (!deletingPortfolioId) return;

    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      alert("Please login again.");
      return;
    }

    const { error } = await supabaseClient
      .from("freelancer_portfolio")
      .delete()
      .eq("id", deletingPortfolioId)
      .eq("user_id", user.id);

    if (error) {
      alert("Could not delete portfolio: " + error.message);
      return;
    }

    deletingPortfolioId = null;

    document.getElementById("deletePortfolioConfirm")
      .classList.add("hidden");

    alert("Portfolio project deleted successfully!");

    await loadMyPortfolio();

  });
}

// CANCEL PORTFOLIO DELETION

const cancelDeleteButton =
  document.getElementById("cancelDeletePortfolio");

if (cancelDeleteButton) {
  cancelDeleteButton.addEventListener("click", function() {

    deletingPortfolioId = null;

    document.getElementById("deletePortfolioConfirm")
      .classList.add("hidden");

  });
}

// PORTFOLIO PHOTO PREVIEW

const portfolioPhotoInput =
  document.getElementById("portfolioPhoto");

if (portfolioPhotoInput) {
  portfolioPhotoInput.addEventListener("change", function() {

    const photo = this.files[0];

    const preview =
      document.getElementById("portfolioPhotoPreview");

    if (!preview) return;

    if (!photo) {
      preview.style.display = "none";
      preview.src = "";
      return;
    }

    if (photo.size > 5 * 1024 * 1024) {
      alert("Photo must be smaller than 5 MB.");
      this.value = "";
      preview.style.display = "none";
      return;
    }

    preview.src = URL.createObjectURL(photo);
    preview.style.display = "block";

  });
}


// LOAD PORTFOLIO WHEN PROFILE TAB OPENS

const profileTabButton = document.querySelector(
  '.tab[data-page="profile"]'
);

if (profileTabButton) {
  profileTabButton.addEventListener("click", function() {
    loadMyPortfolio();
  });
}
  
// ========================================
// ADMIN: FREELANCE COMMISSION MANAGEMENT
// ========================================

async function loadAdminFreelanceCommissions() {

  const totalElement = document.getElementById("adminTotalCommission");
  const unpaidElement = document.getElementById("adminUnpaidCommission");
  const paidElement = document.getElementById("adminPaidCommission");
  const projectsElement = document.getElementById("adminCommissionProjects");

  const unpaidList = document.getElementById("adminUnpaidCommissionsList");
  const paidList = document.getElementById("adminPaidCommissionsList");
  const historyList = document.getElementById("adminCommissionPaymentHistoryList");
  const message = document.getElementById("adminCommissionMessage");

  if (!unpaidList || !paidList || !message) return;

  message.textContent = "Loading commission records...";
  unpaidList.innerHTML = "";
  paidList.innerHTML = "";

  if (historyList) historyList.innerHTML = "";

  try {

    const { data: userData, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
      message.textContent = "Please log in as admin.";
      return;
    }

    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", userData.user.id)
        .single();

    if (profileError || !profile || profile.role !== "admin") {
      message.textContent = "Admin access required.";
      return;
    }

    const { data: records, error } = await supabaseClient
      .from("freelance_commissions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const totals = {};

    (records || []).forEach(function(record) {

      const currency = record.currency || "NPR";

      if (!totals[currency]) {
        totals[currency] = {
          total: 0,
          unpaid: 0,
          paid: 0
        };
      }

      const amount = Number(record.commission_amount) || 0;

      totals[currency].total += amount;

      if (record.status === "paid") {
        totals[currency].paid += amount;
      } else {
        totals[currency].unpaid += amount;
      }

    });

    // CURRENCY-WISE DASHBOARD

    function updateCurrencyCommissionDisplay(currency, prefix) {

      const currencyTotals = totals[currency] || {
        total: 0,
        unpaid: 0,
        paid: 0
      };

      const formatAmount = function(amount) {
        return currency + " " +
          amount.toLocaleString(undefined, {
            maximumFractionDigits: 2
          });
      };

      const total = document.getElementById(prefix + "Total");
      const unpaid = document.getElementById(prefix + "Unpaid");
      const paid = document.getElementById(prefix + "Paid");

      if (total) total.textContent = formatAmount(currencyTotals.total);
      if (unpaid) unpaid.textContent = formatAmount(currencyTotals.unpaid);
      if (paid) paid.textContent = formatAmount(currencyTotals.paid);

    }

    updateCurrencyCommissionDisplay("NPR", "commissionNPR");
    updateCurrencyCommissionDisplay("USD", "commissionUSD");
    updateCurrencyCommissionDisplay("PI", "commissionPI");

    // GENERAL COMMISSION TOTALS

    function formatTotals(type) {

      const currencies = Object.keys(totals);

      if (currencies.length === 0) return "NPR 0";

      return currencies.map(function(currency) {

        return currency + " " +
          totals[currency][type].toLocaleString(undefined, {
            maximumFractionDigits: 2
          });

      }).join(" | ");

    }

    if (totalElement) totalElement.textContent = formatTotals("total");
    if (unpaidElement) unpaidElement.textContent = formatTotals("unpaid");
    if (paidElement) paidElement.textContent = formatTotals("paid");

    if (projectsElement) {
      projectsElement.textContent = (records || []).length;
    }

    if (!records || records.length === 0) {

      unpaidList.textContent = "No unpaid commission records.";
      paidList.textContent = "No paid commission records.";

      if (historyList) {
        historyList.textContent = "No paid commission history yet.";
      }

      message.textContent = "No freelance commission records yet.";
      return;
    }

    // SEPARATE PAID AND UNPAID RECORDS

    const unpaidRecords = records.filter(function(record) {
      return record.status !== "paid";
    });

    const paidRecords = records.filter(function(record) {
      return record.status === "paid";
    });

    // SEARCH AND CURRENCY FILTER

    const searchInput =
      document.getElementById("commissionSearchInput");

    const currencyFilter =
      document.getElementById("commissionCurrencyFilter");

    const searchText = searchInput
      ? searchInput.value.trim().toLowerCase()
      : "";

    const selectedCurrency = currencyFilter
      ? currencyFilter.value
      : "all";

    function filterCommissionRecords(record) {

      const matchesCurrency =
        selectedCurrency === "all" ||
        record.currency === selectedCurrency;

      const searchableValues = [
        record.project_id,
        record.proposal_id,
        record.payment_reference,
        record.freelancer_id,
        record.employer_id
      ];

      const matchesSearch =
        !searchText ||
        searchableValues.some(function(value) {
          return value !== null &&
            value !== undefined &&
            String(value).toLowerCase().includes(searchText);
        });

      return matchesCurrency && matchesSearch;
    }

    const filteredUnpaidRecords =
      unpaidRecords.filter(filterCommissionRecords);

    const filteredPaidRecords =
      paidRecords.filter(filterCommissionRecords);

    // HELPER: DISPLAY RECORD DETAILS

    function addRecordDetails(card, record) {

      const details = [
        ["Project ID", record.project_id],
        ["Proposal ID", record.proposal_id],
        ["Employer ID", record.employer_id],
        ["Freelancer ID", record.freelancer_id]
      ];

      details.forEach(function(item) {

        const paragraph = document.createElement("p");
        paragraph.textContent = item[0] + ": " +
          (item[1] || "Not available");

        card.appendChild(paragraph);

      });

    }

    // DISPLAY UNPAID RECORDS

    if (filteredUnpaidRecords.length === 0) {

      unpaidList.textContent =
        searchText || selectedCurrency !== "all"
          ? "No matching unpaid commission records."
          : "No unpaid commission records.";

    } else {
          const unpaidCards = [];

filteredUnpaidRecords.forEach(function(record, index) {
        const card = document.createElement("div");
        card.className = "job-card";

        addRecordDetails(card, record);

        const amount = document.createElement("p");
        amount.textContent =
          "Project Amount: " + record.currency + " " +
          Number(record.project_amount).toLocaleString();

        const commission = document.createElement("p");
        commission.textContent =
          "KaamKhoj Commission (" + record.commission_rate + "%): " +
          record.currency + " " +
          Number(record.commission_amount).toLocaleString();

        const freelancer = document.createElement("p");
        freelancer.textContent =
          "Freelancer Amount: " +
          record.currency + " " +
          Number(record.freelancer_amount).toLocaleString();

        const status = document.createElement("p");
        status.textContent = "Payment Status: UNPAID";
        status.style.color = "#d97706";
        status.style.fontWeight = "bold";

        const methodInput = document.createElement("input");
        methodInput.type = "text";
        methodInput.placeholder = "Payment method";

        const referenceInput = document.createElement("input");
        referenceInput.type = "text";
        referenceInput.placeholder = "Payment reference / transaction ID";

        const paidButton = document.createElement("button");
        paidButton.type = "button";
        paidButton.textContent = "Mark as Paid";
        
paidButton.addEventListener("click", async function() {

  const method = methodInput.value.trim();
  const reference = referenceInput.value.trim();

  if (!method || !reference) {
    alert("Please enter the payment method and payment reference.");
    return;
  }

  const panel = document.getElementById(
    "commissionPaymentConfirmPanel"
  );

  const details = document.getElementById(
    "commissionPaymentConfirmDetails"
  );

  const confirmButton = document.getElementById(
    "confirmCommissionPayment"
  );

  const cancelButton = document.getElementById(
    "cancelCommissionPayment"
  );

  const confirmMessage = document.getElementById(
    "commissionPaymentConfirmMessage"
  );

  const paymentMessage = document.getElementById(
    "adminCommissionPaymentMessage"
  );
  if (
    !panel ||
    !details ||
    !confirmButton ||
    !cancelButton ||
    !confirmMessage
  ) {
    alert("Payment confirmation panel could not be found.");
    return;
  }

  details.textContent =
    "Project ID: " + record.project_id +
    " | Commission: " + record.currency + " " +
    Number(record.commission_amount).toLocaleString() +
    " | Payment Method: " + method +
    " | Payment Reference: " + reference;

  confirmMessage.textContent = "";
  panel.style.display = "block";
  panel.scrollIntoView({
  behavior: "smooth",
  block: "center"
});

  confirmButton.disabled = false;
  confirmButton.textContent = "Confirm Payment";

  confirmButton.onclick = async function() {

    confirmButton.disabled = true;
    cancelButton.disabled = true;
    confirmButton.textContent = "Saving...";

    confirmMessage.textContent = "Recording payment...";

    try {

      const { error: updateError } = await supabaseClient.rpc(
  "admin_mark_commission_paid",
  {
    p_commission_id: record.id,
    p_payment_method: method,
    p_payment_reference: reference
  }
);

if (updateError) throw updateError;
      panel.style.display = "none";

      if (paymentMessage) {
        paymentMessage.textContent =
          "Commission payment recorded successfully!";
      }

      await loadAdminFreelanceCommissions();

    } catch (paymentError) {

      console.error("Commission payment error:", paymentError);

      confirmMessage.textContent =
        "Payment update failed: " + paymentError.message;

      confirmButton.disabled = false;
      cancelButton.disabled = false;
      confirmButton.textContent = "Confirm Payment";

    }

  };

  cancelButton.onclick = function() {

    panel.style.display = "none";
    confirmMessage.textContent = "";

    confirmButton.disabled = false;
    cancelButton.disabled = false;
    confirmButton.textContent = "Confirm Payment";

  };

});


      card.appendChild(amount);
card.appendChild(commission);
card.appendChild(freelancer);
card.appendChild(status);
card.appendChild(methodInput);
card.appendChild(referenceInput);
card.appendChild(paidButton);

    if (index >= 5) {
  card.style.display = "none";
}
unpaidCards.push(card);
unpaidList.appendChild(card);
  });
      if (unpaidCards.length > 5) {

        const toggleButton = document.createElement("button");
        toggleButton.type = "button";
        toggleButton.textContent =
          "Show More (" + (unpaidCards.length - 5) + ")";

        let showingAll = false;

        toggleButton.addEventListener("click", function() {

          showingAll = !showingAll;

          unpaidCards.forEach(function(card, index) {
            if (index >= 5) {
              card.style.display = showingAll ? "" : "none";
            }
          });

          toggleButton.textContent =
            showingAll ? "Show Less" : 
            "Show More (" + (unpaidCards.length - 5) + ")";

        });

        unpaidList.appendChild(toggleButton);
      }
    }

    // DISPLAY PAID RECORDS

    if (filteredPaidRecords.length === 0) {

      paidList.textContent =
        searchText || selectedCurrency !== "all"
          ? "No matching paid commission records."
          : "No paid commission records.";

    } else {

       const paidCards = [];

filteredPaidRecords.forEach(function(record, index) {
        const card = document.createElement("div");
        card.className = "job-card";

        addRecordDetails(card, record);

        const commission = document.createElement("p");
        commission.textContent =
          "KaamKhoj Commission: " + record.currency + " " +
          Number(record.commission_amount).toLocaleString();

        const status = document.createElement("p");
        status.textContent = "Payment Status: PAID";
        status.style.color = "green";
        status.style.fontWeight = "bold";

        const date = document.createElement("p");
        date.textContent =
          "Payment Date: " +
          (record.paid_at
            ? new Date(record.paid_at).toLocaleString()
            : "Not recorded");

        const method = document.createElement("p");
        method.textContent =
          "Payment Method: " + (record.payment_method || "Not recorded");

        const reference = document.createElement("p");
        reference.textContent =
          "Payment Reference: " +
          (record.payment_reference || "Not recorded");

        card.append(commission, status, date, method, reference);
        if (index >= 5) {
  card.style.display = "none";
}

paidCards.push(card);
paidList.appendChild(card);
      });

      if (paidCards.length > 5) {

        const toggleButton = document.createElement("button");
        toggleButton.type = "button";
        toggleButton.textContent =
          "Show More (" + (paidCards.length - 5) + ")";

        let showingAll = false;

        toggleButton.addEventListener("click", function() {

          showingAll = !showingAll;

          paidCards.forEach(function(card, index) {
            if (index >= 5) {
              card.style.display = showingAll ? "" : "none";
            }
          });

          toggleButton.textContent =
            showingAll ? "Show Less" :
            "Show More (" + (paidCards.length - 5) + ")";

        });

        paidList.appendChild(toggleButton);
      }

    }

    // COMMISSION PAYMENT HISTORY

    if (historyList) {

      if (filteredPaidRecords.length === 0) {

        historyList.textContent =
          "No matching paid commission history.";

      } else {

      const historyCards = [];

filteredPaidRecords.forEach(function(record, index) {

          const historyCard = document.createElement("div");
          historyCard.className = "job-card";

          addRecordDetails(historyCard, record);

          const commission = document.createElement("p");
          commission.textContent =
            "Commission: " + record.currency + " " +
            Number(record.commission_amount).toLocaleString();

          const status = document.createElement("p");
          status.textContent = "Status: PAID";

          const date = document.createElement("p");
          date.textContent =
            "Payment Date: " +
            (record.paid_at
              ? new Date(record.paid_at).toLocaleString()
              : "Not recorded");

          const method = document.createElement("p");
          method.textContent =
            "Payment Method: " + (record.payment_method || "Not recorded");

          const reference = document.createElement("p");
          reference.textContent =
            "Payment Reference: " +
            (record.payment_reference || "Not recorded");

          historyCard.append(
            commission,
            status,
            date,
            method,
            reference
          );

          if (index >= 5) {
  historyCard.style.display = "none";
}

historyCards.push(historyCard);
historyList.appendChild(historyCard);

        });

        if (historyCards.length > 5) {

          const toggleButton = document.createElement("button");
          toggleButton.type = "button";
          toggleButton.textContent =
            "Show More (" + (historyCards.length - 5) + ")";

          let showingAll = false;

          toggleButton.addEventListener("click", function() {

            showingAll = !showingAll;

            historyCards.forEach(function(card, index) {
              if (index >= 5) {
                card.style.display = showingAll ? "" : "none";
              }
            });

            toggleButton.textContent =
              showingAll ? "Show Less" :
              "Show More (" + (historyCards.length - 5) + ")";

          });

          historyList.appendChild(toggleButton);
        }

      }

    }

    message.textContent =
      "Loaded " + records.length + " commission record(s).";

  } catch (error) {

    console.error("Commission loading error:", error);

    message.textContent =
      "Could not load commission records: " + error.message;

  }

}


// COMMISSION SEARCH AND FILTER EVENTS

const commissionSearchInput =
  document.getElementById("commissionSearchInput");

const commissionCurrencyFilter =
  document.getElementById("commissionCurrencyFilter");

if (commissionSearchInput) {
  commissionSearchInput.addEventListener("input", function() {
    loadAdminFreelanceCommissions();
  });
}

if (commissionCurrencyFilter) {
  commissionCurrencyFilter.addEventListener("change", function() {
    loadAdminFreelanceCommissions();
  });
}

// END COMMISSION SEARCH AND FILTER EVENTS

// REFRESH ADMIN COMMISSIONS BUTTON

const refreshAdminCommissionsButton =
  document.getElementById("refreshAdminCommissions");

if (refreshAdminCommissionsButton) {

  refreshAdminCommissionsButton.addEventListener(
    "click",
    loadAdminFreelanceCommissions
  );
}

// DOWNLOAD FREELANCE COMMISSION REPORT (CSV)

async function downloadCommissionReport() {

  const message = document.getElementById(
    "commissionDownloadMessage"
  );

  const button = document.getElementById(
    "downloadCommissionReport"
  );

  try {

    if (message) {
      message.textContent = "Preparing commission report...";
    }

    if (button) button.disabled = true;

    // CHECK ADMIN ACCOUNT

    const { data: userData, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
      throw new Error("Please log in as admin.");
    }

    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", userData.user.id)
        .single();

    if (profileError || !profile || profile.role !== "admin") {
      throw new Error("Admin access required.");
    }

    // FETCH ALL COMMISSION RECORDS

    const { data: records, error } = await supabaseClient
      .from("freelance_commissions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!records || records.length === 0) {
      throw new Error("There are no commission records to download.");
    }

    // PREPARE CSV DATA

    const headers = [
      "Project ID",
      "Proposal ID",
      "Employer ID",
      "Freelancer ID",
      "Project Amount",
      "Currency",
      "Commission Rate",
      "Commission Amount",
      "Freelancer Amount",
      "Payment Status",
      "Created Date",
      "Payment Date",
      "Payment Method",
      "Payment Reference"
    ];

    function csvValue(value) {

      let text = value === null || value === undefined
        ? ""
        : String(value);

      // Protect spreadsheet cells from formula execution.

      if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
      }

      return '"' + text.replace(/"/g, '""') + '"';

    }

    const rows = records.map(function(record) {

      return [
        record.project_id,
        record.proposal_id,
        record.employer_id,
        record.freelancer_id,
        record.project_amount,
        record.currency,
        record.commission_rate,
        record.commission_amount,
        record.freelancer_amount,
        record.status,
        record.created_at,
        record.paid_at,
        record.payment_method,
        record.payment_reference
      ];

    });

    const csvContent = [
      headers.map(csvValue).join(","),
      ...rows.map(function(row) {
        return row.map(csvValue).join(",");
      })
    ].join("\r\n");

    // CREATE AND DOWNLOAD CSV FILE

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const fileURL = URL.createObjectURL(blob);

    const downloadLink = document.createElement("a");

    downloadLink.href = fileURL;
    downloadLink.download =
      "kaamkhoj-commission-report-" +
      new Date().toISOString().slice(0, 10) +
      ".csv";

    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    URL.revokeObjectURL(fileURL);

    if (message) {
      message.textContent =
        "Commission report downloaded successfully! " +
        records.length + " record(s).";
    }

  } catch (error) {

    console.error("Commission report download error:", error);

    if (message) {
      message.textContent =
        "Download failed: " + error.message;
    }

    alert("Commission report download failed: " + error.message);

  } finally {

    if (button) button.disabled = false;

  }

}

// DOWNLOAD BUTTON EVENT

const downloadCommissionReportButton =
  document.getElementById("downloadCommissionReport");

if (downloadCommissionReportButton) {

  downloadCommissionReportButton.addEventListener(
    "click",
    downloadCommissionReport
  );

}

// END COMMISSION REPORT DOWNLOAD
// ADMIN FREELANCE FINANCIAL OVERVIEW

async function loadAdminFreelanceFinancialOverview() {

  const message = document.getElementById(
    "financialOverviewMessage"
  );

  if (message) {
    message.textContent = "Loading financial overview...";
  }

  try {

    // CHECK ADMIN ACCESS

    const { data: authData, error: authError } =
      await supabaseClient.auth.getUser();

    if (authError || !authData.user) {
      throw new Error("Please log in as admin.");
    }

    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .single();

    if (profileError || profile.role !== "admin") {
      throw new Error("Admin access required.");
    }

    // LOAD COMMISSION RECORDS

    const { data: commissions, error: commissionError } =
      await supabaseClient
        .from("freelance_commissions")
        .select("*");

    if (commissionError) {
      throw commissionError;
    }

    // LOAD COMPLETED PROJECTS

    const { data: completedProjects, error: projectError } =
      await supabaseClient
        .from("freelance_projects")
        .select("id")
        .eq("status", "completed");

    if (projectError) {
      throw projectError;
    }

    const records = commissions || [];

    const currencies = ["NPR", "USD", "PI"];

    // CALCULATE TOTALS BY CURRENCY

    const totals = {};

    currencies.forEach(function(currency) {

      const currencyRecords = records.filter(function(item) {
        return item.currency === currency;
      });

      totals[currency] = {
        total: 0,
        paid: 0,
        unpaid: 0
      };

      currencyRecords.forEach(function(item) {

        const amount = Number(item.commission_amount) || 0;

        totals[currency].total += amount;

        if (item.status === "paid") {
          totals[currency].paid += amount;
        } else {
          totals[currency].unpaid += amount;
        }

      });

    });

    function formatCurrencyTotals(type) {

      return currencies.map(function(currency) {

        return currency + " " +
          totals[currency][type].toFixed(2);

      }).join(" | ");

    }

    // UPDATE SUMMARY CARDS

    document.getElementById(
      "financialCompletedProjects"
    ).textContent = completedProjects.length;

    document.getElementById(
      "financialTotalCommission"
    ).textContent = formatCurrencyTotals("total");

    document.getElementById(
      "financialPaidCommission"
    ).textContent = formatCurrencyTotals("paid");

    document.getElementById(
      "financialUnpaidCommission"
    ).textContent = formatCurrencyTotals("unpaid");


    // CREATE A BAR CHART

    function createFinancialChart(containerId, items) {

      const container = document.getElementById(containerId);

      if (!container) return;

      container.innerHTML = "";

      const maximum = Math.max(
        ...items.map(function(item) {
          return item.value;
        }),
        1
      );

      items.forEach(function(item) {

        const wrapper = document.createElement("div");

        wrapper.style.display = "inline-flex";
        wrapper.style.flexDirection = "column";
        wrapper.style.alignItems = "center";
        wrapper.style.justifyContent = "flex-end";
        wrapper.style.width = "85px";
        wrapper.style.margin = "10px";
        wrapper.style.verticalAlign = "bottom";

        const value = document.createElement("strong");

        value.textContent = item.value.toFixed(2);
        value.style.fontSize = "12px";
        value.style.marginBottom = "6px";

        const track = document.createElement("div");

        track.style.width = "35px";
        track.style.height = "120px";
        track.style.background = "#e8edf5";
        track.style.borderRadius = "7px";
        track.style.display = "flex";
        track.style.alignItems = "flex-end";
        track.style.overflow = "hidden";

        const bar = document.createElement("div");

        bar.style.width = "100%";
        bar.style.height =
          Math.max((item.value / maximum) * 100, 2) + "%";

        bar.style.background = item.color;
        bar.style.borderRadius = "7px";

        track.appendChild(bar);

        const label = document.createElement("small");

        label.textContent = item.label;
        label.style.marginTop = "7px";
        label.style.textAlign = "center";

        wrapper.append(value, track, label);

        container.appendChild(wrapper);

      });

    }


    // CHART 1: COMMISSION BY CURRENCY

    createFinancialChart(
      "financialCurrencyChart",
      [
        {
          label: "NPR",
          value: totals.NPR.total,
          color: "#4285f4"
        },
        {
          label: "USD",
          value: totals.USD.total,
          color: "#20a464"
        },
        {
          label: "PI",
          value: totals.PI.total,
          color: "#f0a52b"
        }
      ]
    );


    // CHART 2: PAID VS UNPAID

    const paymentChart = document.getElementById(
      "financialPaymentChart"
    );

    if (paymentChart) {

      paymentChart.innerHTML = "";

      currencies.forEach(function(currency) {

        const heading = document.createElement("h4");

        heading.textContent = currency;
        paymentChart.appendChild(heading);

        const currencyItems = [
          {
            label: "Paid",
            value: totals[currency].paid,
            color: "#20a464"
          },
          {
            label: "Unpaid",
            value: totals[currency].unpaid,
            color: "#e09a25"
          }
        ];

        const maximum = Math.max(
          totals[currency].paid,
          totals[currency].unpaid,
          1
        );

        currencyItems.forEach(function(item) {

          const line = document.createElement("div");

          line.style.margin = "10px 0";

          const label = document.createElement("p");

          label.textContent =
            item.label + ": " + currency + " " +
            item.value.toFixed(2);

          const track = document.createElement("div");

          track.style.height = "13px";
          track.style.background = "#e8edf5";
          track.style.borderRadius = "8px";
          track.style.overflow = "hidden";

          const fill = document.createElement("div");

          fill.style.height = "100%";
          fill.style.width =
            (item.value / maximum) * 100 + "%";

          fill.style.background = item.color;

          track.appendChild(fill);
          line.append(label, track);

          paymentChart.appendChild(line);

        });

      });

    }


    // CHART 3: MONTHLY COMMISSION TRENDS

    const monthlyChart = document.getElementById(
      "financialMonthlyChart"
    );

    if (monthlyChart) {

      monthlyChart.innerHTML = "";

      const monthlyData = [];

      for (let i = 5; i >= 0; i--) {

        const date = new Date();

        date.setDate(1);
        date.setMonth(date.getMonth() - i);

        const year = date.getFullYear();
        const month = date.getMonth();

        const label = date.toLocaleString("en", {
          month: "short",
          year: "numeric"
        });

        const monthRecords = records.filter(function(item) {

          const created = new Date(item.created_at);

          return (
            created.getFullYear() === year &&
            created.getMonth() === month
          );

        });

        const monthTotals = {
          NPR: 0,
          USD: 0,
          PI: 0
        };

        monthRecords.forEach(function(item) {

          if (currencies.includes(item.currency)) {

            monthTotals[item.currency] +=
              Number(item.commission_amount) || 0;

          }

        });

        monthlyData.push({
          label: label,
          totals: monthTotals
        });

      }

      monthlyData.forEach(function(month) {

        const section = document.createElement("div");

        section.style.margin = "15px 0";
        section.style.padding = "10px";
        section.style.background = "#f4f6fb";
        section.style.borderRadius = "8px";

        const heading = document.createElement("strong");

        heading.textContent = month.label;

        section.appendChild(heading);

        currencies.forEach(function(currency) {

          const line = document.createElement("p");

          line.textContent =
            currency + ": " +
            month.totals[currency].toFixed(2);

          line.style.margin = "5px 0";

          section.appendChild(line);

        });

        monthlyChart.appendChild(section);

      });

    }

    if (message) {
      message.textContent =
        "Financial overview loaded successfully.";
    }

  } catch (error) {

    console.error(
      "Financial overview error:",
      error
    );

    if (message) {
      message.textContent =
        "Could not load financial overview: " +
        error.message;
    }

  }

}


// REFRESH FINANCIAL OVERVIEW BUTTON

const refreshFinancialButton = document.getElementById(
  "refreshFinancialOverview"
);

if (refreshFinancialButton) {

  refreshFinancialButton.addEventListener("click", function() {
    loadAdminFreelanceFinancialOverview();
  });

}

// END ADMIN FREELANCE FINANCIAL OVERVIEW
  // ========================================
// KAAMKHOJ ADMIN ACCESS VERIFICATION
// ========================================

async function kaamKhojIsAdminUser() {

  try {

    const {
      data: { user },
      error: userError
    } = await supabaseClient.auth.getUser();

    if (userError || !user) {
      return false;
    }

    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError || !profile) {
      console.error(
        "Admin verification failed:",
        profileError
      );

      return false;
    }

    return profile.role === "admin";

  } catch (error) {

    console.error(
      "Admin verification error:",
      error
    );

    return false;
  }
}

// ========================================
// END ADMIN ACCESS VERIFICATION
// ========================================

// ========================================
// CUSTOMER FEEDBACK SYSTEM
// ========================================

// SUBMIT CUSTOMER FEEDBACK

async function submitCustomerFeedback() {

  const ratingInput = document.getElementById("feedbackRating");
  const categoryInput = document.getElementById("feedbackCategory");
  const messageInput = document.getElementById("feedbackMessage");
  const statusMessage = document.getElementById("customerFeedbackMessage");

  if (!ratingInput || !categoryInput || !messageInput || !statusMessage) {
    return;
  }

  const message = messageInput.value.trim();
  const category = categoryInput.value;
  const ratingValue = ratingInput.value;

  if (message.length < 5) {
    statusMessage.textContent = "Please write at least 5 characters.";
    return;
  }

  if (message.length > 3000) {
    statusMessage.textContent = "Feedback cannot exceed 3000 characters.";
    return;
  }

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    statusMessage.textContent = "Please log in before submitting feedback.";
    return;
  }

  statusMessage.textContent = "Submitting feedback...";

  const feedbackData = {
    user_id: user.id,
    rating: ratingValue === "" ? null : Number(ratingValue),
    category: category,
    message: message
  };

  const { error } = await supabaseClient
    .from("customer_feedback")
    .insert([feedbackData]);

  if (error) {
    console.error("Feedback submission error:", error.message);
    statusMessage.textContent = "Could not submit feedback. Please try again.";
    return;
  }

  statusMessage.textContent = "Thank you! Your feedback was submitted successfully.";

  messageInput.value = "";
  ratingInput.value = "";

  await loadMyCustomerFeedback();
}


// LOAD MY PREVIOUS FEEDBACK

async function loadMyCustomerFeedback() {

  const list = document.getElementById("myFeedbackList");

  if (!list) return;

  list.textContent = "Loading your feedback...";

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    list.textContent = "Please log in to view your feedback.";
    return;
  }

  const { data, error } = await supabaseClient
    .from("customer_feedback")
    .select("id, rating, category, message, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Load feedback error:", error.message);
    list.textContent = "Could not load your feedback.";
    return;
  }

  if (!data || data.length === 0) {
    list.textContent = "You have not submitted any feedback yet.";
    return;
  }

  list.innerHTML = "";

  data.forEach(function(feedback) {

    const card = document.createElement("div");
    card.className = "job-card";

    const category = document.createElement("p");
    category.textContent = "Category: " + feedback.category;

    const rating = document.createElement("p");
    rating.textContent = feedback.rating
      ? "Rating: " + feedback.rating + "/5"
      : "Rating: Not provided";

    const message = document.createElement("p");
    message.textContent = feedback.message;

    const status = document.createElement("p");
    status.textContent = "Status: " + feedback.status;

    const date = document.createElement("small");
    date.textContent = new Date(feedback.created_at).toLocaleString();

    card.appendChild(category);
    card.appendChild(rating);
    card.appendChild(message);
    card.appendChild(status);
    card.appendChild(date);

    list.appendChild(card);

  });

}


// FEEDBACK BUTTON EVENTS

document.addEventListener("DOMContentLoaded", function() {

  const submitButton =
    document.getElementById("submitCustomerFeedback");

  const refreshButton =
    document.getElementById("refreshMyFeedback");

  if (submitButton) {
    submitButton.addEventListener("click", submitCustomerFeedback);
  }

  if (refreshButton) {
    refreshButton.addEventListener("click", loadMyCustomerFeedback);
  }

});
 
// ========================================
// END CUSTOMER FEEDBACK SYSTEM
// ========================================
// ========================================
// ADMIN CUSTOMER FEEDBACK MANAGEMENT
// ========================================

// LOAD ALL CUSTOMER FEEDBACK
async function loadAdminCustomerFeedback() {

  const list = document.getElementById("adminFeedbackList");
  const message = document.getElementById("adminFeedbackMessage");

  if (!list || !message) return;

  list.textContent = "Loading customer feedback...";
  message.textContent = "";

  const { data, error } = await supabaseClient
    .rpc("admin_get_customer_feedback");

  if (error) {
    console.error("Admin feedback loading error:", error.message);
    list.textContent = "Could not load customer feedback.";
    return;
  }

  const feedbackList = data || [];

  const total = document.getElementById("adminFeedbackTotal");
  const newCount = document.getElementById("adminFeedbackNew");
  const reviewingCount = document.getElementById("adminFeedbackReviewing");
  const resolvedCount = document.getElementById("adminFeedbackResolved");

  if (total) total.textContent = feedbackList.length;

  if (newCount) {
    newCount.textContent =
      feedbackList.filter(item => item.status === "new").length;
  }

  if (reviewingCount) {
    reviewingCount.textContent =
      feedbackList.filter(item => item.status === "reviewing").length;
  }

  if (resolvedCount) {
    resolvedCount.textContent =
      feedbackList.filter(item => item.status === "resolved").length;
  }

  const filter = document.getElementById("adminFeedbackFilter");
  const selectedStatus = filter ? filter.value : "all";

  const filteredFeedback = selectedStatus === "all"
    ? feedbackList
    : feedbackList.filter(item => item.status === selectedStatus);

  list.innerHTML = "";

  if (filteredFeedback.length === 0) {
    list.textContent = "No feedback found for this filter.";
    return;
  }

  filteredFeedback.forEach(function(feedback) {

    const card = document.createElement("div");
    card.className = "job-card";

    const user = document.createElement("p");
    user.textContent = "User ID: " + feedback.user_id;

    const category = document.createElement("p");
    category.textContent = "Category: " + feedback.category;

    const rating = document.createElement("p");
    rating.textContent = feedback.rating
      ? "Rating: " + feedback.rating + "/5"
      : "Rating: Not provided";

    const feedbackText = document.createElement("p");
    feedbackText.textContent = "Feedback: " + feedback.message;

    const date = document.createElement("small");
    date.textContent =
      "Submitted: " + new Date(feedback.created_at).toLocaleString();

    const statusLabel = document.createElement("label");
    statusLabel.textContent = "Feedback Status";

    const statusSelect = document.createElement("select");

    ["new", "reviewing", "resolved"].forEach(function(status) {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status.charAt(0).toUpperCase() + status.slice(1);
      if (feedback.status === status) {
        option.selected = true;
      }
      statusSelect.appendChild(option);
    });

    const notesLabel = document.createElement("label");
    notesLabel.textContent = "Private Admin Notes";

    const notesInput = document.createElement("textarea");
    notesInput.rows = 3;
    notesInput.maxLength = 3000;
    notesInput.placeholder = "Write private admin notes...";
    notesInput.value = feedback.admin_notes || "";

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Save Admin Review";

    saveButton.addEventListener("click", async function() {

      saveButton.disabled = true;
      saveButton.textContent = "Saving...";

      const { error: updateError } = await supabaseClient
        .from("customer_feedback")
        .update({
          status: statusSelect.value,
          admin_notes: notesInput.value.trim(),
          updated_at: new Date().toISOString()
        })
        .eq("id", feedback.id);

      if (updateError) {
        console.error("Admin feedback update error:", updateError.message);
        message.textContent = "Could not save feedback review.";
        saveButton.disabled = false;
        saveButton.textContent = "Save Admin Review";
        return;
      }

      message.textContent = "Feedback review saved successfully.";

      await loadAdminCustomerFeedback();
    });

    card.appendChild(user);
    card.appendChild(category);
    card.appendChild(rating);
    card.appendChild(feedbackText);
    card.appendChild(date);
    card.appendChild(statusLabel);
    card.appendChild(statusSelect);
    card.appendChild(notesLabel);
    card.appendChild(notesInput);
    card.appendChild(saveButton);

    list.appendChild(card);
  });
}

// ADMIN FEEDBACK BUTTON EVENTS
document.addEventListener("DOMContentLoaded", function() {

  const refreshButton =
    document.getElementById("refreshAdminFeedback");

  const filter =
    document.getElementById("adminFeedbackFilter");

  if (refreshButton) {
    refreshButton.addEventListener(
      "click",
      loadAdminCustomerFeedback
    );
  }

  if (filter) {
    filter.addEventListener(
      "change",
      loadAdminCustomerFeedback
    );
  }

});

// ========================================
// END ADMIN CUSTOMER FEEDBACK MANAGEMENT
// ========================================
