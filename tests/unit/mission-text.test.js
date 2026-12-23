import { describe, expect, it } from 'vitest';

import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';
import { missionText } from '@game/mission-text.js';
import { LOCALES, setLocale } from '@i18n/index.js';

const SOL = 0;
const BARNARDS = 4;

const cargoRun = (good) => ({
  type: 'delivery',
  missionCargo: { good, quantity: 5 },
  requirements: { destination: SOL },
});
const passengerJob = {
  type: 'passenger',
  passenger: { name: 'Ada Okafor', type: 'business' },
  requirements: { destination: BARNARDS },
};
const coleFavor = (templateId) => ({
  type: 'delivery',
  source: 'cole',
  templateId,
  requirements: { destination: SOL },
});

describe('missionText', () => {
  it('titles a legal cargo run from its good and destination', () => {
    expect(missionText(cargoRun('grain'))).toEqual({
      title: 'Cargo Run: Grain to Sol',
      description: 'Standard delivery contract.',
    });
  });

  it('warns about an illegal cargo run', () => {
    expect(missionText(cargoRun('unmarked_crates'))).toEqual({
      title: 'Cargo Run: Unmarked Crates to Sol',
      description:
        'Discreet delivery. No questions asked. The cargo is illegal everywhere, and customs will seize it.',
    });
  });

  it('titles a trade delivery saved before missions carried their cargo', () => {
    const tradeDelivery = {
      type: 'delivery',
      requirements: { destination: SOL, cargo: 'ore', quantity: 10 },
    };
    expect(missionText(tradeDelivery).title).toBe('Cargo Run: Ore to Sol');
  });

  it('names a passenger and their destination', () => {
    expect(missionText(passengerJob)).toEqual({
      title: "Passenger: Ada Okafor to Barnard's Star",
      description: "Transport Ada Okafor to Barnard's Star.",
    });
  });

  it("takes a Cole favor's text from its template", () => {
    expect(missionText(coleFavor('cole_courier'))).toEqual({
      title: 'Sealed Package',
      description: 'Cole needs a sealed package delivered. No questions asked.',
    });
  });

  it('writes each kind in French', () => {
    setLocale('fr');
    expect(missionText(cargoRun('grain')).title).toBe(
      'Transport de fret\u00a0: Céréales, destination Sol'
    );
    expect(missionText(passengerJob).title).toBe(
      'Passager\u00a0: Ada Okafor, destination Étoile de Barnard'
    );
    expect(missionText(coleFavor('cole_courier')).title).toBe('Colis scellé');
  });

  it('has text for every Cole favor in every language', () => {
    for (const lang of Object.keys(LOCALES)) {
      setLocale(lang);
      for (const { id } of COLE_FAVOR_MISSIONS) {
        const { title, description } = missionText(coleFavor(id));
        expect(title, id).not.toBe('');
        expect(description, id).not.toBe('');
      }
    }
  });

  it('refuses a mission it has no text for', () => {
    expect(() =>
      missionText({ type: 'unknown', requirements: { destination: SOL } })
    ).toThrow('No text for mission type unknown');
  });
});
