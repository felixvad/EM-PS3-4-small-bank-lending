"""
05_total_lending_check.py
Check used in Section 4 (critical evaluation of the IV).

Growth of every lender class is scaled by the same denominator (all 2008 county
originations), so the growth of total county lending is (up to winsorization) the
sum over lender classes. If the Big4 retreat were a pure supply shift that other
lenders partly fill, total lending should not grow faster where the Big4 retreated
more. We regress total county lending growth 2008-2015 on Big4 growth with the
same controls, state FE and MSA clustering, by OLS and by IV (2008 Big4 share).
Output: output/tables/total_lending_check.csv
"""
import warnings
from pathlib import Path
import pandas as pd
import pyfixest as pf

warnings.filterwarnings("ignore", message=".*singleton fixed effect.*")

ROOT = Path(__file__).resolve().parents[1]
CONTROLS = ("L7_z_ln_total_pop + L7_z_minority + L7_z_PerCapInc + L7_z_SP_Shr + "
            "L7_z_ln_BHCs + L7_z_HHIcnty + L7_ln_num_lc_Banks_org_id + "
            "L7_ln_num_lc_Nonbanks_org_id + z_HP7yr_growth + z_age_median + "
            "L7_w_Sh_AllBanks_nloan")
X, Z = "w_Gr7_LenderType_1_nloan", "w_L7_Sh_LenderType_1_nloan"


def main():
    raw = pd.read_stata(ROOT / "data" / "raw" / "CountyLevelVars.dta", convert_categoricals=False)
    n = raw.pivot(index="stcou", columns="year", values="nloan_stcou")[[2008, 2015]]
    n["tot_growth"] = 100 * (n[2015] - n[2008]) / n[2008]
    d = pd.read_csv(ROOT / "data" / "processed" / "county_2008_2015.csv").merge(
        n[["tot_growth"]].reset_index(), on="stcou", how="left")
    v = {"CRV1": "msa"}
    ols = pf.feols(f"tot_growth ~ {X} + {CONTROLS} | state_fips", data=d, vcov=v)
    iv = pf.feols(f"tot_growth ~ {CONTROLS} + [{X} ~ {Z}] | state_fips", data=d, vcov=v)
    main_tab = pd.read_csv(ROOT / "output" / "tables" / "table4_5_replication.csv")
    out = pd.DataFrame({
        "estimator": ["OLS", "IV"],
        "total_growth_b": [ols.coef()[X], iv.coef()[X]],
        "total_growth_se": [ols.se()[X], iv.se()[X]],
        "total_growth_p": [ols.pvalue()[X], iv.pvalue()[X]],
        "sum_nonBig4_coefs": [main_tab.ols_b.sum(), main_tab.iv_b.sum()],
        "N": [ols._N, iv._N]})
    out.to_csv(ROOT / "output" / "tables" / "total_lending_check.csv", index=False)
    print(out.round(3).to_string(index=False))


if __name__ == "__main__":
    main()
