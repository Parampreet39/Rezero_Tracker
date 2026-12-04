import React from 'react';
import { ARC_GROUPS } from '../data';
import { ContentCategory } from '../types/tracker';
import { useCustomization } from '../context/CustomizationContext';
import {
  Sparkles,
  Compass,
  Users,
  Tag,
  Quote,
  Plus,
  X,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

export const CONTENT_CATEGORIES: ContentCategory[] = [
  'Main Story',
  'Side Story',
  'EX Light Novel',
  'Manga',
  'What IF',
  'Reference & Meta',
];

export interface ChapterEditorFieldsProps {
  title: string;
  onTitleChange: (val: string) => void;
  titleRequired?: boolean;
  titlePlaceholder?: string;
  idLabel?: string;
  arcId: string;
  onArcIdChange: (val: string) => void;
  category: ContentCategory;
  onCategoryChange: (val: ContentCategory) => void;
  subcategory: string;
  onSubcategoryChange: (val: string) => void;
  order: number;
  onOrderChange: (val: number) => void;
  summary: string;
  onSummaryChange: (val: string) => void;
  keyPoints: string[];
  onKeyPointsChange: React.Dispatch<React.SetStateAction<string[]>>;
  newPlotPoint: string;
  onNewPlotPointChange: (val: string) => void;
  characters: string[];
  onCharactersChange: React.Dispatch<React.SetStateAction<string[]>>;
  newCharacter: string;
  onNewCharacterChange: (val: string) => void;
  tags: string[];
  onTagsChange: React.Dispatch<React.SetStateAction<string[]>>;
  newTag: string;
  onNewTagChange: (val: string) => void;
  quote: string;
  onQuoteChange: (val: string) => void;
  checkpoint: string;
  onCheckpointChange: (val: string) => void;
  safeNotice: string;
  onSafeNoticeChange: (val: string) => void;
  allowReorderPlotPoints?: boolean;
}

export const ChapterEditorFields: React.FC<ChapterEditorFieldsProps> = ({
  title,
  onTitleChange,
  titleRequired = false,
  titlePlaceholder = 'e.g. Chapter 52: Starting From Zero',
  idLabel,
  arcId,
  onArcIdChange,
  category,
  onCategoryChange,
  subcategory,
  onSubcategoryChange,
  order,
  onOrderChange,
  summary,
  onSummaryChange,
  keyPoints,
  onKeyPointsChange,
  newPlotPoint,
  onNewPlotPointChange,
  characters,
  onCharactersChange,
  newCharacter,
  onNewCharacterChange,
  tags,
  onTagsChange,
  newTag,
  onNewTagChange,
  quote,
  onQuoteChange,
  checkpoint,
  onCheckpointChange,
  safeNotice,
  onSafeNoticeChange,
  allowReorderPlotPoints = true,
}) => {
  const { themeColors } = useCustomization();

  const handleAddPlotPoint = () => {
    const trimmed = newPlotPoint.trim();
    if (!trimmed) return;
    onKeyPointsChange((prev) => [...prev, trimmed]);
    onNewPlotPointChange('');
  };

  const handleMovePlotPoint = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= keyPoints.length) return;
    onKeyPointsChange((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleAddCharacter = () => {
    const trimmed = newCharacter.trim();
    if (!trimmed) return;
    onCharactersChange((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    onNewCharacterChange('');
  };

  const handleAddTag = () => {
    const trimmed = newTag.trim();
    if (!trimmed) return;
    onTagsChange((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    onNewTagChange('');
  };

  return (
    <>
      {/* Chapter Name */}
      <div className="space-y-1.5">
        <label className="font-mono font-semibold uppercase tracking-wider text-slate-300 flex items-center justify-between">
          <span>Chapter Name / Title{titleRequired ? ' *' : ''}</span>
          {idLabel && (
            <span className="text-[10px] text-slate-500 font-normal">ID: {idLabel}</span>
          )}
        </label>
        <input
          type="text"
          required={titleRequired}
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={titlePlaceholder}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-semibold text-white focus:outline-none"
          style={{ borderColor: `${themeColors.main}70` }}
        />
      </div>

      {/* Arc, Category & Order */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="font-mono text-[11px] text-slate-400">Story Arc</label>
          <select
            value={arcId}
            onChange={(e) => onArcIdChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100 font-mono focus:outline-none cursor-pointer"
          >
            {ARC_GROUPS.filter((a) => a.id !== 'all').map((arc) => (
              <option key={arc.id} value={arc.id}>
                {arc.number}: {arc.title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="font-mono text-[11px] text-slate-400">Content Category</label>
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value as ContentCategory)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100 font-mono focus:outline-none cursor-pointer"
          >
            {CONTENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="font-mono text-[11px] text-slate-400">Subcategory / Group</label>
          <input
            type="text"
            value={subcategory}
            onChange={(e) => onSubcategoryChange(e.target.value)}
            placeholder="e.g. Main Story - Web Novel Chapters"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100 focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="font-mono text-[11px] text-slate-400">Sort Order</label>
          <input
            type="number"
            value={order}
            onChange={(e) => onOrderChange(parseInt(e.target.value, 10) || 0)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100 font-mono focus:outline-none tabular-nums"
          />
        </div>
      </div>

      {/* Canonical Quote */}
      <div className="space-y-1.5">
        <label className="font-mono font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Quote className="w-3.5 h-3.5" style={{ color: themeColors.highlight }} />
          <span>Chapter Quote (Optional)</span>
        </label>
        <input
          type="text"
          value={quote}
          onChange={(e) => onQuoteChange(e.target.value)}
          placeholder='e.g. "No matter what happened before, Natsuki Subaru is my hero!"'
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 italic focus:outline-none"
        />
      </div>

      {/* What It's About */}
      <div className="space-y-1.5">
        <label
          className="font-mono font-semibold uppercase tracking-wider flex items-center gap-1.5"
          style={{ color: themeColors.highlight }}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>What It's About (Narrative Synopsis)</span>
        </label>
        <textarea
          rows={3}
          value={summary}
          onChange={(e) => onSummaryChange(e.target.value)}
          placeholder="Describe what happens in this chapter..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 leading-relaxed focus:outline-none"
          style={{ borderColor: `${themeColors.main}50` }}
        />
      </div>

      {/* Key Plot Points */}
      <div className="space-y-2">
        <label className="font-mono font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Key Plot Points & Highlights ({keyPoints.length})</span>
        </label>

        <div className="space-y-2">
          {keyPoints.map((pt, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <input
                type="text"
                value={pt}
                onChange={(e) => {
                  const val = e.target.value;
                  onKeyPointsChange((prev) => prev.map((p, i) => (i === idx ? val : p)));
                }}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
              />
              {allowReorderPlotPoints && (
                <>
                  <button
                    type="button"
                    onClick={() => handleMovePlotPoint(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    title="Move up"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMovePlotPoint(idx, 1)}
                    disabled={idx === keyPoints.length - 1}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    title="Move down"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() =>
                  onKeyPointsChange((prev) => prev.filter((_, i) => i !== idx))
                }
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-rose-400 hover:bg-rose-950/60 cursor-pointer"
                title="Remove plot point"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 pt-1">
          <input
            type="text"
            value={newPlotPoint}
            onChange={(e) => onNewPlotPointChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddPlotPoint();
              }
            }}
            placeholder="Add new key plot point..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddPlotPoint}
            className="px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/40 text-amber-300 font-mono font-bold cursor-pointer flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Characters Present */}
      <div className="space-y-2">
        <label className="font-mono font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" />
          <span>Characters Present ({characters.length})</span>
        </label>

        <div className="flex flex-wrap gap-1.5">
          {characters.map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-200"
            >
              <span>{char}</span>
              <button
                type="button"
                onClick={() =>
                  onCharactersChange((prev) => prev.filter((_, i) => i !== idx))
                }
                className="text-slate-400 hover:text-rose-400 cursor-pointer"
                title="Remove character"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={newCharacter}
            onChange={(e) => onNewCharacterChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCharacter();
              }
            }}
            placeholder="Add character (e.g. Rem, Emilia, Otto)..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddCharacter}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono font-bold cursor-pointer flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <label className="font-mono font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5" />
          <span>Chapter Tags ({tags.length})</span>
        </label>

        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-sky-300"
            >
              <span>#{tag}</span>
              <button
                type="button"
                onClick={() => onTagsChange((prev) => prev.filter((_, i) => i !== idx))}
                className="text-slate-400 hover:text-rose-400 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={newTag}
            onChange={(e) => onNewTagChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder="Add tag (e.g. Peak Chapter, Masterpiece)..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono font-bold cursor-pointer flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* RBD Checkpoint & Reading Guidance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="font-mono text-[11px] text-slate-400">
            RBD Checkpoint (Optional)
          </label>
          <input
            type="text"
            value={checkpoint}
            onChange={(e) => onCheckpointChange(e.target.value)}
            placeholder="e.g. Appa Merchant Kadomon Stand"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="font-mono text-[11px] text-slate-400">
            Reading Guidance (Optional)
          </label>
          <input
            type="text"
            value={safeNotice}
            onChange={(e) => onSafeNoticeChange(e.target.value)}
            placeholder="e.g. Safe to read right after Arc 3"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
          />
        </div>
      </div>
    </>
  );
};
