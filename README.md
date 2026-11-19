# Replicating *Small Bank Lending in the Era of Fintech and Shadow Banking: A Sideshow?* (Taylor A. Begley & Kandarp Srinivasan, Northeastern U. D’Amore-McKim School of Business Research Paper No. 3317672, 2019)

> **Empirical Methods (22MO0010) · University of Zurich · HS 2026**
> Problem Sets 3 & 4 – Replicating a Research Paper
> Team: **[Team Name / Pseudonym]**

[![Website](https://img.shields.io/badge/Website-live-brightgreen)](https://[your-username].github.io/[repo-name]/)
![Language](https://img.shields.io/badge/Code-Python%20%7C%20R%20%7C%20Stata-blue)
![Status](https://img.shields.io/badge/Status-in%20progress-orange)

🌐 **Interactive website:** https://[your-username].github.io/[repo-name]/
📄 **Original paper:** [DOI / link to paper]
📦 **Original replication package:** [link to openICPSR / Zenodo / Harvard Dataverse]

---

## 📌 Table of Contents

1. [Paper Summary](#-paper-summary)
2. [Repository Structure](#-repository-structure)
3. [Data](#-data)
4. [How to Reproduce the Results](#-how-to-reproduce-the-results)
5. [Problem Set 3 – Replication Report](#-problem-set-3--replication-report)
6. [Problem Set 4 – Interactive Website](#-problem-set-4--interactive-website)
7. [Exam-Style Questions](#-exam-style-questions)
8. [Use of AI](#-use-of-ai)
9. [Access for TAs](#-access-for-tas)
10. [License & Citation](#-license--citation)

---

## 🧾 Paper Summary

| | |
|---|---|
| **Research question** | [One sentence: what causal question do the authors ask?] |
| **Method** | [OLS / Panel data (FE, DiD) / Instrumental Variables] |
| **Data** | [Source, unit of observation, time period, N] |
| **Main finding** | [One sentence: the headline coefficient and what it means] |
| **Our replication** | [Did we reproduce it? e.g. "Main coefficient replicated to the 2nd decimal; SEs differ slightly due to clustering."] |
| **Our extension** | [One sentence: what robustness check / extension we ran and whether the result holds] |

---

## 🗂 Repository Structure

```
.
├── README.md                  # This file
├── data/
│   ├── raw/                   # Original data from the authors' replication package (not modified)
│   └── processed/             # Cleaned data produced by our scripts
├── code/
│   ├── 01_clean_data.[py|R|do]        # Data cleaning / preprocessing
│   ├── 02_main_results.[py|R|do]      # Replication of main table + figures
│   ├── 03_robustness.[py|R|do]        # Critical evaluation (e.g. OVB checks)
│   └── 04_extension.[py|R|do]         # Extension & robustness checks
├── output/
│   ├── tables/                # Regression tables (.tex / .csv / .html)
│   └── figures/               # Replicated charts (.png / .pdf)
├── report/
│   └── PS3_[TeamName]_report.pdf      # Problem Set 3 replication report (5–7 pages)
├── website/                   # Problem Set 4 interactive website
│   ├── index.html
│   ├── css/style.css
│   ├── js/main.js
│   └── data/                  # Small JSON/CSV files used by the charts
└── requirements.txt           # Python dependencies (or renv.lock for R)
```

> ⚠️ Large raw data files are **not** committed if they exceed GitHub's 100 MB limit. See [Data](#-data) for download instructions.

---

## 📊 Data

| Dataset | Source | Access | Used for |
|---|---|---|---|
| [Original dataset name] | [Authors' replication package] | [Link] | Main replication |
| [Additional dataset, e.g. World Bank WDI] | [Provider] | [Link] | Extension |

**To obtain the raw data:**

1. Download the replication package from [link].
2. Place the files in `data/raw/` without renaming them.
3. Run the cleaning script (see below).

---

## ▶️ How to Reproduce the Results

### Requirements

- **Python** ≥ 3.10 (or **R** ≥ 4.3 / **Stata** ≥ 17)
- Packages listed in `requirements.txt`

### Setup

```bash
# Clone the repository
git clone https://github.com/[your-username]/[repo-name].git
cd [repo-name]

# (Python) create an environment and install dependencies
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### Run the full pipeline

```bash
python code/01_clean_data.py
python code/02_main_results.py
python code/03_robustness.py
python code/04_extension.py
```

All tables are written to `output/tables/` and all figures to `output/figures/`.

| Paper output | Our script | Our output file |
|---|---|---|
| Table [X], Column [Y] (main result) | `02_main_results` | `output/tables/table_main.tex` |
| Figure [X] | `02_main_results` | `output/figures/figure_X.png` |
| Extension | `04_extension` | `output/tables/table_extension.tex` |

---

## 📝 Problem Set 3 – Replication Report

**Due: 30.11.2026** · File: `report/PS3_[TeamName]_report.pdf`

The report follows the required five-part structure:

1. **Introduction** – Research problem, question, method, findings, and our replication + extension.
2. **Methodology** – Identification strategy, key assumptions, and general threats to the method.
3. **Main Result** – Replication of the main specification (main coefficient table column + 1–2 charts), interpretation, and explanation of any differences from the authors' numbers.
4. **Critical Evaluation** – Threats to internal validity (e.g. omitted variable bias with sign/size argument via the OVB formula, simultaneous causality, measurement error, selection).
5. **Extension & Robustness Check** – Our extension, its strengths and limitations, and an "ideal" empirical strategy (method + data) for answering the research question.

### Replication at a glance

| | Original paper | Our replication | Difference |
|---|---|---|---|
| Main coefficient | [β̂ = …] | [β̂ = …] | [ … ] |
| Standard error | [ … ] | [ … ] | [ … ] |
| N | [ … ] | [ … ] | [ … ] |

**Why the numbers may differ:** [e.g. sample restrictions, different clustering, software defaults, missing-value handling.]

---

## 🌐 Problem Set 4 – Interactive Website

**Due: 14.12.2026** · Live at: https://[your-username].github.io/[repo-name]/

The website explains the paper to a **general audience** and includes:

- ✅ A **paper summary box** with the research question and main takeaways in plain language
- ✅ **Intuitive headlines** for every section
- ✅ At least **one interactive table** (e.g. regression results with toggles for controls / samples)
- ✅ At least **one interactive chart** (e.g. filters, sliders, or buttons that change the sample or variables)
- ✅ **Three exam-style questions** below the charts, increasing in difficulty

### Tech stack

- [HTML / CSS / JavaScript with Plotly.js / Chart.js] **or** [Python + Streamlit]
- Hosted for free on [GitHub Pages / Streamlit Community Cloud / Vercel]

### Run the website locally

```bash
# Static site (HTML/CSS/JS)
cd website
python -m http.server 8000
# then open http://localhost:8000

# --- or, if using Streamlit ---
streamlit run website/app.py
```

### Deploy on GitHub Pages

1. Go to **Settings → Pages** in this repository.
2. Under **Source**, select **Deploy from a branch**.
3. Choose branch `main` and folder `/website` (or `/docs`, or `/root`).
4. Save — the site will be live at `https://[your-username].github.io/[repo-name]/` within a few minutes.

---

## ❓ Exam-Style Questions

1. **(Easy)** [Question that checks understanding of the main specification or interpretation of the coefficient.]
2. **(Medium)** [Question about a key assumption, e.g. exogeneity, parallel trends, instrument relevance.]
3. **(Hard)** [Question challenging the identification strategy, e.g. direction of OVB, exclusion restriction violation, alternative specification.]

<details>
<summary>Show suggested answers</summary>

1. [Answer]
2. [Answer]
3. [Answer]

</details>

---

## 🤖 Use of AI

In line with the course guidelines:

- **Report (PS3):** Written by the team. AI was used only for grammar editing and for discussing ideas and code. We take full responsibility for all content.
- **Code & Website (PS4):** AI tools were used to support technical implementation (e.g. debugging, web setup, visualization code). All output was reviewed and verified by the team.

---

## 👥 Access for TAs

- [ ] **Private repository:** TAs have been invited as collaborators.
- [ ] **Public repository:** The link has been shared with the TAs.

The website is published under the pseudonym **[Team Name]** to keep team members' names private.

---

## 📚 License & Citation

The original data and code are the property of the original authors and are used here for educational purposes only. Please cite the original paper:

```bibtex
@article{[key],
  author  = {[Author(s)]},
  title   = {[Paper Title]},
  journal = {[Journal]},
  year    = {[Year]},
  volume  = {[Vol]},
  number  = {[No]},
  pages   = {[Pages]},
  doi     = {[DOI]}
}
```

Our own code in this repository is released under the [MIT License](LICENSE).
