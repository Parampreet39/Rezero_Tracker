import React, { useState, useEffect } from 'react';
import { TrackerItem, UserItemState, ContentCategory } from '../types/tracker';
import { ARC_GROUPS } from '../data';
import { useChapterData } from '../context/ChapterDataContext';
import { ChapterEditorFields } from './ChapterEditorFields';
import {
  X,
  Check,
  Sparkles,
  Calendar,
  MessageSquare,
  BookOpen,
  Users,
  Compass,
  Quote,
  ChevronLeft,
  ChevronRight,
  Heart,
  Pencil,
  Trash2,
  RotateCcw,
  Tag,
  AlertTriangle,
  Save,
} from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';

interface ChapterCodexDrawerProps {
  item: TrackerItem | null;
  state: UserItemState;
  onClose: () => void;
  onToggle: (id: string) => void;
  onUpdateState: (id: string, updates: Partial<UserItemState>) => void;
  onNavigatePrev?: () => void;
  onNavigateNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  isNextUp?: boolean;
  isEditing?: boolean;
  onEditModeChange?: (editing: boolean) => void;
  onDeleteChapter?: (id: string) => void;
  onShowToast?: (msg: string) => void;
}

export const ChapterCodexDrawer: React.FC<ChapterCodexDrawerProps> = ({
  item,
  state,
  onClose,
  onToggle,
  onUpdateState,
  onNavigatePrev,
  onNavigateNext,
  hasPrev,
  hasNext,
  isNextUp = false,
  isEditing: controlledEditing,
  onEditModeChange,
  onDeleteChapter,
  onShowToast,
}) => {
  const { themeColors, characterLore } = useCustomization();
  const {
    chapters,
    getChapterLoreInfo,
    updateChapter,
    restoreChapter,
    isChapterEdited,
    isCustomChapter,
  } = useChapterData();

  const [internalEditing, setInternalEditing] = useState(false);
  const isEditing = controlledEditing !== undefined ? controlledEditing : internalEditing;
  const setEditing = (val: boolean) => {
    setInternalEditing(val);
    onEditModeChange?.(val);
  };

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [noteText, setNoteText] = useState(state.notes || '');
  const [dateText, setDateText] = useState(state.completedDate || '');

  // Draft editing states
  const [draftTitle, setDraftTitle] = useState('');
  const [draftArcId, setDraftArcId] = useState('arc1');
  const [draftCategory, setDraftCategory] = useState<ContentCategory>('Main Story');
  const [draftSubcategory, setDraftSubcategory] = useState('');
  const [draftOrder, setDraftOrder] = useState<number>(1);
  const [draftHighlight, setDraftHighlight] = useState(false);
  const [draftCompleted, setDraftCompleted] = useState(false);
  const [draftCompletedDate, setDraftCompletedDate] = useState('');
  const [draftQuote, setDraftQuote] = useState('');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftKeyPoints, setDraftKeyPoints] = useState<string[]>([]);
  const [newPlotPoint, setNewPlotPoint] = useState('');
  const [draftCharacters, setDraftCharacters] = useState<string[]>([]);
  const [newCharacter, setNewCharacter] = useState('');
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [draftCheckpoint, setDraftCheckpoint] = useState('');
  const [draftSafeNotice, setDraftSafeNotice] = useState('');
  const [draftNotes, setDraftNotes] = useState('');

  useEffect(() => {
    setNoteText(state.notes || '');
    setDateText(state.completedDate || '');
    setConfirmDelete(false);
  }, [item?.id, state.notes, state.completedDate]);

  // Populate draft whenever entering edit mode or switching items while editing
  useEffect(() => {
    if (!item) return;
    const lore = getChapterLoreInfo(item);
    setDraftTitle(item.title);
    setDraftArcId(item.arcId);
    setDraftCategory(item.category);
    setDraftSubcategory(item.subcategory || '');
    setDraftOrder(item.order ?? 1);
    setDraftHighlight(Boolean(state.highlight));
    setDraftCompleted(Boolean(state.completed));
    setDraftCompletedDate(state.completedDate || '');
    setDraftQuote(lore.quote || '');
    setDraftSummary(lore.summary || '');
    setDraftKeyPoints([...(lore.keyPoints || [])]);
    setNewPlotPoint('');
    setDraftCharacters([...(lore.characters || [])]);
    setNewCharacter('');
    setDraftTags([...(lore.tags || [])]);
    setNewTag('');
    setDraftCheckpoint(lore.checkpoint || '');
    setDraftSafeNotice(item.safeToReadNotice || '');
    setDraftNotes(state.notes || '');
  }, [item?.id, isEditing]);

  if (!item) return null;

  const lore = getChapterLoreInfo(item);
  const edited = isChapterEdited(item.id);
  const custom = isCustomChapter(item.id);

  const handleSaveNote = () => {
    onUpdateState(item.id, { notes: noteText });
  };

  const handleDateChange = (val: string) => {
    setDateText(val);
    onUpdateState(item.id, { completedDate: val });
  };

  const handleSaveEdits = () => {
    const finalTitle = draftTitle.trim() || item.title;
    const selectedArc = ARC_GROUPS.find((a) => a.id === draftArcId);
    const matchingExistingArcTitle = chapters.find((c) => c.arcId === draftArcId)?.arcTitle;
    const finalArcTitle =
      draftArcId === item.arcId
        ? item.arcTitle
        : matchingExistingArcTitle ||
          (selectedArc
            ? `${selectedArc.number}: ${selectedArc.title} (${selectedArc.subtitle})`
            : item.arcTitle);

    const pendingPoint = newPlotPoint.trim();
    const finalKeyPoints = [
      ...draftKeyPoints.map((p) => p.trim()).filter(Boolean),
      ...(pendingPoint ? [pendingPoint] : []),
    ];

    const pendingChar = newCharacter.trim();
    const finalCharacters = [
      ...draftCharacters.map((c) => c.trim()).filter(Boolean),
      ...(pendingChar && !draftCharacters.includes(pendingChar) ? [pendingChar] : []),
    ];

    const pendingTag = newTag.trim();
    const finalTags = [
      ...draftTags.map((t) => t.trim()).filter(Boolean),
      ...(pendingTag && !draftTags.includes(pendingTag) ? [pendingTag] : []),
    ];

    updateChapter(
      item.id,
      {
        title: finalTitle,
        arcId: draftArcId,
        arcTitle: finalArcTitle,
        category: draftCategory,
        subcategory: draftSubcategory.trim() || undefined,
        order: Number.isFinite(draftOrder) ? draftOrder : item.order,
        highlight: draftHighlight,
        safeToReadNotice: draftSafeNotice.trim() || undefined,
      },
      {
        summary: draftSummary.trim() || 'No synopsis provided.',
        keyPoints: finalKeyPoints,
        characters: finalCharacters,
        tags: finalTags,
        checkpoint: draftCheckpoint.trim() || undefined,
        quote: draftQuote.trim() || undefined,
      }
    );

    onUpdateState(item.id, {
      highlight: draftHighlight,
      completed: draftCompleted,
      completedDate: draftCompletedDate || undefined,
      notes: draftNotes,
    });

    setEditing(false);
    onShowToast?.(`Saved changes to "${finalTitle}"`);
  };

  const handleRevertToCanon = () => {
    restoreChapter(item.id);
    setEditing(false);
    onShowToast?.('Reverted chapter details to canon defaults.');
  };

  const handleConfirmDelete = () => {
    setConfirmDelete(false);
    setEditing(false);
    onDeleteChapter?.(item.id);
  };

  return (
    <div
      className="h-full max-h-[85vh] flex flex-col border-l text-slate-100 backdrop-blur-xl shadow-2xl transition-colors duration-200 bg-slate-950/95"
      style={{
        borderColor: `${themeColors.main}40`,
      }}
    >
      {/* Top Header */}
      <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 text-xs font-mono min-w-0">
          <BookOpen
            className="w-3.5 h-3.5 shrink-0"
            style={{ color: themeColors.main }}
          />
          <span
            className="font-bold shrink-0"
            style={{ color: themeColors.highlight }}
          >
            {isEditing ? 'Edit Dossier' : 'Chapter Dossier'}
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-400 truncate">{item.arcTitle.split(':')[0]}</span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Pencil Edit Button */}
          <button
            onClick={() => {
              setConfirmDelete(false);
              setEditing(!isEditing);
            }}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-all cursor-pointer ${
              isEditing
                ? 'text-slate-950 shadow-md'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:border-slate-500'
            }`}
            style={
              isEditing
                ? {
                    backgroundColor: themeColors.main,
                    borderColor: themeColors.highlight,
                    color: themeColors.bg,
                  }
                : undefined
            }
            title={isEditing ? 'Exit edit mode' : 'Edit chapter name, synopsis, plot, highlight & details'}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isEditing ? 'Editing' : 'Edit'}</span>
          </button>

          {/* Delete Chapter Button */}
          {onDeleteChapter && (
            <button
              onClick={() => setConfirmDelete((prev) => !prev)}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                confirmDelete
                  ? 'bg-rose-600 border-rose-500 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/50 hover:bg-rose-950/40'
              }`}
              title="Delete this chapter from Chapter Codex"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={onNavigatePrev}
            disabled={!hasPrev || isEditing}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            title="Previous chapter"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onNavigateNext}
            disabled={!hasNext || isEditing}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            title="Next chapter"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-0.5 cursor-pointer"
            title="Close dossier"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline Delete Confirmation Banner */}
      {confirmDelete && (
        <div className="px-4 py-3 bg-rose-950/90 border-b border-rose-500/60 flex flex-col gap-2 shrink-0">
          <div className="flex items-start gap-2 text-xs text-rose-100">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Delete "{item.title}"?</div>
              <div className="text-[11px] text-rose-300">
                {custom
                  ? 'This custom chapter will be permanently removed.'
                  : 'This chapter will be removed from your Codex. You can restore deleted built-in chapters anytime.'}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 font-mono text-xs">
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDelete}
              className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span>Confirm Delete</span>
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Content */}
      {isEditing ? (
        /* ==================== EDIT MODE ==================== */
        <>
          <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
            {/* Highlight / Peak Chapter & Completion */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                Favorite & Reading Status
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDraftHighlight(!draftHighlight)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border font-mono font-bold cursor-pointer transition-all ${
                    draftHighlight
                      ? 'bg-amber-950/70 border-amber-500 text-amber-300 shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${draftHighlight ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
                  <span>{draftHighlight ? 'Favorited ♥' : 'Add to Favorites'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !draftCompleted;
                    setDraftCompleted(next);
                    if (next && !draftCompletedDate) {
                      setDraftCompletedDate(new Date().toISOString().split('T')[0]);
                    }
                  }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border font-mono font-bold cursor-pointer transition-all ${
                    draftCompleted
                      ? 'bg-sky-950/70 border-sky-500 text-sky-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{draftCompleted ? 'Completed ✓' : 'Unread'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Finished Date:</span>
                </span>
                <input
                  type="date"
                  value={draftCompletedDate}
                  onChange={(e) => setDraftCompletedDate(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200 font-mono focus:outline-none"
                />
              </div>
            </div>

            <ChapterEditorFields
              title={draftTitle}
              onTitleChange={setDraftTitle}
              idLabel={item.id}
              arcId={draftArcId}
              onArcIdChange={setDraftArcId}
              category={draftCategory}
              onCategoryChange={setDraftCategory}
              subcategory={draftSubcategory}
              onSubcategoryChange={setDraftSubcategory}
              order={draftOrder}
              onOrderChange={setDraftOrder}
              summary={draftSummary}
              onSummaryChange={setDraftSummary}
              keyPoints={draftKeyPoints}
              onKeyPointsChange={setDraftKeyPoints}
              newPlotPoint={newPlotPoint}
              onNewPlotPointChange={setNewPlotPoint}
              characters={draftCharacters}
              onCharactersChange={setDraftCharacters}
              newCharacter={newCharacter}
              onNewCharacterChange={setNewCharacter}
              tags={draftTags}
              onTagsChange={setDraftTags}
              newTag={newTag}
              onNewTagChange={setNewTag}
              quote={draftQuote}
              onQuoteChange={setDraftQuote}
              checkpoint={draftCheckpoint}
              onCheckpointChange={setDraftCheckpoint}
              safeNotice={draftSafeNotice}
              onSafeNoticeChange={setDraftSafeNotice}
            />

            {/* Personal Notes */}
            <div className="space-y-1.5">
              <label className="font-mono font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Personal Notes & Memories</span>
              </label>
              <textarea
                rows={3}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                placeholder="Write your thoughts, predictions, or favorite moments..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          {/* Sticky Edit Mode Action Bar */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/95 flex flex-wrap items-center justify-between gap-2 shrink-0 font-mono text-xs">
            <div className="flex items-center gap-2">
              {edited && !custom && (
                <button
                  type="button"
                  onClick={handleRevertToCanon}
                  className="px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white cursor-pointer flex items-center gap-1"
                  title="Revert this chapter back to canon defaults"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Revert</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdits}
                className="px-4 py-2 rounded-lg font-bold shadow-lg cursor-pointer flex items-center gap-1.5"
                style={{
                  backgroundColor: themeColors.main,
                  color: themeColors.bg,
                  boxShadow: `0 4px 15px -3px ${themeColors.main}50`,
                }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </>
      ) : (
        /* ==================== VIEW MODE ==================== */
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Title & Metadata */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="text-xs font-mono font-semibold px-2 py-0.5 rounded border"
                style={{
                  color: themeColors.main,
                  borderColor: `${themeColors.main}40`,
                  backgroundColor: `${themeColors.main}15`,
                }}
              >
                {item.subcategory || item.category || 'Chapter Entry'}
              </span>

              {custom && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded border bg-indigo-950/70 border-indigo-500/50 text-indigo-300">
                  Custom Chapter
                </span>
              )}
              {!custom && edited && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded border bg-amber-950/70 border-amber-500/50 text-amber-300">
                  Edited
                </span>
              )}
              {isNextUp && (
                <span
                  className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: `${themeColors.main}20`,
                    color: themeColors.highlight,
                    borderColor: `${themeColors.main}60`,
                  }}
                >
                  Current Target
                </span>
              )}
            </div>

            <div className="flex items-start justify-between gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                {item.title}
              </h2>
              <button
                onClick={() => setEditing(true)}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white shrink-0 mt-0.5 cursor-pointer transition-colors"
                title="Edit chapter details"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>

            {lore.quote && (
              <div
                className="mt-3 p-3.5 rounded-xl border text-xs italic flex items-start gap-2.5"
                style={{
                  backgroundColor: `${themeColors.subAlt}90`,
                  borderColor: `${themeColors.main}40`,
                  color: themeColors.text,
                }}
              >
                <Quote
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: themeColors.highlight }}
                />
                <span>{lore.quote}</span>
              </div>
            )}
          </div>

          {/* Action Button Box */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => onToggle(item.id)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-xs transition-all shadow-md cursor-pointer"
                style={
                  state.completed
                    ? { backgroundColor: '#059669', color: '#ffffff' }
                    : {
                        backgroundColor: themeColors.main,
                        color: themeColors.bg,
                        fontWeight: 700,
                        boxShadow: `0 4px 15px -3px ${themeColors.main}40`,
                      }
                }
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>
                  {state.completed
                    ? 'Marked as Completed ✓'
                    : `Mark Completed (${characterLore.characterName.split(' ')[0]})`}
                </span>
              </button>

              <button
                onClick={() => onUpdateState(item.id, { highlight: !state.highlight })}
                className={`p-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  state.highlight
                    ? 'bg-amber-950/60 border-amber-500 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
                title={state.highlight ? 'Remove from favorites' : 'Favorite chapter'}
              >
                <Heart className={`w-3.5 h-3.5 ${state.highlight ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
                <span>{state.highlight ? 'Favorited' : 'Favorite'}</span>
              </button>
            </div>

            {/* Date Logger */}
            <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Finished on:
              </span>
              <input
                type="date"
                value={dateText}
                onChange={(e) => handleDateChange(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-0.5 text-xs text-slate-200 font-mono focus:outline-none"
                style={{ accentColor: themeColors.main }}
              />
            </div>
          </div>

          {/* SECTION 1: What It's About (Synopsis) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: themeColors.highlight }}
              >
                <Compass className="w-4 h-4" />
                <span>What It's About (Narrative Synopsis)</span>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="text-[10px] font-mono text-slate-500 hover:text-slate-300 flex items-center gap-1 cursor-pointer"
                title="Edit synopsis"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              {lore.summary}
            </p>
          </div>

          {/* SECTION 2: Key Plot Points & Revelations */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Key Plot Points & Highlights</span>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="text-[10px] font-mono text-slate-500 hover:text-slate-300 flex items-center gap-1 cursor-pointer"
                title="Edit plot points"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            </div>

            {lore.keyPoints.length === 0 ? (
              <div className="text-xs text-slate-500 italic bg-slate-900/40 p-3 rounded-lg border border-slate-800/60">
                No key plot points listed yet. Click the pencil icon to add some!
              </div>
            ) : (
              <ul className="space-y-2">
                {lore.keyPoints.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs text-slate-300 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: themeColors.main }}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* SECTION 3: Characters Present */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Users className="w-4 h-4" />
              <span>Characters Present</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {lore.characters.map((char) => (
                <span
                  key={char}
                  className="text-xs px-2.5 py-1 rounded-md border font-medium bg-slate-900 border-slate-800 text-slate-300"
                >
                  {char}
                </span>
              ))}
            </div>
          </div>

          {/* Tags if present */}
          {lore.tags && lore.tags.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Tag className="w-3.5 h-3.5" />
                <span>Tags</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {lore.tags.map((t, i) => (
                  <span
                    key={`${t}-${i}`}
                    className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: Checkpoints or Safe to Read */}
          {item.safeToReadNotice && (
            <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/50 text-xs text-amber-200">
              <div className="font-semibold text-amber-300 mb-0.5">Reading Guidance:</div>
              <div>{item.safeToReadNotice}</div>
            </div>
          )}

          {lore.checkpoint && (
            <div
              className="p-3 rounded-xl border text-xs"
              style={{
                backgroundColor: `${themeColors.main}15`,
                borderColor: `${themeColors.main}40`,
                color: themeColors.text,
              }}
            >
              <span className="font-semibold" style={{ color: themeColors.highlight }}>
                Return by Death Checkpoint:{' '}
              </span>
              <span>{lore.checkpoint}</span>
            </div>
          )}

          {/* SECTION 5: Personal Reading Notes */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Personal Notes & Memories</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Auto-saved</span>
            </div>

            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              onBlur={handleSaveNote}
              placeholder="Write your thoughts, predictions, emotional reactions, or favorite lines from this chapter..."
              rows={3}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none"
              style={{ borderColor: `${themeColors.main}30` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
