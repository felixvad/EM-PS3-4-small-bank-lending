"""
02_main_regressions.py
Replicates Table 4 (OLS) and Table 5 Panel A (IV: 2008 Big4 share) of
Begley & Srinivasan, for all six lender classes.

  Growth^LC_c = phi * Growth^Big4_c + state FE + Gamma X_c + e_c          (eq. 3, OLS)
  First stage: Growth^Big4_c = theta * Share^Big4_{c,2008} + state FE + ...  (eq. 4)
  Second stage: Growth^LC_c = psi * Growth^Big4_c(hat) + state FE + ...     (eq. 5)

State fixed effects, standard errors clustered by MSA (as in the paper).
Outputs: output/tables/table4_5_replication.tex and .csv
"""
import warnings
from pathlib import Path
import pandas as pd
import pyfixest as pf

# DC is the only county in its state and is dropped as a singleton (as reghdfe does)
warnings.filterwarnings("ignore", message=".*singleton fixed effect.*")

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "processed" / "county_2008_2015.csv"
TAB = ROOT / "output" / "tables"
TAB.mkdir(parents=True, exist_ok=True)

ORDER = [("7", "Small Banks"), ("9", "Shadow Banks"), ("10", "Fintech"),
         ("23", "Large Banks"), ("4", "Intermediate Banks"), ("8", "Credit Unions")]

# Published estimates (Table 4 and Table 5 Panel A, Dec 2021 version)
PAPER_OLS = {"7": -0.659, "9": -0.130, "10": -0.047, "23": -0.040, "4": 0.002, "8": -0.010}
PAPER_IV = {"7": -0.884, "9": -0.259, "10": -0.122, "23": -0.079, "4": -0.003, "8": -0.013}

CONTROLS = ("L7_z_ln_total_pop + L7_z_minority + L7_z_PerCapInc + L7_z_SP_Shr + "
            "L7_z_ln_BHCs + L7_z_HHIcnty + L7_ln_num_lc_Banks_org_id + "
            "L7_ln_num_lc_Nonbanks_org_id + z_HP7yr_growth + z_age_median + "
            "L7_w_Sh_AllBanks_nloan")
X = "w_Gr7_LenderType_1_nloan"          # Big4 growth 2008-2015 (pps)
Z = "w_L7_Sh_LenderType_1_nloan"        # Big4 share of originations in 2008 (%)


def star(p):
    return "***" if p < 0.01 else "**" if p < 0.05 else "*" if p < 0.10 else ""


def main():
    df = pd.read_csv(DATA)
    vcov = {"CRV1": "msa"}
    rows = []
    for code, name in ORDER:
        y = f"w_Gr7_LenderType_{code}_nloan"
        ols = pf.feols(f"{y} ~ {X} + {CONTROLS} | state_fips", data=df, vcov=vcov)
        iv = pf.feols(f"{y} ~ {CONTROLS} + [{X} ~ {Z}] | state_fips", data=df, vcov=vcov)
        rows.append({
            "class": name,
            "ols_b": ols.coef()[X], "ols_se": ols.se()[X], "ols_p": ols.pvalue()[X],
            "ols_N": ols._N, "ols_r2": ols._r2,
            "iv_b": iv.coef()[X], "iv_se": iv.se()[X], "iv_p": iv.pvalue()[X], "iv_N": iv._N,
            "paper_ols": PAPER_OLS[code], "paper_iv": PAPER_IV[code],
        })

    # First stage (eq. 4) for the F-statistic and Figure 4a-style slope
    fs = pf.feols(f"{X} ~ {Z} + {CONTROLS} | state_fips", data=df, vcov=vcov)
    fs_t = fs.tstat()[Z]
    print(f"First stage: theta = {fs.coef()[Z]:.3f} (SE {fs.se()[Z]:.3f}), "
          f"cluster-robust F = t^2 = {fs_t**2:,.0f}, N = {fs._N}")

    res = pd.DataFrame(rows)
    res["fs_theta"] = fs.coef()[Z]
    res["fs_F"] = fs_t ** 2
    res.to_csv(TAB / "table4_5_replication.csv", index=False)
    print(res[["class", "ols_b", "paper_ols", "iv_b", "paper_iv", "ols_N", "ols_r2"]]
          .round(3).to_string(index=False))

    # LaTeX table: our estimates with the paper's in brackets
    names = [n for _, n in ORDER]
    def line(label, vals):
        return label + " & " + " & ".join(vals) + r" \\"
    tex = [r"\begin{tabular}{@{}l" + "c" * len(names) + "@{}}", r"\toprule",
           " & " + " & ".join(f"({i+1})" for i in range(len(names))) + r" \\",
           " & " + " & ".join(names).replace("Intermediate Banks", "Interm.\\ Banks") + r" \\",
           r"\midrule", r"\multicolumn{" + str(len(names) + 1) + r"}{@{}l}{\textit{Panel A: OLS (Table 4)}} \\",
           line(r"$\text{Growth}^{Big4}_{c}$", [f"{r.ols_b:.3f}{star(r.ols_p)}" for r in res.itertuples()]),
           line("", [f"({r.ols_se:.3f})" for r in res.itertuples()]),
           line("Paper", [f"[{r.paper_ols:.3f}]" for r in res.itertuples()]),
           line("$R^2$", [f"{r.ols_r2:.3f}" for r in res.itertuples()]),
           r"\midrule", r"\multicolumn{" + str(len(names) + 1) + r"}{@{}l}{\textit{Panel B: IV, 2008 Big4 share as instrument (Table 5A)}} \\",
           line(r"$\widehat{\text{Growth}}^{Big4}_{c}$", [f"{r.iv_b:.3f}{star(r.iv_p)}" for r in res.itertuples()]),
           line("", [f"({r.iv_se:.3f})" for r in res.itertuples()]),
           line("Paper", [f"[{r.paper_iv:.3f}]" for r in res.itertuples()]),
           r"\midrule",
           line("Controls", ["Yes"] * len(names)),
           line("State FE", ["Yes"] * len(names)),
           line("Observations", [f"{int(r.ols_N):,}" for r in res.itertuples()]),
           r"\bottomrule", r"\end{tabular}"]
    (TAB / "table4_5_replication.tex").write_text("\n".join(tex) + "\n")
    print(f"Wrote {TAB/'table4_5_replication.tex'}")


if __name__ == "__main__":
    main()
