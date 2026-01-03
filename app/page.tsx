"use client";

import { useCallback, useState } from "react";
import { ModelCard } from "./components/ModelCard";
import { ThreeCanvas } from "./components/three/ThreeCanvas";
import {
  ModelRingScene,
  RING_COUNT,
  RING_MODEL_COUNTS,
  RINGS,
} from "./components/three/ModelRingScene";

const CARD_CONTENT = [
  [
    {
      title: "Sneakers",
      content: "I love sneakers! I generally go for the more unique or loud sneakers, ones people will notice even if they have no context into what is rare or expensive.",
    },
    {
      title: "Skateboarding",
      content: "Skateboarding culture had a big influence on me while growing up. I didn't pick up skating as a kid but I played the games, watched the videos, and based my fashion around it.",
    },
    {
      title: "Gaming",
      content: "Gaming has been a huge part of my life. I like to play a huge variety of games, whether causual or competitive. The most notable piece of gaming for me was creating a collegiate team that beat schools 10x in size.",
    },
  ],
  [
    {
      title: "Backup deck",
      content: "Spare board tuned for rough pavement.",
      note: "Utility gear",
    },
    {
      title: "Tech deck",
      content: "Experimenting with new truck geometry.",
      note: "Prototype thoughts",
    },
    {
      title: "Travel board",
      content: "Lightweight setup for commutes.",
      note: "Mobility",
    },
  ],
];

export default function HomePage() {
  const CARD_WIDTH = 416;
  const CARD_GAP = 24;
  const CARD_STEP = CARD_WIDTH + CARD_GAP;

  const [selectedRingIndex, setSelectedRingIndex] = useState(0);
  const [selectedIndices, setSelectedIndices] = useState<number[]>(
    () => RING_MODEL_COUNTS.map(() => 0)
  );

  const handlePrev = useCallback(() => {
    setSelectedIndices((prev) => {
      const next = [...prev];
      const len = RING_MODEL_COUNTS[selectedRingIndex] ?? 1;
      const current = prev[selectedRingIndex] ?? 0;
      next[selectedRingIndex] = (current - 1 + len) % len;
      return next;
    });
  }, [selectedRingIndex]);

  const handleNext = useCallback(() => {
    setSelectedIndices((prev) => {
      const next = [...prev];
      const len = RING_MODEL_COUNTS[selectedRingIndex] ?? 1;
      const current = prev[selectedRingIndex] ?? 0;
      next[selectedRingIndex] = (current + 1) % len;
      return next;
    });
  }, [selectedRingIndex]);

  const handleSelectRing = useCallback((idx: number) => {
    setSelectedRingIndex(idx);
  }, []);

  const formatScale = useCallback((scale: unknown) => {
    if (Array.isArray(scale)) return scale.join(" x ");
    if (typeof scale === "number") return `${scale}`;
    if (
      scale &&
      typeof scale === "object" &&
      "toArray" in (scale as Record<string, unknown>)
    ) {
      try {
        return (scale as { toArray: () => number[] }).toArray().join(" x ");
      } catch {
        return "1";
      }
    }
    return "1";
  }, []);

  const formatLabel = useCallback((src: string) => {
    const filename = src.split("/").pop() ?? src;
    const name = filename.replace(".glb", "").replace(/_/g, " ");
    return name;
  }, []);

  return (
    <main className="flex h-screen w-screen items-center justify-center">
      <div className="relative w-full max-w-6xl">
        <ThreeCanvas className="h-[55vh] w-full">
          <ModelRingScene
            selectedRingIndex={selectedRingIndex}
            selectedIndices={selectedIndices}
          />
        </ThreeCanvas>

        <div className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-2">
          {Array.from({ length: RING_COUNT }).map((_, idx) => {
            const isActive = idx === selectedRingIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectRing(idx)}
                className={`flex h-10 min-w-[48px] items-center justify-center rounded-full px-4 text-sm font-semibold text-white backdrop-blur transition ${
                  isActive
                    ? "bg-white/30"
                    : "bg-white/10 hover:bg-white/20"
                }`}
                aria-label={`Select ring ${idx + 1}`}
              >
                Ring {idx + 1}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handlePrev}
          className="absolute left-4 top-1/3 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          aria-label="Previous model"
        >
          ←
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="absolute right-4 top-1/3 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          aria-label="Next model"
        >
          →
        </button>

        <div className="relative mt-6 h-[22rem] w-full overflow-hidden rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <div className="absolute inset-0">
            {RINGS.map((ring, ringIdx) => {
              const selectedIdx = selectedIndices[ringIdx] ?? 0;
              return (
                <div
                  key={`ring-cards-${ringIdx}`}
                  className="absolute inset-0 flex items-center gap-4 transition-transform duration-500"
                  style={{
                    transform: `translateX(calc(50% - ${
                      CARD_WIDTH / 2
                    }px - ${CARD_STEP * selectedIdx}px)) translateY(${
                      (selectedRingIndex - ringIdx) * 100
                    }%)`,
                  }}
                >
                  {ring.map((model, modelIdx) => (
                    <ModelCard
                      key={`card-${ringIdx}-${modelIdx}`}
                      title={
                        CARD_CONTENT[ringIdx]?.[modelIdx]?.title ??
                        formatLabel(model.src)
                      }
                      content={
                        CARD_CONTENT[ringIdx]?.[modelIdx]?.content ??
                        `Scale ${formatScale(model.scale)}`
                      }
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
