"""
04_extension.py
Extension: does the small-bank substitution coefficient differ across local markets?

For each 2008 county characteristic (deposit-market HHI, per capita income, subprime
share) counties are split at the median of the estimation sample (High = 1 above the
median). We estimate
  (a) the baseline OLS (eq. 1) separately for the Low and High group, and
  (b) a pooled model  y = b1*Big4Growth + b2*High + b3*(Big4Growth x High) + controls + state FE,
with standard errors clustered by MSA. Bonferroni-adjusted p-values for the three
interaction tests are reported as well.
Output: output/tables/table_extension.tex and .csv
"""
import warnings
from pathlib import Path
import pandas as pd
import pyfixest as pf

warnings.filterwarnings("ignore", message=".*singleton fixed effect.*")

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "processed" / "county_2008_2015.csv"
TAB = ROOT / "output" / "tables"

CONTROLS = ["L7_z_ln_total_pop", "L7_z_minority", "L7_z_PerCapInc", "L7_z_SP_Shr",
            "L7_z_ln_BHCs", "L7_z_HHIcnty", "L7_ln_num_lc_Banks_org_id",
            "L7_ln_num_lc_Nonbanks_org_id", "z_HP7yr_growth", "z_age_median",
            "L7_w_Sh_AllBanks_nloan"]
X = "w_Gr7_LenderType_1_nloan"   # Big4 growth
Y = "w_Gr7_LenderType_7_nloan"   # small-bank growth
SPLITS = [("HHI", "L7_z_HHIcnty"), ("Income", "L7_z_PerCapInc"),
          ("Subprime Share", "L7_z_SP_Shr")]
VCOV = {"CRV1": "msa"}


def star(p):
    return "^{***}" if p < 0.01 else "^{**}" if p < 0.05 else "^{*}" if p < 0.10 else ""


def main():
    d = pd.read_csv(DATA)
    # Estimation sample of the baseline regression (complete cases, singleton DC dropped)
    d = d.dropna(subset=CONTROLS + [X, Y, "msa"])
    d = d[d.groupby("state_fips").stcou.transform("size") > 1].copy()
    ctrl = " + ".join(CONTROLS)

    rows = []
    for name, var in SPLITS:
        s = d.assign(High=(d[var] > d[var].median()).astype(int))
        s["Big4xHigh"] = s[X] * s.High
        lo = pf.feols(f"{Y} ~ {X} + {ctrl} | state_fips", data=s[s.High == 0], vcov=VCOV)
        hi = pf.feols(f"{Y} ~ {X} + {ctrl} | state_fips", data=s[s.High == 1], vcov=VCOV)
        it = pf.feols(f"{Y} ~ {X} + High + Big4xHigh + {ctrl} | state_fips", data=s, vcov=VCOV)
        rows.append({"split": name,
                     "low_b": lo.coef()[X], "low_se": lo.se()[X], "low_p": lo.pvalue()[X], "low_N": lo._N,
                     "high_b": hi.coef()[X], "high_se": hi.se()[X], "high_p": hi.pvalue()[X], "high_N": hi._N,
                     "int_b": it.coef()["Big4xHigh"], "int_se": it.se()["Big4xHigh"],
                     "int_p": it.pvalue()["Big4xHigh"], "N": it._N})
    r = pd.DataFrame(rows)
    r["int_p_bonf"] = (r.int_p * len(r)).clip(upper=1)
    r.to_csv(TAB / "table_extension.csv", index=False)
    print(r.round(4).to_string(index=False))

    def line(label, vals):
        return label + " & " + " & ".join(vals) + r" \\"
    tex = [r"\begin{tabular}{@{}lccc@{}}", r"\toprule",
           " & " + " & ".join(r.split) + r" \\",
           " & " + " & ".join(f"({i+1})" for i in range(len(r))) + r" \\", r"\midrule",
           line("Low group", [f"${b:.3f}{star(p)}$" for b, p in zip(r.low_b, r.low_p)]),
           line("", [f"({s:.3f})" for s in r.low_se]),
           line("High group", [f"${b:.3f}{star(p)}$" for b, p in zip(r.high_b, r.high_p)]),
           line("", [f"({s:.3f})" for s in r.high_se]),
           line(r"Big4 growth $\times$ High", [f"${b:.3f}{star(p)}$" for b, p in zip(r.int_b, r.int_p)]),
           line("", [f"({s:.3f})" for s in r.int_se]),
           r"\midrule",
           line("Interaction $p$-value", [f"{p:.3f}" for p in r.int_p]),
           line("Bonferroni-adjusted $p$-value", [f"{p:.3f}" for p in r.int_p_bonf]),
           line("Counties (low / high)", [f"{int(a):,} / {int(b):,}" for a, b in zip(r.low_N, r.high_N)]),
           line("Controls and state FE", ["Yes"] * len(r)),
           r"\bottomrule", r"\end{tabular}"]
    (TAB / "table_extension.tex").write_text("\n".join(tex) + "\n")
    print(f"Wrote {TAB/'table_extension.tex'}")


if __name__ == "__main__":
    main()
