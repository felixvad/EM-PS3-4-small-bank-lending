"""
01_build_county_sample.py
Builds the 2008-2015 county cross-section used in Tables 4 and 5
(Begley & Srinivasan, "Small bank lending in the era of fintech and shadow banks").

Mirrors the sample construction in the authors' 03_CountyLevelTests.do:
  - keep year == 2015 (growth variables Gr7 are 2008->2015 long differences)
  - controls prefixed L7. in Stata are the county's 2008 values (7-year lag)
  - filter: nloan_stcou >= 10 (at least 10 originations in the county in 2015)
Output: data/processed/county_2008_2015.csv
"""
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
OUT = ROOT / "data" / "processed"
OUT.mkdir(parents=True, exist_ok=True)

# Lender-class codes used by the authors
LENDER_CLASSES = {
    "1": "Big4", "7": "Small", "9": "Shadow", "10": "Fintech",
    "23": "Large", "4": "Intermediate", "8": "CreditUnion",
}

# Controls lagged to 2008 (L7. in Stata)
LAGGED = ["z_ln_total_pop", "z_minority", "z_PerCapInc", "z_SP_Shr", "z_ln_BHCs",
          "z_HHIcnty", "ln_num_lc_Banks_org_id", "ln_num_lc_Nonbanks_org_id",
          "w_Sh_AllBanks_nloan"]
# Controls taken from the 2015 row (no lag operator in Stata)
CONTEMP = ["z_HP7yr_growth", "z_age_median"]


def main():
    d = pd.read_stata(RAW / "CountyLevelVars.dta", convert_categoricals=False)

    outcomes = [f"w_Gr7_LenderType_{k}_nloan" for k in LENDER_CLASSES]
    y15 = d.loc[d.year == 2015, ["stcou", "state_fips", "msa", "nloan_stcou",
                                 "w_L7_Sh_LenderType_1_nloan", "z_nloans_lawsuit_exposure",
                                 *CONTEMP, *outcomes]]
    y08 = d.loc[d.year == 2008, ["stcou", *LAGGED]].rename(
        columns={c: f"L7_{c}" for c in LAGGED})

    cs = y15.merge(y08, on="stcou", how="left", validate="1:1")
    cs = cs[cs.nloan_stcou >= 10]
    cs.to_csv(OUT / "county_2008_2015.csv", index=False)
    print(f"County cross-section: {len(cs)} counties written to {OUT/'county_2008_2015.csv'}")


if __name__ == "__main__":
    main()
