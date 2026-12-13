# Replication of Begley & Srinivasan, "Small Bank Lending in the Era of Fintech and Shadow Banks: A Sideshow?"

Empirical Methods (UZH, HS 2026). This repository holds two problem sets:

| | What | Where |
|---|---|---|
| **PS3** | Replication code, data and report source | repository root: `main.py`, `code/`, `data/`, `output/`, `Problem_Set_3_4_Template.tex`, `requirements.txt` |
| **PS4** | Interactive website | `ps4-website/` (see [`ps4-website/README.md`](ps4-website/README.md)) |

Live website: **https://small-bank-lending-lab.vercel.app**

---

# Problem Set 3: replication package

Replication code in Python.

**Run everything:** `pip install -r requirements.txt`, then `python main.py` from the repository root.
All paths are relative; every table and figure in the report is produced by the scripts below.

## Data

The data in `data/raw/` are the county-level files from the authors' replication package, which was built from public sources (HMDA, the Avery HMDA lender file, Call Reports, Census, FHFA):

> Begley, T. (2022). *Replication Data for: Small Bank Lending in the Era of Fintech and Shadow Banks: A Sideshow?* Harvard Dataverse. https://doi.org/10.7910/DVN/3QUBVN

The authors' code is **not** included in this repository. The `.dta` files are unmodified; all cleaning is done in `code/`.

| File | Size | Used for |
|---|---|---|
| `data/raw/CountyLevelVars.dta` | 17 MB | Tables 4 and 5, Figure 3 |
| `data/raw/CountyShares_2008_2015_RegShocks.dta` | 1 MB | Figure 1 |

## Folder structure

```
main.py                         runs all scripts in order
code/01_build_county_sample.py  builds the 2008-2015 county cross-section (N = 2,983 after FE singletons)
code/02_main_regressions.py     Table 4 (OLS) and Table 5 Panel A (IV) -> output/tables/table4_5_replication.tex
code/03_figures.py              Figures 1 and 3 of the paper -> output/figures/ (report Figure 1: fig_main_combined.pdf)
code/04_extension.py            Extension: heterogeneity by HHI, income, subprime share -> output/tables/table_extension.tex (report Table 2)
code/05_total_lending_check.py  Total-lending check used in Section 4 -> output/tables/total_lending_check.csv
Problem_Set_3_4_Template.tex    the report (compile from the repository root)
data/raw/                       original data from the authors' Dataverse package (unmodified)
data/processed/                 analysis sample created by 01_build_county_sample.py
output/tables/  output/figures/ results used in the report
```

## Software

Python 3.12 (requires Python >= 3.11), pandas 3.0.5, pyfixest 0.70.0 (`feols` with absorbed state fixed effects, CRV1 standard errors clustered by MSA), matplotlib 3.11.2.

---

# Problem Set 4: interactive website

Everything for PS4 is in `ps4-website/`. It is a static site (HTML, CSS and JavaScript with D3) without a build step, hosted on Vercel with **Root Directory** set to `ps4-website`. It does not change any PS3 file. Its numbers come from `output/tables/` and `data/processed/` of the PS3 replication. How to run and deploy it: [`ps4-website/README.md`](ps4-website/README.md).
