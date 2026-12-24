import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  act,
} from '@testing-library/react';
import { StationMenu } from '../../src/features/station/StationMenu.jsx';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

describe('Station Menu NPC Integration', () => {
  let game;

  beforeEach(() => {
    cleanup();
    game = createRealGame();
  });

  describe('PEOPLE section visibility', () => {
    it('should display PEOPLE section when NPCs are present at current system', () => {
      const sol = STAR_DATA.find((s) => s.id === 0);
      act(() => {
        game.updateLocation(sol.id);
      });

      render(
        <GameProvider game={game}>
          <StationMenu onOpenPanel={() => {}} onUndock={() => {}} />
        </GameProvider>
      );

      expect(screen.getByText('PEOPLE')).toBeInTheDocument();
    });

    it('should omit PEOPLE section when no NPCs are present at current system', () => {
      const npcSystemIds = ALL_NPCS.map((npc) => npc.system);
      const systemWithoutNPCs = STAR_DATA.find(
        (s) => !npcSystemIds.includes(s.id) && s.st > 0
      );

      if (systemWithoutNPCs) {
        act(() => {
          game.updateLocation(systemWithoutNPCs.id);
        });

        render(
          <GameProvider game={game}>
            <StationMenu onOpenPanel={() => {}} onUndock={() => {}} />
          </GameProvider>
        );

        expect(screen.queryByText('PEOPLE')).not.toBeInTheDocument();
      }
    });

    it('should display NPC name, role, and reputation tier', () => {
      const sol = STAR_DATA.find((s) => s.id === 0);
      act(() => {
        game.updateLocation(sol.id);
      });

      render(
        <GameProvider game={game}>
          <StationMenu onOpenPanel={() => {}} onUndock={() => {}} />
        </GameProvider>
      );

      expect(screen.getByText('Marcus Cole')).toBeInTheDocument();
      expect(screen.getByText('Loan Shark')).toBeInTheDocument();
      expect(screen.getByText('Cold')).toBeInTheDocument();
    });

    it("shows each NPC's portrait thumbnail on their button", () => {
      act(() => {
        game.updateLocation(0);
      });

      render(
        <GameProvider game={game}>
          <StationMenu onOpenPanel={() => {}} onUndock={() => {}} />
        </GameProvider>
      );

      const thumb = screen
        .getByText('Marcus Cole')
        .closest('button')
        .querySelector('img');
      expect(thumb?.getAttribute('src')).toBe('/portraits/npc/cole_sol.webp');
    });
  });

  describe('NPC selection and dialogue', () => {
    it('should call onOpenPanel with dialogue and npcId when NPC is clicked', () => {
      const onOpenPanel = vi.fn();

      const sol = STAR_DATA.find((s) => s.id === 0);
      act(() => {
        game.updateLocation(sol.id);
      });

      render(
        <GameProvider game={game}>
          <StationMenu onOpenPanel={onOpenPanel} onUndock={() => {}} />
        </GameProvider>
      );

      const npcButton = screen.getByText('Marcus Cole').closest('button');
      fireEvent.click(npcButton);

      expect(onOpenPanel).toHaveBeenCalledWith('dialogue', 'cole_sol');
    });
  });

  describe('NPC display at different systems', () => {
    it("should display Wei Chen at Barnard's Star", () => {
      const barnards = STAR_DATA.find((s) => s.id === 4);
      act(() => {
        game.updateLocation(barnards.id);
      });

      render(
        <GameProvider game={game}>
          <StationMenu onOpenPanel={() => {}} onUndock={() => {}} />
        </GameProvider>
      );

      expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      expect(screen.getByText('Dock Worker')).toBeInTheDocument();
      expect(screen.getByText('Neutral')).toBeInTheDocument();
    });

    it('should display Father Okonkwo at Ross 154', () => {
      const ross154 = STAR_DATA.find((s) => s.id === 11);
      act(() => {
        game.updateLocation(ross154.id);
      });

      render(
        <GameProvider game={game}>
          <StationMenu onOpenPanel={() => {}} onUndock={() => {}} />
        </GameProvider>
      );

      expect(screen.getByText('Father Okonkwo')).toBeInTheDocument();
      expect(screen.getByText('Chaplain')).toBeInTheDocument();
      expect(screen.getByText('Warm')).toBeInTheDocument();
    });
  });

  describe('Reputation tier updates', () => {
    it('should display updated reputation tier after reputation change', () => {
      const sol = STAR_DATA.find((s) => s.id === 0);

      // Cole's low trust shrinks gains, so it takes a large one to change tier
      game.modifyRep('cole_sol', 150, 'test');

      act(() => {
        game.updateLocation(sol.id);
      });

      render(
        <GameProvider game={game}>
          <StationMenu onOpenPanel={() => {}} onUndock={() => {}} />
        </GameProvider>
      );

      expect(screen.getByText('Neutral')).toBeInTheDocument();
      expect(screen.queryByText('Cold')).not.toBeInTheDocument();
    });
  });
});
