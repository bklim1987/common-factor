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
import { ALL_POSITIONS } from '../types/game';

const BASIC_NUMBERS: PuzzleNumber[] = [1, 2, 3, 5, 7, 11];
const ADVANCED_NUMBERS: PuzzleNumber[] = [1, 1, 5, 7, 11, 13];

interface Arrangement {
  top: PuzzleNumber;
  middleLeft: PuzzleNumber;
  middleRight: PuzzleNumber;
  bottomLeft: PuzzleNumber;
  bottomCenter: PuzzleNumber;
  bottomRight: PuzzleNumber;
}

function computeProducts(arr: Arrangement, mults?: MultiplierPlacements): TriangleProducts {
  const eff = (pos: keyof Arrangement): number => {
    const base = arr[pos] as number;
    const cards = mults?.[pos as Position];
    if (!cards || cards.length === 0) return base;
    return cards.reduce((acc, c) => acc * c, base);
  };
  return {
    top: eff('top') * eff('middleLeft') * eff('middleRight'),
    bottomLeft: eff('middleLeft') * eff('bottomLeft') * eff('bottomCenter'),
    bottomRight: eff('middleRight') * eff('bottomCenter') * eff('bottomRight'),
  };
}

function indexPermutations(indices: number[]): number[][] {
  if (indices.length <= 1) return [indices];
  const result: number[][] = [];
  for (let i = 0; i < indices.length; i++) {
    const rest = [...indices.slice(0, i), ...indices.slice(i + 1)];
    for (const perm of indexPermutations(rest)) {
      result.push([indices[i], ...perm]);
    }
  }
  return result;
}

function productKey(p: TriangleProducts): string {
  return `${p.top}-${p.bottomLeft}-${p.bottomRight}`;
}

let basicCatalog: Map<string, Puzzle> | null = null;
let advancedCatalog: Map<string, Puzzle> | null = null;

function buildCatalogForNumbers(numbers: PuzzleNumber[], cache: { value: Map<string, Puzzle> | null }): Map<string, Puzzle> {
  if (cache.value) return cache.value;

  const catalog = new Map<string, Puzzle>();
  const indices = [0, 1, 2, 3, 4, 5];

  for (const perm of indexPermutations(indices)) {
    const arr: Arrangement = {
      top: numbers[perm[0]],
      middleLeft: numbers[perm[1]],
      middleRight: numbers[perm[2]],
      bottomLeft: numbers[perm[3]],
      bottomCenter: numbers[perm[4]],
      bottomRight: numbers[perm[5]],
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
      const existing = catalog.get(key)!;
      const isDup = existing.solutions.some(
        (s) =>
          s.top === solution.top &&
          s.middleLeft === solution.middleLeft &&
          s.middleRight === solution.middleRight &&
          s.bottomLeft === solution.bottomLeft &&
          s.bottomCenter === solution.bottomCenter &&
          s.bottomRight === solution.bottomRight
      );
      if (!isDup) existing.solutions.push(solution);
    } else {
      catalog.set(key, { products, solutions: [solution] });
    }
  }

  cache.value = catalog;
  return catalog;
}

const basicCache = { value: basicCatalog };
const advancedCache = { value: advancedCatalog };

function getBasicCatalog() { return buildCatalogForNumbers(BASIC_NUMBERS, basicCache); }
function getAdvancedCatalog() { return buildCatalogForNumbers(ADVANCED_NUMBERS, advancedCache); }

export function getAllPuzzles(): Puzzle[] {
  return Array.from(getAdvancedCatalog().values());
}

export function getAllBasicPuzzles(): Puzzle[] {
  return Array.from(getBasicCatalog().values());
}

export function selectTwoPuzzles(): [Puzzle, Puzzle] {
  const puzzles = getAllBasicPuzzles();
  const idx1 = Math.floor(Math.random() * puzzles.length);
  let idx2 = Math.floor(Math.random() * (puzzles.length - 1));
  if (idx2 >= idx1) idx2++;
  return [puzzles[idx1], puzzles[idx2]];
}

