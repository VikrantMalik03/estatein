/**
 * Rule-based matcher: rank coworking spaces against a client requirement.
 *
 * No AI/LLM dependency — deterministic scoring on seats, budget, and location.
 * Returns the best-fitting spaces so the proposal email can quote the top 3.
 */
import type { Property } from "./data";

export type MatchInput = {
  seatsRequired: number;
  budget: number; // total monthly budget (₹), 0 = not provided
  preferredLocation: string;
};

export type ScoredSpace = {
  space: Property;
  score: number;
  fits: boolean; // enough vacant seats and available
  perSeatBudget: number; // derived ₹/seat the client can spend (0 if unknown)
  monthlyEstimate: number; // seatsRequired × pricePerSeat
};

export function rankSpaces(spaces: Property[], input: MatchInput): ScoredSpace[] {
  const seats = Math.max(1, input.seatsRequired || 1);
  const perSeatBudget = input.budget ? input.budget / seats : 0;
  const loc = input.preferredLocation.trim().toLowerCase();
  const locWords = loc.split(/[\s,]+/).filter((w) => w.length > 2);

  return spaces
    .map((space): ScoredSpace => {
      let score = 0;
      const fits = space.vacantSeats >= input.seatsRequired && space.status === "Available";

      // Capacity — the most important factor.
      if (fits) score += 50;
      if (space.vacantSeats >= input.seatsRequired) {
        score += Math.min(20, (space.vacantSeats - input.seatsRequired) / 10);
      }

      // Budget fit.
      if (perSeatBudget) {
        if (space.pricePerSeat <= perSeatBudget) score += 25;
        else if (space.pricePerSeat <= perSeatBudget * 1.1) score += 10;
        else score -= 20;
      }

      // Location preference.
      if (locWords.length) {
        const hay = `${space.city} ${space.sector} ${space.address}`.toLowerCase();
        if (locWords.some((w) => hay.includes(w))) score += 20;
      }

      // Small nudge for metro proximity.
      if (space.distanceFromMetro) score += 3;

      return {
        space,
        score,
        fits,
        perSeatBudget,
        monthlyEstimate: input.seatsRequired * space.pricePerSeat,
      };
    })
    .sort((a, b) => Number(b.fits) - Number(a.fits) || b.score - a.score);
}

/** Top N spaces that have at least one vacant seat. */
export function topPicks(spaces: Property[], input: MatchInput, n = 3): ScoredSpace[] {
  return rankSpaces(spaces, input)
    .filter((s) => s.space.vacantSeats > 0)
    .slice(0, n);
}
