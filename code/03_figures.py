"""
03_figures.py
Replicates Figure 1 (aggregate origination shares by lender class, 2008-2015) and
Figure 3 (county-level lender-class growth by quintile of Big4 growth, 2008-2015).

Figure 1 follows 02_AggShares_and_Incidence_of_Shocks.do: county shares x county
loan counts are summed to national loan counts per class and year.
Figure 3 follows 03_CountyLevelTests.do: counties (year 2015 row, all counties with
non-missing Big4 growth) are sorted into quintiles of Big4 growth; we plot the mean
growth of each lender class against the mean Big4 growth in each quintile.
Outputs: output/figures/fig1_aggregate_shares.pdf, fig3_quintile_growth.pdf
"""
from pathlib import Path
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
FIG = ROOT / "output" / "figures"
FIG.mkdir(parents=True, exist_ok=True)

# Lender classes: (code, label, colour). Big4 and the three classes the paper
# focuses on are coloured; the remaining bank classes are grey context lines.
INK, GREY = "#191919", "#b5b5b5"
CLASSES = [("1", "Big4", INK), ("7", "Small Banks", "#257de0"),
           ("9", "Shadow Banks", "#f47230"), ("10", "Fintech", "#00b894"),
           ("23", "Large Banks", GREY), ("4", "Intermediate Banks", GREY),
           ("8", "Credit Unions", GREY)]

plt.rcParams.update({"font.family": "serif", "font.size": 10, "axes.spines.top": False,
                     "axes.spines.right": False, "axes.edgecolor": "#666666",
                     "axes.labelcolor": "#191919", "xtick.color": "#666666",
                     "ytick.color": "#666666"})


def spread_labels(ys, min_gap):
    """Nudge label y-positions apart so end-of-line labels do not overlap."""
    order = sorted(range(len(ys)), key=lambda i: ys[i])
    out = list(ys)
    for a, b in zip(order, order[1:]):
        if out[b] - out[a] < min_gap:
            out[b] = out[a] + min_gap
    return out


def figure1():
    d = pd.read_stata(RAW / "CountyShares_2008_2015_RegShocks.dta", convert_categoricals=False)
    # Combine sub-classes exactly as the authors do
    d["Sh_LenderType_23_nloan"] = d.Sh_LenderType_2_nloan + d.Sh_LenderType_3_nloan
    d["Sh_LenderType_7_nloan"] = d.Sh_LenderType_5_nloan + d.Sh_LenderType_6_nloan
    agg = pd.DataFrame({"year": sorted(d.year.unique())}).set_index("year")
    tot = d.groupby("year").nloan_stcou.sum()
    for code, _, _ in CLASSES:
        n = (d[f"Sh_LenderType_{code}_nloan"] * d.nloan_stcou).groupby(d.year).sum()
        agg[code] = 100 * n / tot
    agg.round(2).to_csv(ROOT / "output" / "tables" / "fig1_aggregate_shares.csv")

    fig, ax = plt.subplots(figsize=(7.0, 4.0))
    for code, label, col in reversed(CLASSES):  # coloured lines drawn on top
        ax.plot(agg.index, agg[code], color=col, lw=2, solid_capstyle="round")
    # Direct labels: start and end values
    start = spread_labels([agg[c].iloc[0] for c, _, _ in CLASSES], 1.8)
    end = spread_labels([agg[c].iloc[-1] for c, _, _ in CLASSES], 1.8)
    for (code, label, col), ys, ye in zip(CLASSES, start, end):
        ax.text(agg.index[0] - 0.12, ys, f"{label} {agg[code].iloc[0]:.0f}%",
                ha="right", va="center", fontsize=8.5, color="#191919" if col != GREY else "#666666")
        ax.text(agg.index[-1] + 0.12, ye, f"{agg[code].iloc[-1]:.0f}% {label}",
                ha="left", va="center", fontsize=8.5, color="#191919" if col != GREY else "#666666")
    ax.set_xlim(2004.4, 2017.6)
    ax.spines["bottom"].set_bounds(2008, 2015)
    ax.set_xticks(range(2008, 2016))
    ax.set_ylabel("Share of mortgage originations (%)")
    ax.spines["left"].set_bounds(0, 40)
    ax.set_ylim(0, 42)
    ax.grid(axis="y", color="#e6e6e6", lw=0.6)
    ax.set_axisbelow(True)
    fig.tight_layout()
    fig.savefig(FIG / "fig1_aggregate_shares.pdf")
    fig.savefig(FIG / "fig1_aggregate_shares.png", dpi=200)
    print("Figure 1 shares (%):\n", agg.loc[[2008, 2015]].round(1).rename(
        columns={c: l for c, l, _ in CLASSES}).T)
    return agg


