import React, { useState, useEffect } from 'react';
import { ARC_GROUPS } from '../data';
import { ContentCategory, TrackerItem } from '../types/tracker';
import { useChapterData } from '../context/ChapterDataContext';
import { useCustomization } from '../context/CustomizationContext';
import { ChapterEditorFields } from './ChapterEditorFields';
import { X, Plus, Heart, RotateCcw, Trash2, BookOpen } from 'lucide-react';

interface AddChapterModalProps {
  isOpen: boolean;
  initialArcId?: string;
  onClose: () => void;
  onCreated: (created: TrackerItem, options: { completed: boolean; highlight: boolean }) => void;
}

export const AddChapterModal: React.FC<AddChapterModalProps> = ({
  isOpen,
  initialArcId = 'arc3',
  onClose,
  onCreated,
}) => {
  const { themeColors } = useCustomization();
  const { chapters, addChapter } = useChapterData();

  const [title, setTitle] = useState('');
  const [arcId, setArcId] = useState(initialArcId === 'all' ? 'arc3' : initialArcId);
  const [category, setCategory] = useState<ContentCategory>('Main Story');
  const [subcategory, setSubcategory] = useState('Main Story - Web Novel Chapters');
  const [order, setOrder] = useState<number>(1);
  const [highlight, setHighlight] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [summary, setSummary] = useState('');
  const [keyPoints, setKeyPoints] = useState<string[]>([]);
  const [newPlotPoint, setNewPlotPoint] = useState('');
  const [characters, setCharacters] = useState<string[]>(['Subaru Natsuki']);
  const [newCharacter, setNewCharacter] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [quote, setQuote] = useState('');
  const [checkpoint, setCheckpoint] = useState('');
  const [safeNotice, setSafeNotice] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const targetArc = initialArcId === 'all' ? 'arc3' : initialArcId;
    setArcId(targetArc);
    const arcChapters = chapters.filter((c) => c.arcId === targetArc);
    const maxOrder = arcChapters.reduce((max, c) => Math.max(max, c.order || 0), 0);
    setOrder(maxOrder + 1);
    setTitle('');
    setCategory('Main Story');
    setSubcategory(arcChapters[0]?.subcategory || 'Custom Chapter Entries');
    setHighlight(false);
    setCompleted(false);
    setSummary('');
    setKeyPoints([]);
    setNewPlotPoint('');
    setCharacters(['Subaru Natsuki']);
    setNewCharacter('');
    setTags([]);
    setNewTag('');
    setQuote('');
    setCheckpoint('');
    setSafeNotice('');
  }, [isOpen, initialArcId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const selectedArc = ARC_GROUPS.find((a) => a.id === arcId);
    const existingArcTitle = chapters.find((c) => c.arcId === arcId)?.arcTitle;
    const arcTitle =
      existingArcTitle ||
      (selectedArc
        ? `${selectedArc.number}: ${selectedArc.title} (${selectedArc.subtitle})`
        : arcId);

    const finalKeyPoints = [
      ...keyPoints,
      ...(newPlotPoint.trim() ? [newPlotPoint.trim()] : []),
    ];
    const finalChars = [
      ...characters,
      ...(newCharacter.trim() && !characters.includes(newCharacter.trim())
        ? [newCharacter.trim()]
        : []),
    ];
    const finalTags = [
      ...tags,
      ...(newTag.trim() && !tags.includes(newTag.trim()) ? [newTag.trim()] : []),
    ];

    const created = addChapter(
      {
        arcId,
        arcTitle,
        category,
        subcategory: subcategory.trim() || undefined,
        title: title.trim(),
        order,
        highlight,
        safeToReadNotice: safeNotice.trim() || undefined,
      },
      {
        summary: summary.trim() || `Chapter entry in ${arcTitle.split(':')[0]}.`,
        keyPoints: finalKeyPoints,
        characters: finalChars,
        tags: finalTags,
        quote: quote.trim() || undefined,
        checkpoint: checkpoint.trim() || undefined,
      }
    );

    onCreated(created, { completed, highlight });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-slate-950 border shadow-2xl overflow-hidden text-slate-100"
        style={{ borderColor: `${themeColors.main}50` }}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-900/80 shrink-0">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center border"
              style={{
                backgroundColor: `${themeColors.main}20`,
                borderColor: `${themeColors.main}50`,
                color: themeColors.highlight,
              }}
            >
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Add New Chapter to Codex</h3>
              <p className="text-xs text-slate-400">
                Create a custom chapter, side story, or milestone with full synopsis & plot points.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setHighlight(!highlight)}
              className={`px-3 py-1.5 rounded-lg border font-mono font-bold cursor-pointer flex items-center gap-1.5 ${
                highlight
                  ? 'bg-amber-950/70 border-amber-500 text-amber-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${highlight ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
              <span>{highlight ? 'Favorited ♥' : 'Mark as Favorite'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCompleted(!completed)}
              className={`px-3 py-1.5 rounded-lg border font-mono font-bold cursor-pointer ${
                completed
                  ? 'bg-sky-950/70 border-sky-500 text-sky-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              {completed ? '✓ Start Marked Completed' : 'Start Unread'}
            </button>
          </div>

          <ChapterEditorFields
            title={title}
            onTitleChange={setTitle}
            titleRequired
            titlePlaceholder="e.g. Chapter 71: The Sloth Subjugation Begins"
            arcId={arcId}
            onArcIdChange={setArcId}
            category={category}
            onCategoryChange={setCategory}
            subcategory={subcategory}
            onSubcategoryChange={setSubcategory}
            order={order}
            onOrderChange={setOrder}
            summary={summary}
            onSummaryChange={setSummary}
            keyPoints={keyPoints}
            onKeyPointsChange={setKeyPoints}
            newPlotPoint={newPlotPoint}
            onNewPlotPointChange={setNewPlotPoint}
            characters={characters}
            onCharactersChange={setCharacters}
            newCharacter={newCharacter}
            onNewCharacterChange={setNewCharacter}
            tags={tags}
            onTagsChange={setTags}
            newTag={newTag}
            onNewTagChange={setNewTag}
            quote={quote}
            onQuoteChange={setQuote}
            checkpoint={checkpoint}
            onCheckpointChange={setCheckpoint}
            safeNotice={safeNotice}
            onSafeNoticeChange={setSafeNotice}
            allowReorderPlotPoints={false}
          />
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-end gap-2 font-mono text-xs shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl font-bold shadow-lg cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            style={{
              backgroundColor: themeColors.main,
              color: themeColors.bg,
            }}
          >
            <Plus className="w-4 h-4" />
            <span>Create Chapter</span>
          </button>
        </div>
      </form>
    </div>
  );
};