function shuffled<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function generateAdvancedPuzzle(): Puzzle {
  const basePuzzles = Array.from(getAdvancedCatalog().values());

  for (const base of shuffled(basePuzzles)) {
    const sol = base.solutions[0];
    const arr: Arrangement = {
      top: sol.top,
      middleLeft: sol.middleLeft,
      middleRight: sol.middleRight,
      bottomLeft: sol.bottomLeft,
      bottomCenter: sol.bottomCenter,
      bottomRight: sol.bottomRight,
    };

    const multOptions: MultiplierPlacements[] = [];

    for (const pos of shuffled(ALL_POSITIONS)) {
      multOptions.push({ [pos]: [2] });
      multOptions.push({ [pos]: [3] });
      multOptions.push({ [pos]: [2, 3] });
    }
    for (const posA of shuffled(ALL_POSITIONS)) {
      for (const posB of shuffled(ALL_POSITIONS)) {
        if (posA !== posB) {
          multOptions.push({ [posA]: [2], [posB]: [3] });
        }
      }
    }

    for (const multPlacement of shuffled(multOptions)) {
      const newProducts = computeProducts(arr, multPlacement);

      if (
        newProducts.top < 1 || newProducts.top > 1001 ||
        newProducts.bottomLeft < 1 || newProducts.bottomLeft > 1001 ||
        newProducts.bottomRight < 1 || newProducts.bottomRight > 1001
      ) continue;

      if (
        newProducts.top === base.products.top &&
        newProducts.bottomLeft === base.products.bottomLeft &&
        newProducts.bottomRight === base.products.bottomRight
      ) continue;

      const advancedConfig: AdvancedConfig = {
        multiplierPlacements: multPlacement,
        basePlacements: { ...sol },
      };

      return {
        products: newProducts,
        solutions: [{ ...sol }],
        advancedConfig,
      };
    }
  }

  const fallback = Array.from(getAdvancedCatalog().values())[0];
  const sol = fallback.solutions[0];
  const arr: Arrangement = {
    top: sol.top,
    middleLeft: sol.middleLeft,
    middleRight: sol.middleRight,
    bottomLeft: sol.bottomLeft,
    bottomCenter: sol.bottomCenter,
    bottomRight: sol.bottomRight,
  };
  const multPlacement: MultiplierPlacements = { top: [2] };
  const newProducts = computeProducts(arr, multPlacement);
  return {
    products: newProducts,
    solutions: [{ ...sol }],
    advancedConfig: {
      multiplierPlacements: multPlacement,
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
  multiplierPlacements?: MultiplierPlacements,
  difficulty: 'basic' | 'advanced' = 'basic'
): boolean {
  for (const pos of ALL_POSITIONS) {
    if (placements[pos] == null) return false;
  }

  const placedValues = ALL_POSITIONS.map((p) => placements[p]!);
  const placedSorted = [...placedValues].sort((a, b) => a - b);
  const expectedNumbers = difficulty === 'advanced' ? ADVANCED_NUMBERS : BASIC_NUMBERS;
  const expectedSorted = [...expectedNumbers].sort((a, b) => a - b);
  if (placedSorted.join(',') !== expectedSorted.join(',')) return false;

  const getEffective = (pos: Position): number => {
    const base = placements[pos]!;
    const cards = multiplierPlacements?.[pos];
    if (!cards || cards.length === 0) return base;
    return cards.reduce((acc, c) => acc * c, base);
  };

  const t = getEffective('top');
  const ml = getEffective('middleLeft');
  const mr = getEffective('middleRight');
  const bl = getEffective('bottomLeft');
  const bc = getEffective('bottomCenter');
  const br = getEffective('bottomRight');

  return (
    t * ml * mr === target.top &&
    ml * bl * bc === target.bottomLeft &&
    mr * bc * br === target.bottomRight
  );
}

export type { MultiplierCard };
