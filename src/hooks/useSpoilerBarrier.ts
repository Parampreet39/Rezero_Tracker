import { useState, useMemo, useCallback } from 'react';
import { UserItemState } from '../types/tracker';
import { useChapterData } from '../context/ChapterDataContext';

export function useSpoilerBarrier(
  userState: Record<string, UserItemState> = {},
  _currentArcNumber = 3
) {
  const { chapters } = useChapterData();
  const [sliderOverrideArc, setSliderOverrideArc] = useState<number | null>(null);

  const arcCompletionMap = useMemo(() => {
    const map: Record<number, boolean> = {};
    for (let arcNum = 1; arcNum <= 10; arcNum++) {
      const arcItems = chapters.filter((it) => it.arcId === `arc${arcNum}`);
      map[arcNum] =
        arcItems.length === 0
          ? true
          : arcItems.every((it) => Boolean(userState[it.id]?.completed));
    }
    return map;
  }, [chapters, userState]);

  const isArcCompleted = useCallback(
    (arcNum: number): boolean => {
      if (arcNum <= 0) return true;
      return Boolean(arcCompletionMap[arcNum]);
    },
    [arcCompletionMap]
  );

  const highestCompletedArc = useMemo(() => {
    let highest = 1;
    for (let arcNum = 1; arcNum <= 10; arcNum++) {
      if (arcCompletionMap[arcNum]) {
        highest = arcNum;
      } else {
        break;
      }
    }
    return highest;
  }, [arcCompletionMap]);

  const effectiveArcLimit =
    sliderOverrideArc !== null ? sliderOverrideArc : highestCompletedArc;

  const isArcUnlocked = useCallback(
    (requiredArc: number, isManuallyRevealed = false): boolean => {
      if (requiredArc <= 1 || isManuallyRevealed) return true;
      if (isArcCompleted(requiredArc)) return true;
      return sliderOverrideArc !== null && sliderOverrideArc >= requiredArc;
    },
    [isArcCompleted, sliderOverrideArc]
  );

  const setSliderArc = useCallback((arcNum: number) => {
    setSliderOverrideArc(arcNum);
  }, []);

  const unlockAllSpoilers = useCallback(() => {
    setSliderOverrideArc(10);
  }, []);

  const syncWithProgress = useCallback(() => {
    setSliderOverrideArc(null);
  }, []);

  return {
    isArcCompleted,
    isArcUnlocked,
    highestCompletedArc,
    sliderOverrideArc,
    effectiveArcLimit,
    isOverriding: sliderOverrideArc !== null,
    setSliderArc,
    unlockAllSpoilers,
    syncWithProgress,
  };
}
