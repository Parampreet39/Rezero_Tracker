import React, { useState } from 'react';
import { TrackerItem, UserItemState } from '../types/tracker';
import { useChapterData } from '../context/ChapterDataContext';
import { Check, ChevronRight, Heart, Pencil, Trash2 } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';

interface ChapterRowProps {
  item: TrackerItem;
  state: UserItemState;
  onToggle: (id: string) => void;
  onUpdateState: (id: string, updates: Partial<UserItemState>) => void;
  onSelect: (item: TrackerItem) => void;
  onEdit?: (item: TrackerItem) => void;
  onDelete?: (id: string) => void;
  isSelected?: boolean;
  isNextUp?: boolean;
  searchQuery?: string;
}

export const ChapterRow: React.FC<ChapterRowProps> = ({
  item,
  state,
  onToggle,
  onUpdateState,
  onSelect,
  onEdit,
  onDelete,
  isSelected = false,
  isNextUp = false,
  searchQuery = '',
}) => {
  const { themeColors } = useCustomization();
  const { getChapterLoreInfo, isChapterEdited, isCustomChapter } = useChapterData();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const lore = getChapterLoreInfo(item);
  const edited = isChapterEdited(item.id);
  const custom = isCustomChapter(item.id);

  // Check if search query matches lore details
  const q = searchQuery.toLowerCase().trim();
  const matchedInLore =
    q &&
    (lore.summary.toLowerCase().includes(q) ||
      lore.keyPoints.some((p) => p.toLowerCase().includes(q)) ||
      lore.characters.some((c) => c.toLowerCase().includes(q)));

  return (
    <div
      onClick={() => onSelect(item)}
      className={`group relative flex flex-col p-4 rounded-xl border transition-all duration-150 cursor-pointer ${
        state.completed
          ? 'bg-slate-900/40 border-slate-800/60 hover:bg-slate-850 hover:border-slate-700'
          : 'bg-slate-900/80 border-slate-800/80 hover:bg-slate-850'
      }`}
      style={
        isSelected
          ? {
              backgroundColor: `${themeColors.main}18`,
              borderColor: themeColors.main,
              boxShadow: `0 8px 24px -4px ${themeColors.main}30`,
              outline: `2px solid ${themeColors.main}50`,
            }
          : isNextUp
          ? {
              backgroundColor: `${themeColors.main}10`,
              borderColor: `${themeColors.main}60`,
              boxShadow: `0 4px 16px -2px ${themeColors.main}20`,
            }
          : undefined
      }
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left: Checkbox + Content */}
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle(item.id);
            }}
            className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-all cursor-pointer ${
              state.completed
                ? 'shadow-sm'
                : 'border-slate-700 bg-slate-950 text-transparent hover:border-slate-500'
            }`}
            style={
              state.completed
                ? {
                    backgroundColor: themeColors.main,
                    borderColor: themeColors.highlight,
                    color: themeColors.bg,
                    boxShadow: `0 2px 8px -1px ${themeColors.main}50`,
                  }
                : undefined
            }
            title={state.completed ? 'Mark unread' : 'Mark completed'}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </button>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-sm font-medium tracking-tight ${
                  state.completed
                    ? 'text-slate-400 line-through decoration-slate-600'
                    : 'text-slate-100 group-hover:text-white'
                }`}
              >
                {item.title}
              </span>

              {custom && (
                <span className="inline-flex items-center text-[10px] font-mono px-1.5 py-0.2 rounded border bg-indigo-950/70 border-indigo-500/40 text-indigo-300">
                  Custom
                </span>
              )}

              {!custom && edited && (
                <span className="inline-flex items-center text-[10px] font-mono px-1.5 py-0.2 rounded border bg-amber-950/60 border-amber-500/40 text-amber-300">
                  Edited
                </span>
              )}

              {/* Next Up Target Badge */}
              {isNextUp && !state.completed && (
                <span
                  className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md border font-bold whitespace-nowrap"
                  style={{
                    backgroundColor: `${themeColors.main}25`,
                    borderColor: themeColors.main,
                    color: themeColors.highlight,
                  }}
                >
                  Next Target ✦
                </span>
              )}
            </div>

            {/* Snippet / Teaser */}
            <p className="text-xs text-slate-400 line-clamp-1 font-serif">
              {lore.summary}
            </p>

            {/* Matched Search snippet indicator */}
            {matchedInLore && (
              <div
                className="text-[11px] font-mono mt-1 p-1 rounded border inline-block"
                style={{
                  backgroundColor: `${themeColors.main}10`,
                  borderColor: `${themeColors.main}30`,
                  color: themeColors.highlight,
                }}
              >
                Found in Chapter Codex lore
              </div>
            )}
          </div>
        </div>

        {/* Right: Date, Edit Pencil, Delete, Favorite, Chevron */}
        <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
          {state.completed && state.completedDate && (
            <span className="text-[11px] font-mono text-slate-500 hidden sm:inline mr-1">
              {state.completedDate}
            </span>
          )}

          {confirmingDelete ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 bg-rose-950/90 border border-rose-500/60 rounded-lg px-2 py-1 text-[11px] font-mono"
            >
              <span className="text-rose-200 font-bold">Delete?</span>
              <button
                onClick={() => {
                  setConfirmingDelete(false);
                  onDelete?.(item.id);
                }}
                className="px-1.5 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
              >
                Yes
              </button>
              <button
                onClick={() => setConfirmingDelete(false)}
                className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                No
              </button>
            </div>
          ) : (
            <>
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(item);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                  style={isSelected ? { opacity: 1 } : undefined}
                  title="Edit chapter details in Codex"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}

              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmingDelete(true);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                  style={isSelected ? { opacity: 1 } : undefined}
                  title="Delete chapter"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              onUpdateState(item.id, { highlight: !state.highlight });
            }}
            className={`p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer ${
              state.highlight
                ? 'text-amber-400'
                : 'text-slate-600 hover:text-slate-400'
            }`}
            title={state.highlight ? 'Remove from favorites' : 'Favorite chapter'}
          >
            <Heart className={`w-3.5 h-3.5 ${state.highlight ? 'fill-current' : ''}`} />
          </button>

          <ChevronRight
            className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
              isSelected ? 'rotate-90' : 'text-slate-600'
            }`}
            style={{
              color: isSelected ? themeColors.highlight : undefined,
            }}
          />
        </div>
      </div>
    </div>
  );
};
