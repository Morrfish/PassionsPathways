# usage: python3 -I subset.py DEX1,DEX2 SHEET_PREFIX SRC OUT [process_sprites options]
# Runs process_sprites.py on sheets named <SHEET_PREFIX>-F.png etc. holding only the listed dex numbers.
import sys
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import process_sprites as p
dex = sys.argv[1].split(",")
orig = p.line_rows
def rows(line_id, alt=False):
    allr = orig(line_id, alt=False) + orig(line_id, alt=True)
    by = {r["dex"]: r for r in allr}
    return [by[d] for d in dex]
p.line_rows = rows
sys.argv = [sys.argv[0]] + sys.argv[2:]
p.main()
