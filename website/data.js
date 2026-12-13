// All numbers come from the PS3 replication (output/tables/*.csv in the repository).
window.DATA = {
  classes: [
    { key: 'small',   name: 'Small banks',        short: 'Small',   color: '#0028A5' },
    { key: 'shadow',  name: 'Shadow banks',       short: 'Shadow',  color: '#5B7BD5' },
    { key: 'fintech', name: 'Fintech',            short: 'Fintech', color: '#9DB2EA' },
    { key: 'large',   name: 'Large banks',        short: 'Large',   color: '#8A94A6' },
    { key: 'interm',  name: 'Intermediate banks', short: 'Interm.', color: '#B3BBC8' },
    { key: 'cu',      name: 'Credit unions',      short: 'CU',      color: '#CDD3DC' }
  ],
  big4Color: '#C2502E',
  // Table 4 (OLS) and Table 5 Panel A (IV); coefficient on Big4 growth
  reg: {
    small:   { ols: -0.6591, olsSe: 0.0760, olsP: 2e-16,  r2: 0.295, iv: -0.8845, ivSe: 0.0784, ivP: 0,      pOls: -0.659, pIv: -0.884 },
    shadow:  { ols: -0.1298, olsSe: 0.0419, olsP: 0.0021, r2: 0.418, iv: -0.2593, ivSe: 0.0464, ivP: 4.5e-8, pOls: -0.130, pIv: -0.259 },
    fintech: { ols: -0.0474, olsSe: 0.0162, olsP: 0.0037, r2: 0.232, iv: -0.1219, ivSe: 0.0172, ivP: 7e-12,  pOls: -0.047, pIv: -0.122 },
    large:   { ols: -0.0398, olsSe: 0.0151, olsP: 0.0087, r2: 0.309, iv: -0.0786, ivSe: 0.0201, ivP: 1.1e-4, pOls: -0.040, pIv: -0.079 },
    interm:  { ols:  0.0015, olsSe: 0.0128, olsP: 0.905,  r2: 0.258, iv: -0.0031, ivSe: 0.0152, ivP: 0.839,  pOls:  0.002, pIv: -0.003 },
    cu:      { ols: -0.0097, olsSe: 0.0118, olsP: 0.412,  r2: 0.224, iv: -0.0133, ivSe: 0.0192, ivP: 0.487,  pOls: -0.010, pIv: -0.013 }
  },
  // total_lending_check.csv
  total: [
    { m: 'OLS', b: 0.0816, se: 0.1172, sum: -0.884 },
    { m: 'IV',  b: -0.4357, se: 0.1162, sum: -1.361 }
  ],
  // table_extension.csv
  ext: [
    { key: 'income', short: 'Income', name: 'Per-capita income', low: -0.7975, lowSe: 0.0696, high: -0.5031, highSe: 0.1059,
      int: 0.2183, intSe: 0.1010, intP: 0.031, bonf: 0.094, nLow: 1488, nHigh: 1491, vulnerable: 'low',
      lowLabel: 'Low income', highLabel: 'High income' },
    { key: 'subprime', short: 'Subprime', name: 'Subprime share', low: -0.5101, lowSe: 0.0907, high: -0.8312, highSe: 0.0699,
      int: -0.2354, intSe: 0.1101, intP: 0.033, bonf: 0.099, nLow: 1492, nHigh: 1489, vulnerable: 'high',
      lowLabel: 'Low subprime', highLabel: 'High subprime' },
    { key: 'hhi', short: 'HHI (n.s.)', name: 'Deposit-market HHI', low: -0.7173, lowSe: 0.1027, high: -0.6542, highSe: 0.0890,
      int: 0.0671, intSe: 0.0961, intP: 0.485, bonf: 1.0, nLow: 1489, nHigh: 1490, vulnerable: null,
      lowLabel: 'Low HHI', highLabel: 'High HHI' }
  ],
  baseline: -0.6591,
  // fig1_aggregate_shares.csv
  shares: {
    years: [2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015],
    series: [
      { key: 'big4',    name: 'Big4',               v: [32.93, 28.2, 27.72, 25.54, 23.51, 21.79, 13.04, 12.02] },
      { key: 'small',   name: 'Small banks',        v: [16.38, 19.49, 19.33, 18.95, 19.38, 19.74, 20.66, 18.97] },
      { key: 'shadow',  name: 'Shadow banks',       v: [20.1, 21.59, 23.08, 23.71, 25.6, 27.78, 35.92, 36.89] },
      { key: 'fintech', name: 'Fintech',            v: [1.25, 2.0, 2.99, 3.65, 5.53, 7.11, 8.39, 9.52] },
      { key: 'large',   name: 'Large banks',        v: [12.73, 14.62, 13.8, 15.45, 12.54, 11.71, 9.3, 8.57] },
      { key: 'interm',  name: 'Intermediate banks', v: [10.51, 7.44, 6.73, 5.7, 5.98, 4.35, 4.76, 5.59] },
      { key: 'cu',      name: 'Credit unions',      v: [6.1, 6.66, 6.34, 7.02, 7.45, 7.53, 7.93, 8.44] }
    ]
  },
  questions: [
    {
      topic: 'Interpretation',
      points: 8,
      intro: 'Consider the OLS estimate for small banks in the regression table: \\(\\hat\\phi = -0.659\\) (SE 0.076), estimated on 2,983 counties with state fixed effects and controls. Assume for this question that the conditional mean zero assumption (A2) holds.',
      parts: [
        ['3', 'Interpret the sign and magnitude of \\(\\hat\\phi\\). What change in small-bank lending is associated with a 20 pp larger Big4 retreat?'],
        ['3', 'Is the effect statistically significant at the 5% level? Is it economically significant? (Average small-bank growth is 1.5 pp; the standard deviation of Big4 growth is 8.6 pp.)'],
        ['2', '<u>True</u>, <u>False</u> or <u>Uncertain</u>, with a brief explanation: “The R² of the small-bank regression is only 0.295, so the coefficient on Big4 growth must be biased.”']
      ],
      solution: [
        'Both variables are growth in pp of the county’s 2008 originations, so \\(\\hat\\phi\\) reads as “loans per loan”. A Big4 retreat is <em>negative</em> Big4 growth, so the negative coefficient means small banks grow where the Big4 retreat: for every lost Big4 loan, small banks originate about 0.66 more. A 20 pp larger retreat: (−20) × (−0.659) = <b>+13.2 pp</b> of the 2008 county market.',
        't = 0.659 / 0.076 ≈ 8.7 > 1.96, 95% CI ≈ [−0.81, −0.51] — <b>statistically significant</b>. Economically, a one-SD larger retreat (8.6 pp) is associated with ≈ 5.7 pp more small-bank growth, almost four times the average small-bank growth of 1.5 pp — <b>large</b>.',
        '<b>False.</b> R² measures how much of the variation in small-bank growth the model explains; it says nothing about whether E(ε|X) = 0. A low R² is fully compatible with an unbiased \\(\\hat\\phi\\) (and bias is possible with a high R²). A low R² mainly means a larger residual variance and thus less precise estimates.'
      ]
    },
    {
      topic: 'Identification',
      points: 10,
      intro: 'You worry that OLS is biased and look at the IV estimates, which use the Big4’s 2008 share of county originations as instrument for Big4 growth (first-stage F = 2,670).',
      parts: [
        ['4', 'Suppose unobserved local economic strength <i>w</i> raises small-bank growth and is positively correlated with Big4 growth. Use the omitted variable bias formula to sign the bias of the OLS \\(\\hat\\phi\\). Is OLS biased toward or away from zero?'],
        ['3', 'A classmate says: “With F = 2,670 the instrument is clearly valid.” Do you agree? Name the two IV requirements and say which one the F-statistic speaks to.'],
        ['3', 'The IV coefficients of all non-Big4 lenders sum to −1.36, and regressing <em>total</em> county lending growth on instrumented Big4 growth gives −0.436 (SE 0.116). Why is this evidence against the exclusion restriction? In which direction would the IV estimate for small banks be biased?']
      ],
      solution: [
        '\\(E(\\hat\\phi) = \\phi + \\gamma\\,\\delta\\), where γ > 0 is the effect of <i>w</i> on small-bank growth and δ > 0 the coefficient from regressing <i>w</i> on Big4 growth. γ·δ > 0: <b>upward bias</b>. Since φ < 0, the estimate is pushed <b>toward zero</b> — OLS understates substitution. This is the authors’ argument for IV > OLS in absolute value.',
        '<b>Disagree.</b> IV needs (1) <b>relevance</b>: Cov(Z, X) ≠ 0, and (2) <b>exogeneity / exclusion</b>: Cov(Z, ε) = 0 — the 2008 share affects small-bank growth only through the Big4 retreat. The F-statistic only tests relevance (F ≫ 10, no weak-instrument problem). Exogeneity cannot be tested with the first stage; it must be argued.',
        'Because all growth rates share the same denominator, the lender-class responses add up to the response of total lending. Under pure substitution, lost Big4 loans can at most be fully replaced, so a Big4 retreat cannot <em>raise</em> total lending. A coefficient of −0.436 says total lending rises by 4.4 pp per 10 pp of instrumented retreat. Most plausibly, counties with a high 2008 Big4 share (larger, richer, urban) also had a stronger demand recovery: the instrument affects lending through demand, not only through the Big4 retreat. Demand raises small-bank growth and is linked to a larger predicted retreat (more negative Big4 growth), so the IV \\(\\hat\\phi\\) is biased <b>away from zero</b> (too negative) — consistent with 136% “replacement”.'
      ]
    },
    {
      topic: 'Specification',
      points: 10,
      intro: 'Our extension estimates the pooled model \\(\\text{Growth}^{Small}_c = \\beta_1 \\text{Growth}^{Big4}_c + \\beta_2 \\text{High}_c + \\beta_3 (\\text{Growth}^{Big4}_c \\times \\text{High}_c) + \\Gamma\\prime X_c + \\zeta_{s(c)} + \\varepsilon_c\\), where High = 1 for counties above the median of a 2008 characteristic. For income, \\(\\hat\\beta_3 = +0.218\\) (p = 0.031); for the subprime share, \\(\\hat\\beta_3 = -0.235\\) (p = 0.033).',
      parts: [
        ['3', 'Interpret both interaction coefficients. Why do they have opposite signs but the same economic message?'],
        ['3', 'Estimating the model separately for low- and high-income counties gives slopes of −0.798 and −0.503, a gap of 0.295 rather than 0.218. Why can the two approaches differ? We run three such tests and apply a Bonferroni correction (adjusted p = 0.094 and 0.099). What do you conclude at the 5% level, and is Bonferroni too strict here?'],
        ['4', 'A friend proposes a new instrument: each county’s distance to the nearest Big4 branch in 2008. Discuss whether it satisfies the two IV requirements. Does it solve the problem you found in Question 2(c)?']
      ],
      solution: [
        'β₃ shifts the slope for high counties. Income: the slope is −0.218 less negative in high-income counties — <b>weaker</b> substitution where incomes are high. Subprime: the slope is 0.235 more negative in high-subprime counties — <b>stronger</b> substitution. The signs differ because the two variables move in opposite directions with economic vulnerability (ρ = −0.51): low-income and high-subprime counties overlap. Both say small banks replace more where borrowers are more vulnerable.',
        'Separate regressions let <em>all</em> coefficients (controls, state fixed effects) differ by group; the pooled model forces them to be equal and lets only the intercept and the Big4 slope differ — so the gaps need not coincide. Bonferroni (p × 3) controls the probability of at least one false positive across the three tests. Adjusted p-values of 0.094 and 0.099: <b>not significant at 5%, only at 10%</b>. Because income and subprime share are strongly correlated, the tests are not independent, so Bonferroni is <b>conservative</b> — the true family-wise error rate is below 5%.',
        '<b>Relevance</b> is plausible and testable: counties closer to a Big4 branch likely had more Big4 lending and more room to retreat (check the first-stage F). <b>Exogeneity is doubtful</b>: Big4 branches are located in larger, richer, urban counties — the same counties with stronger demand recovery after 2008. Distance would correlate with the omitted demand term, so it suffers from the <b>same exclusion problem</b> as the 2008 share and would not fix the bias from 2(c). A better design needs variation in the Big4 retreat unrelated to local demand (e.g. bank-level regulatory shocks interacted with county exposure, with pre-trend checks).'
      ]
    }
  ]
};
