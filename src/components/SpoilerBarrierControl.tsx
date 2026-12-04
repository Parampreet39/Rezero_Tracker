import React from 'react';
import { Lock, RotateCcw } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';

interface SpoilerBarrierControlProps {
  label: string;
  arcNumbers?: number[];
  effectiveArcLimit: number;
  highestCompletedArc: number;
  isOverriding: boolean;
  onSelectArc: (arcNum: number) => void;
  onUnlockAll: () => void;
  onSyncWithProgress: () => void;
  allButtonLabel?: string;
}

export const SpoilerBarrierControl: React.FC<SpoilerBarrierControlProps> = ({
  label,
  arcNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  effectiveArcLimit,
  highestCompletedArc,
  isOverriding,
  onSelectArc,
  onUnlockAll,
  onSyncWithProgress,
  allButtonLabel = 'All (Full Spoilers)',
}) => {
  const { themeColors } = useCustomization();

  return (
    <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 font-mono text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-slate-400">{label}</span>
        <div className="flex flex-wrap items-center gap-1">
          {arcNumbers.map((arcNum) => {
            const isActive = effectiveArcLimit === arcNum;
            return (
              <button
                key={arcNum}
                type="button"
                onClick={() => onSelectArc(arcNum)}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer font-bold whitespace-nowrap ${
                  isActive
                    ? 'shadow-sm'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: themeColors.main,
                        color: themeColors.bg,
                      }
                    : undefined
                }
              >
                Arc {arcNum}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onUnlockAll}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer font-bold whitespace-nowrap ${
              effectiveArcLimit >= 10
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-slate-900 text-rose-300 hover:text-rose-200'
            }`}
            title="Override barrier and preview all future arc lore"
          >
            {allButtonLabel}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {isOverriding ? (
          <button
            type="button"
            onClick={onSyncWithProgress}
            className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-sky-400 border border-slate-700 text-[11px] cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Sync with Progress (Arc {highestCompletedArc})</span>
          </button>
        ) : (
          <span className="text-[11px] text-emerald-400 inline-flex items-center gap-1 whitespace-nowrap">
            <Lock className="w-3 h-3" />
            <span>Auto-synced (Completed up to Arc {highestCompletedArc})</span>
          </span>
        )}
      </div>
    </div>
  );
};