def figure3():
    d = pd.read_stata(RAW / "CountyLevelVars.dta", convert_categoricals=False)
    d = d[d.year == 2015].copy()
    cols = {c: f"w_Gr7_LenderType_{c}_nloan" for c, _, _ in CLASSES}
    d = d.dropna(subset=[cols["1"]])
    d["q"] = pd.qcut(d[cols["1"]], 5, labels=False) + 1
    m = d.groupby("q")[list(cols.values())].mean()
    m.columns = list(cols.keys())
    m.round(2).to_csv(ROOT / "output" / "tables" / "fig3_quintile_means.csv")

    fig, ax = plt.subplots(figsize=(6.5, 4.0))
    x = m["1"]
    ax.axhline(0, color="#999999", lw=0.8)
    for code, label, col in reversed(CLASSES[1:]):
        ax.plot(x, m[code], color=col, lw=2, marker="o", ms=4.5,
                markeredgecolor="white", markeredgewidth=1)
    yl = spread_labels([m[c].iloc[-1] for c, _, _ in CLASSES[1:]], 1.1)
    for (code, label, col), y in zip(CLASSES[1:], yl):
        ax.text(x.iloc[-1] + 0.6, y, label, va="center", fontsize=8.5,
                color="#191919" if col != GREY else "#666666")
    ax.set_xlim(x.min() - 1.5, x.max() + 8)
    ax.set_xlabel("Big4 county-level growth 2008–2015, quintile mean (pps)")
    ax.set_ylabel("Lender-class county-level growth (pps)")
    ax.grid(axis="y", color="#e6e6e6", lw=0.6)
    ax.set_axisbelow(True)
    fig.tight_layout()
    fig.savefig(FIG / "fig3_quintile_growth.pdf")
    fig.savefig(FIG / "fig3_quintile_growth.png", dpi=200)
    print("Figure 3 quintile means (pps):\n", m.round(1).rename(
        columns={c: l for c, l, _ in CLASSES}))
    return m


def combined(agg, m):
    """Both panels in one full-width figure for the report (Figure 1 there)."""
    fs = 7.5
    fig, (a, b) = plt.subplots(1, 2, figsize=(7.2, 3.0),
                               gridspec_kw={"width_ratios": [1.05, 1]})
    # Panel (a): national shares; 2015 values + names at the right end
    for code, label, col in reversed(CLASSES):
        a.plot(agg.index, agg[code], color=col, lw=1.6, solid_capstyle="round")
    end = spread_labels([agg[c].iloc[-1] for c, _, _ in CLASSES], 2.2)
    for (code, label, col), ye in zip(CLASSES, end):
        tc = "#191919" if col != GREY else "#666666"
        a.text(agg.index[-1] + 0.15, ye, f"{agg[code].iloc[-1]:.0f}% {label}",
               ha="left", va="center", fontsize=fs, color=tc)
    a.set_xlim(2007.6, 2019.6)
    a.spines["bottom"].set_bounds(2008, 2015)
    a.set_xticks(range(2008, 2016, 1))
    a.set_xticklabels([str(y) if y % 2 == 0 else "" for y in range(2008, 2016)])
    a.set_ylim(0, 42)
    a.spines["left"].set_bounds(0, 40)
    a.set_ylabel("Share of originations (%)", fontsize=fs + 0.5)
    a.set_title("(a) National origination shares", fontsize=fs + 1, loc="left")
    # Panel (b): quintile means
    x = m["1"]
    b.axhline(0, color="#999999", lw=0.7)
    for code, label, col in reversed(CLASSES[1:]):
        b.plot(x, m[code], color=col, lw=1.6, marker="o", ms=3.5,
               markeredgecolor="white", markeredgewidth=0.8)
    yl = spread_labels([m[c].iloc[-1] for c, _, _ in CLASSES[1:]], 1.4)
    for (code, label, col), y in zip(CLASSES[1:], yl):
        b.text(x.iloc[-1] + 0.8, y, label, va="center", fontsize=fs,
               color="#191919" if col != GREY else "#666666")
    b.set_xlim(x.min() - 1.5, x.max() + 13)
    b.spines["bottom"].set_bounds(-35, -5)
    b.set_xticks(range(-35, -4, 5))
    b.set_xlabel("Big4 growth, quintile mean (pp)", fontsize=fs + 0.5)
    b.set_ylabel("Lender-class growth (pp)", fontsize=fs + 0.5)
    b.set_title("(b) County growth by quintile of Big4 growth", fontsize=fs + 1, loc="left")
    for ax in (a, b):
        ax.tick_params(labelsize=fs)
        ax.grid(axis="y", color="#e6e6e6", lw=0.5)
        ax.set_axisbelow(True)
    fig.tight_layout(w_pad=1.5)
    fig.savefig(FIG / "fig_main_combined.pdf")
    fig.savefig(FIG / "fig_main_combined.png", dpi=200)


if __name__ == "__main__":
    agg = figure1()
    m = figure3()
    combined(agg, m)
