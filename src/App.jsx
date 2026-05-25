import { useState } from "react";
import "./App.css";

function App() {
  const [page, setPage] = useState("home");

  const [income, setIncome] = useState("");
  const [creditHistory, setCreditHistory] = useState("");
  const [missedPayments, setMissedPayments] = useState("");
  const [paymentRecency, setPaymentRecency] = useState("none");
  const [productPrice, setProductPrice] = useState(10000);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  function checkEligibility() {
    const monthlyIncome = Number(income);
    const creditMonths = Number(creditHistory);
    const missed = Number(missedPayments);
    const productCost = Number(productPrice);

    if (
      monthlyIncome <= 0 ||
      creditMonths < 0 ||
      missed < 0 ||
      productCost <= 0
    ) {
      alert("Please enter valid details.");
      return;
    }

    setLoading(true);
    setResult(null);

    const baseLimit = monthlyIncome * 0.3;

    let riskMultiplier = 1;
    if (missed === 0) riskMultiplier = 1;
    else if (missed <= 2) riskMultiplier = 0.8;
    else riskMultiplier = 0.5;

    let recencyPenalty = 1;
    if (paymentRecency === "2years") recencyPenalty = 0.9;
    else if (paymentRecency === "12months") recencyPenalty = 0.7;
    else if (paymentRecency === "6months") recencyPenalty = 0.5;
    else if (paymentRecency === "3months") recencyPenalty = 0.3;

    const eligibleLimit = baseLimit * riskMultiplier * recencyPenalty;

    let decision = "NOT ELIGIBLE YET";
    let partialLimit = 0;

    if (productCost <= eligibleLimit) {
      decision = "APPROVED";
      partialLimit = productCost;
    } else if (eligibleLimit >= productCost * 0.5) {
      decision = "PARTIALLY APPROVED";
      partialLimit = eligibleLimit;
    }

    let riskGrade = "D";

    if (missed === 0 && creditMonths >= 12 && paymentRecency === "none") {
      riskGrade = "A";
    } else if (
      missed <= 1 &&
      creditMonths >= 6 &&
      paymentRecency !== "3months"
    ) {
      riskGrade = "B";
    } else if (missed <= 3) {
      riskGrade = "C";
    }

    const affordabilityRatio = (productCost / monthlyIncome) * 100;

    let affordability = "Safe";
    if (affordabilityRatio > 30) affordability = "Risky";
    else if (affordabilityRatio > 20) affordability = "Moderate";

    let creditScore = 750;
    creditScore -= missed * 50;

    if (paymentRecency === "2years") creditScore -= 20;
    else if (paymentRecency === "12months") creditScore -= 40;
    else if (paymentRecency === "6months") creditScore -= 80;
    else if (paymentRecency === "3months") creditScore -= 120;

    creditScore += creditMonths * 2;

    if (creditScore > 900) creditScore = 900;
    if (creditScore < 300) creditScore = 300;

    let scoreCategory = "Moderate";
    let scoreClass = "moderate-score";

    if (creditScore >= 750) {
      scoreCategory = "High";
      scoreClass = "high-score";
    } else if (creditScore < 600) {
      scoreCategory = "Low";
      scoreClass = "low-score";
    }

    let riskPercent = 20;
    riskPercent += missed * 10;

    if (paymentRecency === "2years") riskPercent += 10;
    else if (paymentRecency === "12months") riskPercent += 25;
    else if (paymentRecency === "6months") riskPercent += 40;
    else if (paymentRecency === "3months") riskPercent += 55;

    if (affordability === "Moderate") riskPercent += 10;
    else if (affordability === "Risky") riskPercent += 20;

    if (riskPercent > 95) riskPercent = 95;

    let customerCategory = "High Risk Customer";
    if (riskPercent <= 30) customerCategory = "Prime Customer";
    else if (riskPercent <= 50) customerCategory = "Good Customer";
    else if (riskPercent <= 75) customerCategory = "Moderate Risk Customer";

    const emiOptions = [3, 6, 9, 12].map((months) => {
      const interestRate = 0.12;
      const totalWithInterest = productCost + productCost * interestRate;
      const emiWithInterest = totalWithInterest / months;
      const noCostEmi = productCost / months;
      const extraCostPerMonth = emiWithInterest - noCostEmi;

      return {
        months,
        emiWithInterest: emiWithInterest.toFixed(0),
        noCostEmi: noCostEmi.toFixed(0),
        totalAmount: totalWithInterest.toFixed(0),
        extraCostPerMonth: extraCostPerMonth.toFixed(0),
      };
    });

    const partialEmiOptions = [6, 9, 12].map((months) => ({
      months,
      emi: (partialLimit / months).toFixed(0),
    }));

    let recommendation = "";

    if (decision === "APPROVED") {
      recommendation =
        "Customer is eligible for full BNPL approval with current financial profile.";
    } else if (decision === "PARTIALLY APPROVED") {
      recommendation =
        "Customer is not eligible for the full product price, but can receive partial BNPL approval within the safe limit.";
    } else {
      recommendation =
        "Customer is not eligible right now. To qualify in future, they should maintain clean repayment behavior and choose a lower product value.";
    }

    let futureEligibility = "";

    if (missed === 0) {
      futureEligibility = "Customer is already suitable for EMI-based BNPL.";
    } else if (missed <= 2 && paymentRecency === "2years") {
      futureEligibility =
        "Customer may become fully eligible soon if they maintain clean repayments for the next 3 months.";
    } else if (missed <= 2 && paymentRecency === "12months") {
      futureEligibility =
        "Customer may become eligible after 3–6 months of clean repayment history.";
    } else if (missed <= 3 && paymentRecency === "6months") {
      futureEligibility =
        "Customer may become eligible after 6–9 months of regular repayment behavior.";
    } else if (paymentRecency === "3months") {
      futureEligibility =
        "Customer should maintain at least 9–12 months of clean repayment history before applying again.";
    } else {
      futureEligibility =
        "Customer may need 12+ months of clean repayment history and a lower product value to become eligible.";
    }

    const suggestions = [];

    if (decision === "PARTIALLY APPROVED") {
      suggestions.push(
        `Customer can get BNPL up to ₹${eligibleLimit.toFixed(0)} currently.`
      );
      suggestions.push("Choose a lower-priced product within the eligible limit.");
      suggestions.push("Select 9 or 12 months EMI to reduce monthly burden.");
    }

    if (decision === "NOT ELIGIBLE YET") {
      suggestions.push("Maintain 6 months of clean repayment history.");
      suggestions.push("Avoid new missed payments for the next few months.");
      suggestions.push("Improve income-to-product affordability ratio.");

      const suggestedProduct = Math.floor(eligibleLimit / 5000) * 5000;

      suggestions.push(
        `Customer may qualify for products around ₹${suggestedProduct.toLocaleString()} instead of ₹${productCost.toLocaleString()}.`
      );
    }

    if (paymentRecency === "3months" || paymentRecency === "6months") {
      suggestions.push(
        "Recent missed payment has high impact. Risk will reduce if payments are regular for the next 6–12 months."
      );
    }

    if (creditScore < 600) {
      suggestions.push("Credit score is low. Improve repayment consistency.");
    }

    const insights = [];

    if (creditMonths >= 12) insights.push("Strong credit history detected");
    if (missed === 0) insights.push("Excellent repayment behavior");
    if (paymentRecency === "2years")
      insights.push("Older missed payment has lower risk impact");
    if (paymentRecency === "6months")
      insights.push("Recent missed payment within 6 months increases risk");
    if (paymentRecency === "3months")
      insights.push("Very recent missed payment detected");
    if (affordability === "Safe") insights.push("Affordable purchase level");
    if (affordability === "Risky")
      insights.push("Purchase value is high compared to income");

    setTimeout(() => {
      setResult({
        eligibleLimit: eligibleLimit.toFixed(0),
        partialLimit: partialLimit.toFixed(0),
        decision,
        riskGrade,
        affordability,
        affordabilityRatio: affordabilityRatio.toFixed(1),
        creditScore,
        scoreCategory,
        scoreClass,
        riskPercent,
        customerCategory,
        recommendation,
        futureEligibility,
        suggestions,
        insights,
        emiOptions,
        partialEmiOptions,
      });

      setLoading(false);
      setPage("checker");
    }, 800);
  }

  function resetForm() {
    setIncome("");
    setCreditHistory("");
    setMissedPayments("");
    setPaymentRecency("none");
    setProductPrice(10000);
    setResult(null);
    setLoading(false);
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h2>BNPL Simulator</h2>

        <div className="nav-links">
          <button
            className={page === "home" ? "active-nav" : ""}
            onClick={() => setPage("home")}
          >
            Home
          </button>

          <button
            className={page === "checker" ? "active-nav" : ""}
            onClick={() => setPage("checker")}
          >
            Eligibility
          </button>

          <button
            className={page === "emi" ? "active-nav" : ""}
            onClick={() => setPage("emi")}
          >
            EMI
          </button>

          <button
            className={page === "insights" ? "active-nav" : ""}
            onClick={() => setPage("insights")}
          >
            Insights
          </button>

          <button
            className={page === "about" ? "active-nav" : ""}
            onClick={() => setPage("about")}
          >
            About
          </button>
        </div>
      </nav>

      {page === "home" && (
        <main className="home-page">
          <section className="hero-card">
            <p className="tag">FinTech POC</p>
            <h1>BNPL Eligibility Simulator</h1>
            <p>
              A fintech dashboard that checks BNPL eligibility using income,
              credit history, missed payment recency, affordability and EMI
              comparison.
            </p>

            <button onClick={() => setPage("checker")}>Start Checking</button>
          </section>

          <section className="feature-grid">
            <div>
              <h3>Risk Analysis</h3>
              <p>Uses missed payment count and recency-based weightage.</p>
            </div>

            <div>
              <h3>Partial Approval</h3>
              <p>Suggests safe BNPL limits instead of direct rejection.</p>
            </div>

            <div>
              <h3>Future EMI Guidance</h3>
              <p>Shows when risky customers can become eligible again.</p>
            </div>
          </section>
        </main>
      )}

      {page === "checker" && (
        <main className="container">
          <section className="form-card">
            <p className="tag">Eligibility Checker</p>

            <h1>Customer Details</h1>

            <p className="subtitle">
              Enter financial details to generate BNPL eligibility analysis.
            </p>

            <label>Monthly Income</label>
            <input
              type="number"
              placeholder="Example: 50000"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
            />

            <label>Credit History</label>
            <input
              type="number"
              placeholder="In months"
              value={creditHistory}
              onChange={(e) => setCreditHistory(e.target.value)}
            />

            <label>Missed Payment History</label>
            <input
              type="number"
              placeholder="Number of missed payments"
              value={missedPayments}
              onChange={(e) => setMissedPayments(e.target.value)}
            />

            <label>Latest Missed Payment</label>
            <select
              value={paymentRecency}
              onChange={(e) => setPaymentRecency(e.target.value)}
            >
              <option value="none">No missed payments</option>
              <option value="2years">More than 2 years ago</option>
              <option value="12months">Within last 12 months</option>
              <option value="6months">Within last 6 months</option>
              <option value="3months">Within last 3 months</option>
            </select>

            <label>Product Price</label>

            <div className="price-slider-box">
              <input
                type="range"
                min="10000"
                max="100000"
                step="5000"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
                className="slider"
              />

              <div className="price-display">
                ₹{Number(productPrice).toLocaleString()}
              </div>
            </div>

            <button onClick={checkEligibility}>Check Eligibility</button>

            <button className="reset-btn" onClick={resetForm}>
              Reset
            </button>
          </section>

          {loading && (
            <section className="result-card empty-card">
              <h2>Analyzing Customer Profile...</h2>
              <div className="loader"></div>
              <p>Please wait while we calculate eligibility.</p>
            </section>
          )}

          {!loading && result && (
            <section className="result-card">
              <h2
                className={
                  result.decision === "APPROVED"
                    ? "approved"
                    : result.decision === "PARTIALLY APPROVED"
                    ? "partial"
                    : "rejected"
                }
              >
                {result.decision}
              </h2>

              <p className="category">{result.customerCategory}</p>

              <div className="summary-grid">
                <div>
                  <span>Eligible Limit</span>
                  <strong>₹{result.eligibleLimit}</strong>
                </div>

                <div>
                  <span>Risk Grade</span>
                  <strong>{result.riskGrade}</strong>
                </div>

                <div>
                  <span>Affordability</span>
                  <strong>{result.affordability}</strong>
                </div>

                <div>
                  <span>Price / Income</span>
                  <strong>{result.affordabilityRatio}%</strong>
                </div>
              </div>

              <div className="note">
                <strong>Recommendation:</strong>
                <p>{result.recommendation}</p>
              </div>

              <div className="suggestion-box">
                <h3>Future EMI Eligibility</h3>
                <p>{result.futureEligibility}</p>
              </div>
            </section>
          )}

          {!loading && !result && (
            <section className="result-card empty-card">
              <h2>Result Preview</h2>
              <p>Enter customer details to generate eligibility analysis.</p>
            </section>
          )}
        </main>
      )}

      {page === "emi" && (
        <main className="single-page-card">
          <h1>EMI Comparison</h1>

          {!result ? (
            <p>Please complete eligibility check first.</p>
          ) : (
            <>
              <div className="emi-list">
                {result.emiOptions.map((item) => (
                  <div className="emi-card" key={item.months}>
                    <h4>{item.months} Months</h4>
                    <p>Interest EMI: ₹{item.emiWithInterest}</p>
                    <small>No Cost EMI: ₹{item.noCostEmi}</small>
                    <br />
                    <small>Extra Cost: ₹{item.extraCostPerMonth}/month</small>
                  </div>
                ))}
              </div>

              {result.decision === "PARTIALLY APPROVED" && (
                <div className="partial-box">
                  <h3>Partial Approval Plan</h3>
                  <p>
                    Customer can currently get BNPL up to{" "}
                    <strong>₹{result.partialLimit}</strong>.
                  </p>

                  {result.partialEmiOptions.map((item) => (
                    <p key={item.months}>
                      {item.months} months EMI: ₹{item.emi}/month
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      )}

      {page === "insights" && (
        <main className="single-page-card">
          <h1>Risk Insights</h1>

          {!result ? (
            <p>Please complete eligibility check first.</p>
          ) : (
            <>
              <div className="credit-score-card">
                <h3>Credit Score</h3>

                <div className={`score-circle ${result.scoreClass}`}>
                  {result.creditScore}
                </div>

                <p>
                  Score Category:{" "}
                  <span className={result.scoreClass}>
                    {result.scoreCategory}
                  </span>
                </p>

                <div className="risk-bar">
                  <div
                    className="risk-fill"
                    style={{ width: `${result.riskPercent}%` }}
                  ></div>
                </div>

                <p>Risk Level: {result.riskPercent}%</p>
              </div>

              <div className="insights-box">
                <h3>Eligibility Insights</h3>
                {result.insights.map((item, index) => (
                  <p key={index}>✔ {item}</p>
                ))}
              </div>

              <div className="suggestion-box">
                <h3>Future EMI Suggestions</h3>
                {result.suggestions.length > 0 ? (
                  result.suggestions.map((item, index) => (
                    <p key={index}>➤ {item}</p>
                  ))
                ) : (
                  <p>Customer profile is healthy for BNPL usage.</p>
                )}

                <h3>Future EMI Eligibility Timeline</h3>
                <p>{result.futureEligibility}</p>
              </div>
            </>
          )}
        </main>
      )}

      {page === "about" && (
        <main className="single-page-card">
          <h1>About Project</h1>

          <p>
            This React-based BNPL simulator focuses on explainable financial
            decision-making. It does not only approve or reject customers; it
            also provides partial approval, risk insights and future EMI
            suggestions.
          </p>

          <div className="about-grid">
            <div>
              <h3>Tech Stack</h3>
              <p>React.js, JavaScript, CSS, Vite</p>
            </div>

            <div>
              <h3>Core Features</h3>
              <p>
                Eligibility limit, partial approval, risk score, EMI comparison
                and future suggestions.
              </p>
            </div>

            <div>
              <h3>Future Scope</h3>
              <p>
                Real credit bureau APIs, ML-based risk prediction, login system
                and payment tracking dashboard.
              </p>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

export default App;