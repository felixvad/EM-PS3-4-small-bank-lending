"""
main.py - runs the full replication from the raw data.
Usage (from the repository root):  python main.py
"""
import runpy
from pathlib import Path

CODE = Path(__file__).resolve().parent / "code"
for script in ["01_build_county_sample.py", "02_main_regressions.py", "03_figures.py", "04_extension.py",
               "05_total_lending_check.py"]:
    print(f"\n=== Running {script} ===")
    runpy.run_path(str(CODE / script), run_name="__main__")
