#!/usr/bin/env python3
"""Generate new Sudoku count-puzzle proposals and verify the ring identity.
Python standard library only. Run from any directory; writes within this pack.
This is regression testing, NOT a proof or a human playtest.
"""
from __future__ import annotations
from collections import Counter
from pathlib import Path
import json
import random

ROOT = Path(__file__).resolve().parents[1]
CORNERS = [(r,c) for r in (0,1,7,8) for c in (0,1,7,8)]
RING = [(r,c) for r in range(2,7) for c in range(2,7) if r in (2,6) or c in (2,6)]
SEED = 20261108

def valid(grid: list[list[int]]) -> bool:
    if len(grid) != 9 or any(len(row) != 9 for row in grid): return False
    if any(type(x) is not int for row in grid for x in row): return False
    required = set(range(1,10))
    return (all(set(row)==required for row in grid)
        and all({grid[r][c] for r in range(9)}==required for c in range(9))
        and all({grid[r][c] for r in range(br,br+3) for c in range(bc,bc+3)}==required
                for br in range(0,9,3) for bc in range(0,9,3)))

def counts(grid: list[list[int]], cells: list[tuple[int,int]]) -> dict[str,int]:
    found = Counter(grid[r][c] for r,c in cells)
    return {str(n): found[n] for n in range(1,10)}

def generate(rng: random.Random) -> list[list[int]]:
    grid = [[0]*9 for _ in range(9)]
    rows = [set() for _ in range(9)]
    cols = [set() for _ in range(9)]
    boxes = [set() for _ in range(9)]
    def search() -> bool:
        best = None
        choices: list[int] = []
        for r in range(9):
            for c in range(9):
                if grid[r][c]: continue
                b = r//3*3+c//3
                candidates = sorted(set(range(1,10))-rows[r]-cols[c]-boxes[b])
                if not candidates: return False
                if best is None or len(candidates)<len(choices):
                    best=(r,c,b); choices=candidates
        if best is None: return True
        rng.shuffle(choices)
        r,c,b=best
        for n in choices:
            grid[r][c]=n; rows[r].add(n); cols[c].add(n); boxes[b].add(n)
            if search(): return True
            grid[r][c]=0; rows[r].remove(n); cols[c].remove(n); boxes[b].remove(n)
        return False
    if not search(): raise RuntimeError('Unable to create valid Sudoku grid')
    assert valid(grid)
    return grid

def transform(grid: list[list[int]], rng: random.Random) -> list[list[int]]:
    def order() -> list[int]:
        groups=list(range(3)); rng.shuffle(groups)
        result=[]
        for group in groups:
            within=list(range(3)); rng.shuffle(within)
            result.extend(3*group+i for i in within)
        return result
    ro,co=order(),order()
    ds=list(range(1,10)); rng.shuffle(ds)
    result=[[ds[grid[r][c]-1] for c in co] for r in ro]
    if rng.randrange(2): result=[list(row) for row in zip(*result)]
    return result

def main() -> None:
    rng=random.Random(SEED)
    base=[generate(rng) for _ in range(16)]
    boards=[]; signatures=set()
    for g in base:
        boards.append(g); signatures.add(tuple(x for row in g for x in row))
    while len(boards)<1000:
        g=transform(rng.choice(base),rng)
        signature=tuple(x for row in g for x in row)
        if signature not in signatures:
            boards.append(g); signatures.add(signature)
    assert len(CORNERS)==len(RING)==16
    assert len(set(CORNERS))==len(set(RING))==16
    assert not (set(CORNERS)&set(RING))
    observed=set()
    for g in boards:
        assert valid(g)
        a,b=counts(g,CORNERS),counts(g,RING)
        assert a==b
        assert sum(a.values())==16
        assert all(0<=n<=4 for n in a.values())
        observed.update(a.values())
    puzzles=[]
    example_grids = [base[0], base[1], next(g for g in boards if 0 in counts(g,CORNERS).values()), next(g for g in boards if 4 in counts(g,CORNERS).values())]
    for i,g in enumerate(example_grids):
        cs=counts(g,CORNERS)
        # Prefer varied counts, but keep each target digit unique.
        selected=[]
        for preferred in ([2,1,3] if i==0 else [0,3,1,4,2]):
            candidate=next((n for n in range(1,10) if cs[str(n)]==preferred and n not in selected),None)
            if candidate is not None: selected.append(candidate)
            if len(selected)==3: break
        for n in range(1,10):
            if len(selected)==3: break
            if n not in selected: selected.append(n)
        puzzles.append({
            'puzzleId':f'kanghee-ring-{i+1:03d}',
            'rulesVersion':'ring-total-count/0.1',
            'status':'new-proposal-not-user-approved',
            'mode':'ring-total-count',
            'targetDigits':selected,
            'solution':g,
            'displayPolicy':{'corners':'visible','ring':'hidden','other':'masked'},
            'expectedCounts':{str(n):cs[str(n)] for n in selected},
            'allDigitCounts':cs,
            'question':'노란 고리 16칸에는 아래 숫자가 각각 몇 개 있을까요? 빈칸을 채우는 문제는 아니에요.'
        })
    payload={'schemaVersion':'XETO-SUDOKU-DATA-0.1','coordinateBase':0,
        'corners':CORNERS,'ring':RING,'puzzles':puzzles}
    (ROOT/'data'/'puzzles.proposed.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding='utf-8')
    (ROOT/'verification'/'grids.1000.json').write_text(json.dumps(boards,separators=(',',':')),encoding='utf-8')
    report={'status':'passed','seed':SEED,'independentRandomizedBacktrackingSeeds':len(base),
        'distinctValidCompletedGridsTested':len(boards),'digitCountEqualitiesChecked':9*len(boards),
        'regionSizes':{'corners':16,'ring':16},'observedIndividualDigitCounts':sorted(observed),
        'proposedExamplePuzzles':len(puzzles),'humanPlaytestPerformed':False,'uiImplemented':False,
        'repositoryModified':False,'limitations':[
            'Randomized regression checks supplement the mathematical proof; they are not the proof.',
            'Full-grid unique completion is neither asserted nor required for the count-only task.',
            'These are newly generated proposals, not recovered original user puzzle data.',
            'Browser rendering, host integration and timing still require implementation and testing.']}
    (ROOT/'verification'/'python-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps(report,ensure_ascii=False,indent=2))
    print('Examples:',[(p['puzzleId'],p['targetDigits'],p['expectedCounts']) for p in puzzles])

if __name__=='__main__': main()
