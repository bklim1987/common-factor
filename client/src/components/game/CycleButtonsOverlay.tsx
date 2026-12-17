import type { Difficulty, Placements, Position, PuzzleNumber } from '../../types/game';
import { ALL_POSITIONS } from '../../types/game';
import CycleButtons from './CycleButtons';

const BUTTON_POSITIONS: Record<
  Position,
  { left: string; top: string; transform: string }
> = {
  top: { left: '60%', top: '12%', transform: 'translateY(-50%)' },
  middleLeft: {
    left: '20%',
    top: '49.5%',
    transform: 'translate(-100%, -50%)',
  },
  middleRight: { left: '80%', top: '49.5%', transform: 'translateY(-50%)' },
  bottomLeft: { left: '0%', top: '87%', transform: 'translate(-100%, -50%)' },
  bottomCenter: {
    left: '50%',
    top: '87%',
    transform: 'translate(-50%, -50%)',
  },
  bottomRight: { left: '100%', top: '87%', transform: 'translateY(-50%)' },
};

interface CycleButtonsOverlayProps {
  placements: Placements;
  locked: boolean;
  accentColor: string;
  difficulty?: Difficulty;
  onPlace: (position: Position, num: PuzzleNumber | null) => void;
  onRemoveMultiplier?: (position: Position) => void;
}

export default function CycleButtonsOverlay({
  placements,
  locked,
  accentColor,
  difficulty = 'basic',
  onPlace,
  onRemoveMultiplier,
}: CycleButtonsOverlayProps) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {ALL_POSITIONS.map((position) => (
        <div
          key={position}
          className="absolute pointer-events-none"
          style={{
            left: BUTTON_POSITIONS[position].left,
            top: BUTTON_POSITIONS[position].top,
            transform: BUTTON_POSITIONS[position].transform,
          }}
        >
          <CycleButtons
            position={position}
            placements={placements}
            locked={locked}
            accentColor={accentColor}
            difficulty={difficulty}
            onPlace={onPlace}
            onRemoveMultiplier={onRemoveMultiplier}
            horizontal={position === 'bottomCenter'}
          />
        </div>
      ))}
    </div>
  );
}
