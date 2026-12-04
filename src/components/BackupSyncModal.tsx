import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  Upload,
  Check,
  FileJson,
  BookOpen,
  CheckSquare,
  AlertCircle,
} from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { ChapterEditsStore } from '../context/ChapterDataContext';
import { UserItemState } from '../types/tracker';

export type BackupScope = 'both' | 'progress' | 'edits';

interface ParsedBackupInfo {
  fileName: string;
  hasProgress: boolean;
  hasEdits: boolean;
  progressCount: number;
  editsSummary: string;
  userState?: Record<string, UserItemState>;
  chapterEdits?: Partial<ChapterEditsStore>;
}

interface BackupSyncModalProps {
  isOpen: boolean;
  initialTab?: 'export' | 'import';
  onClose: () => void;
  completedCount: number;
  totalCount: number;
  editsSummary: {
    editedCount: number;
    customCount: number;
    deletedCount: number;
  };
  onExport: (scope: BackupScope) => void;
  onImport: (
    scope: BackupScope,
    payload: {
      userState?: Record<string, UserItemState>;
      chapterEdits?: Partial<ChapterEditsStore>;
    }
  ) => void;
}

export const BackupSyncModal: React.FC<BackupSyncModalProps> = ({
  isOpen,
  initialTab = 'export',
  onClose,
  completedCount,
  totalCount,
  editsSummary,
  onExport,
  onImport,
}) => {
  const { themeColors } = useCustomization();
  const [activeTab, setActiveTab] = useState<'export' | 'import'>(initialTab);
  const [exportScope, setExportScope] = useState<BackupScope>('both');
  const [importScope, setImportScope] = useState<BackupScope>('both');
  const [parsedFile, setParsedFile] = useState<ParsedBackupInfo | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setParsedFile(null);
      setParseError(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError(null);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const raw = JSON.parse(String(ev.target?.result || ''));
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
          setParseError('Selected file is not a valid JSON backup object.');
          setParsedFile(null);
          return;
        }

        let userState: Record<string, UserItemState> | undefined;
        let chapterEdits: Partial<ChapterEditsStore> | undefined;

        if (raw.__rezeroBackupVersion === 2) {
          if (raw.userState && typeof raw.userState === 'object') {
            userState = raw.userState;
          }
          if (raw.chapterEdits && typeof raw.chapterEdits === 'object') {
            chapterEdits = raw.chapterEdits;
          }
        } else if (
          'chapterOverrides' in raw ||
          'loreOverrides' in raw ||
          'customChapters' in raw ||
          'deletedChapterIds' in raw
        ) {
          chapterEdits = raw as Partial<ChapterEditsStore>;
        } else {
          userState = raw as Record<string, UserItemState>;
        }

        const hasProgress = Boolean(userState && Object.keys(userState).length > 0);
        const hasEdits = Boolean(
          chapterEdits &&
            ((chapterEdits.chapterOverrides &&
              Object.keys(chapterEdits.chapterOverrides).length > 0) ||
              (chapterEdits.loreOverrides &&
                Object.keys(chapterEdits.loreOverrides).length > 0) ||
              (Array.isArray(chapterEdits.customChapters) &&
                chapterEdits.customChapters.length > 0) ||
              (Array.isArray(chapterEdits.deletedChapterIds) &&
                chapterEdits.deletedChapterIds.length > 0))
        );

        if (!hasProgress && !hasEdits) {
          setParseError('No progress or Chapter Codex edit records were found in this file.');
          setParsedFile(null);
          return;
        }

        const progressCount = userState
          ? Object.values(userState).filter((v) => Boolean(v?.completed)).length
          : 0;

        const overrideCount = Object.keys(chapterEdits?.chapterOverrides || {}).length;
        const loreCount = Object.keys(chapterEdits?.loreOverrides || {}).length;
        const customCount = chapterEdits?.customChapters?.length || 0;
        const deletedCount = chapterEdits?.deletedChapterIds?.length || 0;

        const editsParts = [];
        if (overrideCount || loreCount) editsParts.push(`${Math.max(overrideCount, loreCount)} edited`);
        if (customCount) editsParts.push(`${customCount} custom`);
        if (deletedCount) editsParts.push(`${deletedCount} deleted`);

        setParsedFile({
          fileName: file.name,
          hasProgress,
          hasEdits,
          progressCount,
          editsSummary: editsParts.length > 0 ? editsParts.join(', ') : 'Empty edit store',
          userState,
          chapterEdits,
        });

        if (hasProgress && hasEdits) {
          setImportScope('both');
        } else if (hasProgress) {
          setImportScope('progress');
        } else {
          setImportScope('edits');
        }
      } catch {
        setParseError('Could not parse JSON file. Ensure it is an uncorrupted backup.');
        setParsedFile(null);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div
        className="w-full max-w-lg rounded-2xl bg-slate-950 border shadow-2xl overflow-hidden text-slate-100"
        style={{ borderColor: `${themeColors.main}50` }}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: `${themeColors.main}20`,
                borderColor: `${themeColors.main}50`,
                color: themeColors.highlight,
              }}
            >
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Backup & Sync</h3>
              <p className="text-xs text-slate-400">
                Export or restore reading progress and Chapter Codex edits independently.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('export')}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 font-semibold cursor-pointer transition-colors ${
                activeTab === 'export' ? 'shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
              style={
                activeTab === 'export'
                  ? { backgroundColor: themeColors.main, color: themeColors.bg }
                  : undefined
              }
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('import')}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 font-semibold cursor-pointer transition-colors ${
                activeTab === 'import' ? 'shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
              style={
                activeTab === 'import'
                  ? { backgroundColor: themeColors.main, color: themeColors.bg }
                  : undefined
              }
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import JSON</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {activeTab === 'export' ? (
            <>
              <div className="space-y-2.5 text-xs">
                {[
                  {
                    id: 'both' as const,
                    title: 'Both (Full Backup)',
                    desc: `Saves all ${completedCount}/${totalCount} completed chapters, notes, highlights, and ${editsSummary.editedCount} edited / ${editsSummary.customCount} custom / ${editsSummary.deletedCount} deleted Codex items.`,
                    icon: CheckSquare,
                  },
                  {
                    id: 'progress' as const,
                    title: 'Reading Progress Only',
                    desc: `Exports only your chapter checkmarks, completion dates, favorites, and personal notes (${completedCount}/${totalCount} completed).`,
                    icon: Check,
                  },
                  {
                    id: 'edits' as const,
                    title: 'Chapter Codex Edits Only',
                    desc: `Exports only your renamed titles, synopses, plot points, custom chapters (${editsSummary.customCount}), and deleted items (${editsSummary.deletedCount}).`,
                    icon: BookOpen,
                  },
                ].map((opt) => {
                  const isSelected = exportScope === opt.id;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setExportScope(opt.id)}
                      className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                        isSelected
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                      style={
                        isSelected
                          ? { borderColor: themeColors.main, backgroundColor: `${themeColors.main}15` }
                          : undefined
                      }
                    >
                      <div
                        className="w-5 h-5 rounded-full border mt-0.5 shrink-0 flex items-center justify-center"
                        style={
                          isSelected
                            ? {
                                backgroundColor: themeColors.main,
                                borderColor: themeColors.highlight,
                                color: themeColors.bg,
                              }
                            : { borderColor: '#475569' }
                        }
                      >
                        {isSelected && <Icon className="w-3 h-3" />}
                      </div>
                      <div className="space-y-0.5">
                        <div className="font-bold text-white font-mono">{opt.title}</div>
                        <div className="text-[11px] text-slate-400 leading-relaxed">{opt.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800 font-mono text-xs">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExport(exportScope);
                    onClose();
                  }}
                  className="px-5 py-2 rounded-xl font-bold shadow-lg cursor-pointer flex items-center gap-1.5"
                  style={{ backgroundColor: themeColors.main, color: themeColors.bg }}
                >
                  <Download className="w-4 h-4" />
                  <span>Download Backup</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <label className="block p-5 rounded-xl border border-dashed border-slate-700 hover:border-slate-500 bg-slate-900/50 text-center cursor-pointer transition-colors">
                <Upload className="w-6 h-6 mx-auto mb-2" style={{ color: themeColors.highlight }} />
                <div className="text-xs font-semibold text-white">
                  {parsedFile ? parsedFile.fileName : 'Choose a Re:Zero JSON backup file'}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Supports full backups, progress-only, Codex edits-only, and legacy files
                </div>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>

              {parseError && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{parseError}</span>
                </div>
              )}

              {parsedFile && (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-[11px] space-y-1">
                    <div className="text-slate-400">
                      Detected Progress:{' '}
                      <span className={parsedFile.hasProgress ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                        {parsedFile.hasProgress ? `${parsedFile.progressCount} completed chapters` : 'None'}
                      </span>
                    </div>
                    <div className="text-slate-400">
                      Detected Codex Edits:{' '}
                      <span className={parsedFile.hasEdits ? 'text-sky-400 font-bold' : 'text-slate-500'}>
                        {parsedFile.hasEdits ? parsedFile.editsSummary : 'None'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {[
                      {
                        id: 'both' as const,
                        label: 'Import Both (Progress & Codex Edits)',
                        enabled: parsedFile.hasProgress && parsedFile.hasEdits,
                      },
                      {
                        id: 'progress' as const,
                        label: 'Import Progress Only (keep current Codex edits)',
                        enabled: parsedFile.hasProgress,
                      },
                      {
                        id: 'edits' as const,
                        label: 'Import Codex Edits Only (keep current reading progress)',
                        enabled: parsedFile.hasEdits,
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!opt.enabled}
                        onClick={() => setImportScope(opt.id)}
                        className={`w-full p-2.5 rounded-xl border text-left font-mono text-xs flex items-center gap-2.5 transition-colors ${
                          !opt.enabled
                            ? 'opacity-40 cursor-not-allowed bg-slate-950 border-slate-900 text-slate-600'
                            : importScope === opt.id
                            ? 'text-white cursor-pointer'
                            : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:border-slate-700 cursor-pointer'
                        }`}
                        style={
                          opt.enabled && importScope === opt.id
                            ? { borderColor: themeColors.main, backgroundColor: `${themeColors.main}15` }
                            : undefined
                        }
                      >
                        <div
                          className="w-4 h-4 rounded-full border shrink-0 flex items-center justify-center"
                          style={
                            opt.enabled && importScope === opt.id
                              ? {
                                  backgroundColor: themeColors.main,
                                  borderColor: themeColors.highlight,
                                  color: themeColors.bg,
                                }
                              : { borderColor: '#475569' }
                          }
                        >
                          {opt.enabled && importScope === opt.id && <Check className="w-2.5 h-2.5" />}
                        </div>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800 font-mono text-xs">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!parsedFile}
                  onClick={() => {
                    if (!parsedFile) return;
                    onImport(importScope, {
                      userState: parsedFile.userState,
                      chapterEdits: parsedFile.chapterEdits,
                    });
                    onClose();
                  }}
                  className="px-5 py-2 rounded-xl font-bold shadow-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                  style={{ backgroundColor: themeColors.main, color: themeColors.bg }}
                >
                  <Upload className="w-4 h-4" />
                  <span>Apply Restore</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