interface DeletedChaptersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast?: (msg: string) => void;
}

export const DeletedChaptersModal: React.FC<DeletedChaptersModalProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const { themeColors } = useCustomization();
  const { deletedChapters, restoreChapter, restoreAllDeleted } = useChapterData();

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[80vh] flex flex-col rounded-2xl bg-slate-950 border shadow-2xl overflow-hidden text-slate-100"
        style={{ borderColor: `${themeColors.main}50` }}
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-900/80">
          <div className="flex items-center gap-2.5">
            <Trash2 className="w-5 h-5 text-rose-400" />
            <div>
              <h3 className="text-base font-bold text-white">Deleted Built-In Chapters</h3>
              <p className="text-xs text-slate-400">
                Restore any removed chapters back into your Chapter Codex.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {deletedChapters.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 font-mono">
              No deleted built-in chapters.
            </div>
          ) : (
            deletedChapters.map((ch) => (
              <div
                key={ch.id}
                className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{ch.title}</div>
                  <div className="text-[11px] text-slate-400 truncate">{ch.arcTitle}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    restoreChapter(ch.id);
                    onShowToast?.(`Restored "${ch.title}"`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-emerald-300 cursor-pointer shrink-0 flex items-center gap-1 whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restore</span>
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between gap-2 font-mono text-xs">
          {deletedChapters.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                restoreAllDeleted();
                onShowToast?.('Restored all deleted chapters!');
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore All ({deletedChapters.length})</span>
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
