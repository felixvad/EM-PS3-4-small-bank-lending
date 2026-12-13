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
      lowLabel: 'Few subprime', highLabel: 'Many subprime' },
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
  lenders: [
    { key: 'big4', name: 'Big4', def: 'The four largest US banks: Bank of America, Citigroup, JPMorgan Chase, Wells Fargo.' },
    { key: 'large', name: 'Large banks', def: 'Other banks with $50 billion to $1 trillion in assets.' },
    { key: 'interm', name: 'Intermediate banks', def: 'Banks with $10 to $50 billion in assets.' },
    { key: 'small', name: 'Small banks', def: 'Banks with less than $10 billion in assets, mostly local and regional banks.' },
    { key: 'cu', name: 'Credit unions', def: 'Non-profit lenders owned by their members.' },
    { key: 'shadow', name: 'Shadow banks', def: 'Mortgage companies that lend but do not take deposits.' },
    { key: 'fintech', name: 'Fintech', def: 'Non-bank lenders where almost the whole application happens online.' }
  ],
  questions: [
    {
      topic: 'Interpretation',
      points: 8,
      intro: 'Look at the OLS estimate for small banks in the regression table: \\(\\hat\\phi = -0.659\\) (SE 0.076), estimated on 2,983 counties with state fixed effects and controls. For this question, assume that the conditional mean zero assumption (A2) holds.',
      parts: [
        ['3', 'Interpret the sign and size of \\(\\hat\\phi\\). What change in small-bank lending goes with a Big4 retreat that is 20 pp larger?'],
        ['3', 'Is the effect statistically significant at the 5% level? Is it economically significant? (Average small-bank growth is 1.5 pp. The standard deviation of Big4 growth is 8.6 pp.)'],
        ['2', '<u>True</u>, <u>False</u> or <u>Uncertain</u>? Explain briefly: “The R² of the small-bank regression is only 0.295, so the coefficient on Big4 growth must be biased.”']
      ],
      solution: [
        'Both variables are measured in pp of the county’s 2008 mortgages, so \\(\\hat\\phi\\) is in “loans per loan”. A Big4 retreat is <em>negative</em> Big4 growth. The negative sign therefore means small banks grew where the Big4 retreated: about 0.66 extra small-bank loans per lost Big4 loan. For a 20 pp larger retreat: (−20) × (−0.659) = <b>+13.2 pp</b> of the county’s 2008 market.',
        't = 0.659 / 0.076 ≈ 8.7, far above 1.96. The 95% interval is about [−0.81, −0.51] and excludes zero, so the effect is <b>statistically significant</b>. A Big4 retreat one standard deviation (8.6 pp) larger goes with about 5.7 pp more small-bank growth, almost four times the average small-bank growth of 1.5 pp. The effect is <b>economically large</b>.',
        '<b>False.</b> R² tells us how much of the variation in small-bank growth the model explains. It says nothing about whether E(ε|X) = 0. A low R² is compatible with an unbiased \\(\\hat\\phi\\), and a high R² does not rule out bias. A low R² mainly means a larger error variance and therefore less precise estimates.'
      ]
    },
    {
      topic: 'Identification',
      points: 10,
      intro: 'You worry that OLS is biased and turn to the IV estimates. They use the Big4 share of county mortgages in 2008 as the instrument for Big4 growth. The first-stage F-statistic is 2,670.',
      parts: [
        ['4', 'Suppose unobserved local economic strength <i>w</i> raises small-bank growth and is positively correlated with Big4 growth. Use the omitted variable bias formula to sign the bias of the OLS \\(\\hat\\phi\\). Is the estimate biased toward or away from zero?'],
        ['3', 'A classmate says: “With F = 2,670 the instrument is clearly valid.” Do you agree? Name the two IV requirements and say which one the F-statistic tests.'],
        ['3', 'In the IV, the coefficients of all non-Big4 lenders add up to −1.36. Regressing <em>total</em> county lending growth on instrumented Big4 growth gives −0.436 (SE 0.116). Why is this evidence against the exclusion restriction? In which direction would the IV estimate for small banks be biased?']
      ],
      solution: [
        '\\(E(\\hat\\phi) = \\phi + \\gamma\\,\\delta\\). Here γ > 0 is the effect of <i>w</i> on small-bank growth, and δ > 0 is the coefficient from regressing <i>w</i> on Big4 growth. So γδ > 0 and the bias is <b>upward</b>. Since φ < 0, an upward bias pulls the estimate <b>toward zero</b>: OLS understates replacement. This is the authors’ argument for why their IV estimate is larger in absolute value.',
        '<b>No.</b> A valid instrument needs (1) <b>relevance</b>, Cov(Z, X) ≠ 0, and (2) <b>exogeneity</b>, Cov(Z, ε) = 0, which includes the exclusion restriction: the 2008 share may affect small-bank growth only through the Big4 retreat. The F-statistic only tests relevance. F is far above 10, so the instrument is not weak. Exogeneity cannot be tested with the first stage and has to be argued.',
        'All growth rates have the same denominator, so the responses of the lender types add up to the response of total lending. If other lenders only replace lost Big4 loans, a Big4 retreat cannot <em>raise</em> total lending. A coefficient of −0.436 means total lending rises by 4.4 pp for every 10 pp of instrumented retreat. A likely reason is that counties with a high Big4 share in 2008 (large, urban) also saw housing demand recover faster. The instrument then affects lending through demand as well, which violates the exclusion restriction. Stronger demand raises small-bank growth and comes with a larger predicted retreat (more negative Big4 growth), so the IV \\(\\hat\\phi\\) is biased <b>away from zero</b>. This fits the 136% “replacement”.'
      ]
    },
    {
      topic: 'Specification',
      points: 10,
      intro: 'Our extension estimates one regression on all counties: \\(\\text{Growth}^{Small}_c = \\beta_1 \\text{Growth}^{Big4}_c + \\beta_2 \\text{High}_c + \\beta_3 (\\text{Growth}^{Big4}_c \\times \\text{High}_c) + \\Gamma\' X_c + \\zeta_{s(c)} + \\varepsilon_c\\). High = 1 for counties above the median of a 2008 characteristic. For income, \\(\\hat\\beta_3 = +0.218\\) (SE 0.101). For the subprime share, \\(\\hat\\beta_3 = -0.235\\) (SE 0.110).',
      parts: [
        ['3', 'Interpret both interaction coefficients. Why do they have opposite signs but lead to the same economic conclusion?'],
        ['3', 'Test at the 5% level whether the small-bank response differs between high- and low-income counties. Separate regressions for the two groups give slopes of −0.798 and −0.503, a gap of 0.295 instead of 0.218. Why can the two approaches give different answers?'],
        ['4', 'A friend suggests a new instrument: each county’s distance to the nearest Big4 branch in 2008. Does it meet the two IV requirements? Would it solve the problem from Question 2(c)?']
      ],
      solution: [
        'β₃ is the change in the slope for high counties. Income: in high-income counties the slope is 0.218 less negative, so replacement is <b>weaker</b>. Subprime: in high-subprime counties the slope is 0.235 more negative, so replacement is <b>stronger</b>. The signs differ because the two variables measure economic weakness in opposite directions: a weak county has low income and a high subprime share (correlation −0.51). Both results say small banks replaced more in economically weaker counties.',
        't = 0.218 / 0.101 ≈ 2.16 > 1.96, so we reject H₀: β₃ = 0 at the 5% level (p = 0.031). In the separate regressions, <em>all</em> coefficients can differ between the groups, including the controls and the state fixed effects. The combined regression forces those to be the same and lets only the intercept and the Big4 slope differ. The two gaps therefore do not have to match.',
        '<b>Relevance</b> is plausible and can be checked with the first stage: counties closer to a Big4 branch probably had more Big4 lending and more room for a retreat. <b>Exogeneity is doubtful.</b> Big4 branches are concentrated in large, urban counties, the same counties where demand recovered faster. Distance would then be correlated with the omitted demand term and would have the <b>same exclusion problem</b> as the 2008 share, so it would not fix the bias from 2(c). A better instrument would have to move the Big4 retreat for reasons unrelated to local demand.'
      ]
    }
  ]
};
