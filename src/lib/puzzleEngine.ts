import type {
  PuzzleNumber,
  Position,
  TriangleProducts,
  Puzzle,
  Placements,
  MultiplierPlacements,
  MultiplierCard,
  AdvancedConfig,
} from '../types/game';
import { NUMBERS, MULTIPLIER_CARDS } from '../types/game';

interface Arrangement {
  top: PuzzleNumber;
  middleLeft: PuzzleNumber;
  middleRight: PuzzleNumber;
  bottomLeft: PuzzleNumber;
  bottomCenter: PuzzleNumber;
  bottomRight: PuzzleNumber;
}

function computeProducts(arr: Arrangement): TriangleProducts {
  return {
    top: arr.top * arr.middleLeft * arr.middleRight,
    bottomLeft: arr.middleLeft * arr.bottomLeft * arr.bottomCenter,
    bottomRight: arr.middleRight * arr.bottomCenter * arr.bottomRight,
  };
}

function computeProductsWithMultiplier(
  arr: Arrangement,
  position: Position,
  multiplier: MultiplierCard
): TriangleProducts {
  const effective = { ...arr, [position]: (arr[position as keyof Arrangement] as number) * multiplier };
  return {
    top: effective.top * effective.middleLeft * effective.middleRight,
    bottomLeft: effective.middleLeft * effective.bottomLeft * effective.bottomCenter,
    bottomRight: effective.middleRight * effective.bottomCenter * effective.bottomRight,
  };
}

function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  const result: T[][] = [];
  for (let i = 0; i < items.length; i++) {
    const rest = [...items.slice(0, i), ...items.slice(i + 1)];
    for (const perm of permutations(rest)) {
      result.push([items[i], ...perm]);
    }
  }
  return result;
}

function productKey(p: TriangleProducts): string {
  return `${p.top}-${p.bottomLeft}-${p.bottomRight}`;
}

let puzzleCatalog: Map<string, Puzzle> | null = null;

function buildCatalog(): Map<string, Puzzle> {
  if (puzzleCatalog) return puzzleCatalog;

  const catalog = new Map<string, Puzzle>();
  const nums = [...NUMBERS] as PuzzleNumber[];

  for (const perm of permutations(nums)) {
    const arr: Arrangement = {
      top: perm[0],
      middleLeft: perm[1],
      middleRight: perm[2],
      bottomLeft: perm[3],
      bottomCenter: perm[4],
      bottomRight: perm[5],
    };
    const products = computeProducts(arr);
    const key = productKey(products);

    const solution: Record<Position, PuzzleNumber> = {
      top: arr.top,
      middleLeft: arr.middleLeft,
      middleRight: arr.middleRight,
      bottomLeft: arr.bottomLeft,
      bottomCenter: arr.bottomCenter,
      bottomRight: arr.bottomRight,
    };

    if (catalog.has(key)) {
      catalog.get(key)!.solutions.push(solution);
    } else {
      catalog.set(key, { products, solutions: [solution] });
    }
  }

  puzzleCatalog = catalog;
  return catalog;
}

export function getAllPuzzles(): Puzzle[] {
  const catalog = buildCatalog();
  return Array.from(catalog.values());
}

export function selectTwoPuzzles(): [Puzzle, Puzzle] {
  const puzzles = getAllPuzzles();
  const idx1 = Math.floor(Math.random() * puzzles.length);
  let idx2 = Math.floor(Math.random() * (puzzles.length - 1));
  if (idx2 >= idx1) idx2++;
  return [puzzles[idx1], puzzles[idx2]];
}

const ALL_POSITIONS: Position[] = [
  'top',
  'middleLeft',
  'middleRight',
  'bottomLeft',
  'bottomCenter',
  'bottomRight',
];

export function generateAdvancedPuzzle(): Puzzle {
  const basePuzzles = getAllPuzzles();
  const shuffled = [...basePuzzles].sort(() => Math.random() - 0.5);

  for (const base of shuffled) {
    const sol = base.solutions[0];
    const arr: Arrangement = {
      top: sol.top,
      middleLeft: sol.middleLeft,
      middleRight: sol.middleRight,
      bottomLeft: sol.bottomLeft,
      bottomCenter: sol.bottomCenter,
      bottomRight: sol.bottomRight,
    };

    const positionOrder = [...ALL_POSITIONS].sort(() => Math.random() - 0.5);
    const cardOrder = [...MULTIPLIER_CARDS].sort(() => Math.random() - 0.5) as MultiplierCard[];

    for (const pos of positionOrder) {
      for (const multiplier of cardOrder) {
        const baseVal = arr[pos as keyof Arrangement] as number;
        const effectiveVal = baseVal * multiplier;

        const otherValues = ALL_POSITIONS
          .filter((p) => p !== pos)
          .map((p) => arr[p as keyof Arrangement] as number);

        if (otherValues.includes(effectiveVal)) continue;

        const newProducts = computeProductsWithMultiplier(arr, pos, multiplier);

        if (
          newProducts.top === base.products.top &&
          newProducts.bottomLeft === base.products.bottomLeft &&
          newProducts.bottomRight === base.products.bottomRight
        ) continue;

        const advancedConfig: AdvancedConfig = {
          requiredPosition: pos,
          requiredMultiplier: multiplier,
          basePlacements: { ...sol },
        };

        return {
          products: newProducts,
          solutions: [{ ...sol }],
          advancedConfig,
        };
      }
    }
  }

  const fallback = basePuzzles[0];
  const sol = fallback.solutions[0];
  const arr: Arrangement = {
    top: sol.top,
    middleLeft: sol.middleLeft,
    middleRight: sol.middleRight,
    bottomLeft: sol.bottomLeft,
    bottomCenter: sol.bottomCenter,
    bottomRight: sol.bottomRight,
  };
  const newProducts = computeProductsWithMultiplier(arr, 'top', 2);
  return {
    products: newProducts,
    solutions: [{ ...sol }],
    advancedConfig: {
      requiredPosition: 'top',
      requiredMultiplier: 2,
      basePlacements: { ...sol },
    },
  };
}

export function generateAdvancedPuzzles(): [Puzzle, Puzzle] {
  return [generateAdvancedPuzzle(), generateAdvancedPuzzle()];
}

export function validateAnswer(
  placements: Placements,
  target: TriangleProducts,
  multiplierPlacements?: MultiplierPlacements
): boolean {
  const positions: Position[] = [
    'top',
    'middleLeft',
    'middleRight',
    'bottomLeft',
    'bottomCenter',
    'bottomRight',
  ];

  for (const pos of positions) {
    if (placements[pos] == null) return false;
  }

  const getEffective = (pos: Position): number => {
    const base = placements[pos]!;
    const mult = multiplierPlacements?.[pos];
    return mult ? base * mult : base;
  };

  const t = getEffective('top');
  const ml = getEffective('middleLeft');
  const mr = getEffective('middleRight');
  const bl = getEffective('bottomLeft');
  const bc = getEffective('bottomCenter');
  const br = getEffective('bottomRight');

  const baseNumbers = positions.map((p) => placements[p]!).sort((a, b) => a - b);
  const expected = [...NUMBERS].sort((a, b) => a - b);
  if (baseNumbers.join(',') !== expected.join(',')) return false;

  const topProduct = t * ml * mr;
  const bottomLeftProduct = ml * bl * bc;
  const bottomRightProduct = mr * bc * br;

  return (
    topProduct === target.top &&
    bottomLeftProduct === target.bottomLeft &&
    bottomRightProduct === target.bottomRight
  );
}
