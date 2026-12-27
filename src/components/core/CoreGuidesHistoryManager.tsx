import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Compass,
  History,
  Map as MapIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { defaultSiteSettings } from '@/data/defaultSiteSettings';
import type {
  CategorySlug,
  HeritageMilestone,
  HeritageSectionSettings,
  ItinerariesSectionSettings,
  Itinerary,
  ItineraryStop,
  LocalizedText,
  PlanVisitSectionSettings,
  VisitorEtiquetteTip,
} from '@/types/tourism';
import {
  AdminLockNotice,
  ImageUploadField,
  LocalizedInput,
  LocalizedTextarea,
  slugify,
} from '@/components/core/CoreUiHelpers';

type GuideTab = 'history' | 'itineraries' | 'plan';

function cloneOrDefault<T>(val: T | undefined, fallback: T): T {
  return JSON.parse(JSON.stringify(val ?? fallback)) as T;
}

export function CoreGuidesHistoryManager() {
  const { state, categories, hasPermission, saveSiteSettings } = useCms();
  const canEdit =
    hasPermission('manage_destinations') || hasPermission('manage_theme_footer');

  const [tab, setTab] = useState<GuideTab>('history');
  const [heritage, setHeritage] = useState<HeritageSectionSettings>(() =>
    cloneOrDefault(state.settings.heritageSection, defaultSiteSettings.heritageSection!)
  );
  const [itinerariesSec, setItinerariesSec] = useState<ItinerariesSectionSettings>(() =>
    cloneOrDefault(state.settings.itinerariesSection, defaultSiteSettings.itinerariesSection!)
  );
  const [planSec, setPlanSec] = useState<PlanVisitSectionSettings>(() =>
    cloneOrDefault(state.settings.planVisitSection, defaultSiteSettings.planVisitSection!)
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setHeritage(
      cloneOrDefault(state.settings.heritageSection, defaultSiteSettings.heritageSection!)
    );
    setItinerariesSec(
      cloneOrDefault(state.settings.itinerariesSection, defaultSiteSettings.itinerariesSection!)
    );
    setPlanSec(
      cloneOrDefault(state.settings.planVisitSection, defaultSiteSettings.planVisitSection!)
    );
  }, [
    state.settings.heritageSection,
    state.settings.itinerariesSection,
    state.settings.planVisitSection,
  ]);

  const notify = (text: string, kind: 'success' | 'error' = 'success') => {
    setFeedback({ kind, text });
    setTimeout(() => setFeedback(null), kind === 'error' ? 5000 : 3500);
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const normalizedItineraries: ItinerariesSectionSettings = {
        ...itinerariesSec,
        itineraries: itinerariesSec.itineraries.map((itin) => ({
          ...itin,
          slug: itin.slug || slugify(itin.title.en || itin.id),
        })),
      };

      await saveSiteSettings({
        ...state.settings,
        heritageSection: heritage,
        itinerariesSection: normalizedItineraries,
        planVisitSection: planSec,
      });
      notify(
        tab === 'history'
          ? 'Angat History timeline saved live!'
          : tab === 'itineraries'
          ? 'Suggested Itineraries saved live!'
          : 'Plan Your Visit & Visitor Guide saved live!'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    return copy;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            History, Trails &amp; Visitor Guide
          </h2>
          <p className="text-xs sm:text-sm text-ink-500">
            Edit Angat’s heritage timeline, day-trip itineraries, commute directions, and etiquette
            tips.
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold cursor-pointer self-start sm:self-auto disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {saving
                ? 'Saving...'
                : tab === 'history'
                ? 'Save Angat History'
                : tab === 'itineraries'
                ? 'Save Itineraries'
                : 'Save Visitor Guide'}
            </span>
          </button>
        )}
      </div>

      {!canEdit && <AdminLockNotice />}

      {/* Sub-tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'history' as const, label: `Angat History (${heritage.milestones.length})`, icon: History },
          { id: 'itineraries' as const, label: `Itineraries (${itinerariesSec.itineraries.length})`, icon: MapIcon },
          { id: 'plan' as const, label: 'Plan Your Visit', icon: Compass },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
              tab === id
                ? 'bg-navy-900 text-gold-300 border-navy-900'
                : 'bg-white text-ink-500 border-[#DDD6C7]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold ${
            feedback.kind === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* SUB-TAB 1: ANGAT HISTORY */}
      {tab === 'history' && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-xs space-y-4">
            <h3 className="font-editorial text-xl font-semibold text-navy-900 pb-2 border-b border-[#EFEAE0]">
              Section Heading
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LocalizedInput
                label="Eyebrow Label"
                value={heritage.eyebrow}
                disabled={!canEdit}
                onChange={(eyebrow) => setHeritage({ ...heritage, eyebrow })}
              />
              <LocalizedInput
                label="Section Title"
                value={heritage.title}
                disabled={!canEdit}
                onChange={(title) => setHeritage({ ...heritage, title })}
              />
            </div>
            <LocalizedTextarea
              label="Section Subtitle"
              value={heritage.description}
              disabled={!canEdit}
              onChange={(description) => setHeritage({ ...heritage, description })}
              rows={2}
            />
          </div>

          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-semibold text-navy-900">
              Timeline Milestones ({heritage.milestones.length})
            </h3>
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  const newItem: HeritageMilestone = {
                    id: `mile-${Date.now()}`,
                    eraLabel: 'New Era',
                    title: { en: 'Milestone Title', fil: '' },
                    narrative: { en: 'Share the historical story here.', fil: '' },
                    destinationSlug: state.destinations[0]?.slug ?? '',
                    imageUrl: '/images/destinations/sta-monica-parish-church.jpg',
                  };
                  setHeritage({ ...heritage, milestones: [...heritage.milestones, newItem] });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Milestone</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {heritage.milestones.map((m, idx) => (
              <div
                key={m.id}
                className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EFEAE0]">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-navy-900">
                    <span className="px-2.5 py-0.5 rounded-full bg-gold-400/25 text-[#8A6112] font-mono">
                      {m.eraLabel || `#${idx + 1}`}
                    </span>
                    <span>{m.title.en || 'Untitled Milestone'}</span>
                  </span>
                  {canEdit && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          setHeritage({
                            ...heritage,
                            milestones: moveItem(heritage.milestones, idx, -1),
                          })
                        }
                        className="p-1.5 rounded-lg border border-[#DDD6C7] text-ink-500 disabled:opacity-35 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === heritage.milestones.length - 1}
                        onClick={() =>
                          setHeritage({
                            ...heritage,
                            milestones: moveItem(heritage.milestones, idx, 1),
                          })
                        }
                        className="p-1.5 rounded-lg border border-[#DDD6C7] text-ink-500 disabled:opacity-35 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHeritage({
                            ...heritage,
                            milestones: heritage.milestones.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Remove milestone"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                      Year / Era Label
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={m.eraLabel}
                      onChange={(e) => {
                        const copy = [...heritage.milestones];
                        copy[idx] = { ...m, eraLabel: e.target.value };
                        setHeritage({ ...heritage, milestones: copy });
                      }}
                      placeholder="e.g. 1683, 1927 – 1945"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm font-bold text-navy-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                      Linked Destination (Optional)
                    </label>
                    <select
                      disabled={!canEdit}
                      value={m.destinationSlug}
                      onChange={(e) => {
                        const copy = [...heritage.milestones];
                        copy[idx] = { ...m, destinationSlug: e.target.value };
                        setHeritage({ ...heritage, milestones: copy });
                      }}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm bg-white"
                    >
                      <option value="">No linked destination</option>
                      {state.destinations.map((d) => (
                        <option key={d.slug} value={d.slug}>
                          {d.name.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <LocalizedInput
                  label="Milestone Title"
                  value={m.title}
                  disabled={!canEdit}
                  onChange={(title) => {
                    const copy = [...heritage.milestones];
                    copy[idx] = { ...m, title };
                    setHeritage({ ...heritage, milestones: copy });
                  }}
                />
                <LocalizedTextarea
                  label="Story / Narrative"
                  value={m.narrative}
                  disabled={!canEdit}
                  onChange={(narrative) => {
                    const copy = [...heritage.milestones];
                    copy[idx] = { ...m, narrative };
                    setHeritage({ ...heritage, milestones: copy });
                  }}
                  rows={3}
                />
                <ImageUploadField
                  label="Milestone Photo"
                  value={m.imageUrl}
                  folder="history"
                  disabled={!canEdit}
                  onChange={(imageUrl) => {
                    const copy = [...heritage.milestones];
                    copy[idx] = { ...m, imageUrl };
                    setHeritage({ ...heritage, milestones: copy });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: ITINERARIES */}
      {tab === 'itineraries' && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-xs space-y-4">
            <h3 className="font-editorial text-xl font-semibold text-navy-900 pb-2 border-b border-[#EFEAE0]">
              Homepage Teaser &amp; /itineraries Headers
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LocalizedInput
                label="Homepage Eyebrow"
                value={itinerariesSec.teaserEyebrow}
                disabled={!canEdit}
                onChange={(teaserEyebrow) => setItinerariesSec({ ...itinerariesSec, teaserEyebrow })}
              />
              <LocalizedInput
                label="Homepage Title"
                value={itinerariesSec.teaserTitle}
                disabled={!canEdit}
                onChange={(teaserTitle) => setItinerariesSec({ ...itinerariesSec, teaserTitle })}
              />
            </div>
            <LocalizedTextarea
              label="Homepage Subtitle"
              value={itinerariesSec.teaserDescription}
              disabled={!canEdit}
              onChange={(teaserDescription) =>
                setItinerariesSec({ ...itinerariesSec, teaserDescription })
              }
              rows={2}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EFEAE0]">
              <LocalizedInput
                label="/itineraries Page Eyebrow"
                value={itinerariesSec.pageEyebrow}
                disabled={!canEdit}
                onChange={(pageEyebrow) => setItinerariesSec({ ...itinerariesSec, pageEyebrow })}
              />
              <LocalizedInput
                label="/itineraries Page Title"
                value={itinerariesSec.pageTitle}
                disabled={!canEdit}
                onChange={(pageTitle) => setItinerariesSec({ ...itinerariesSec, pageTitle })}
              />
            </div>
            <LocalizedTextarea
              label="/itineraries Page Subtitle"
              value={itinerariesSec.pageSubtitle}
              disabled={!canEdit}
              onChange={(pageSubtitle) => setItinerariesSec({ ...itinerariesSec, pageSubtitle })}
              rows={2}
            />
          </div>

          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-semibold text-navy-900">
              Day-Trip Trails ({itinerariesSec.itineraries.length})
            </h3>
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  const newItin: Itinerary = {
                    id: `itin-${Date.now()}`,
                    slug: '',
                    title: { en: 'New Angat Day-Trip Trail', fil: '' },
                    subtitle: { en: 'Short summary of what visitors will experience.', fil: '' },
                    durationLabel: { en: 'Half Day · 4 Hours', fil: '' },
                    audienceLabel: { en: 'Families & Friends', fil: '' },
                    coverImage: '/images/destinations/angat-river.jpg',
                    accentCategory: (categories[0]?.slug ?? 'nature-based') as CategorySlug,
                    stops: state.destinations[0]
                      ? [
                          {
                            timeLabel: { en: '9:00 AM', fil: '9:00 NU' },
                            destinationSlug: state.destinations[0].slug,
                            activityNote: { en: 'Start your visit here.', fil: '' },
                          },
                        ]
                      : [],
                  };
                  setItinerariesSec({
                    ...itinerariesSec,
                    itineraries: [...itinerariesSec.itineraries, newItin],
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Itinerary</span>
              </button>
            )}
          </div>

          <div className="space-y-5">
            {itinerariesSec.itineraries.map((itin, idx) => {
              const updateItin = (partial: Partial<Itinerary>) => {
                const copy = [...itinerariesSec.itineraries];
                copy[idx] = { ...itin, ...partial };
                setItinerariesSec({ ...itinerariesSec, itineraries: copy });
              };

              return (
                <div
                  key={itin.id}
                  className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-xs space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EFEAE0]">
                    <span className="inline-flex items-center gap-2 font-editorial text-lg font-semibold text-navy-900">
                      <span className="px-2.5 py-0.5 rounded-full bg-navy-900 text-gold-300 text-[10px] font-sans font-bold">
                        Trail 0{idx + 1}
                      </span>
                      <span>{itin.title.en || 'Untitled Trail'}</span>
                    </span>
                    {canEdit && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setItinerariesSec({
                              ...itinerariesSec,
                              itineraries: moveItem(itinerariesSec.itineraries, idx, -1),
                            })
                          }
                          className="p-1.5 rounded-lg border border-[#DDD6C7] text-ink-500 disabled:opacity-35 cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === itinerariesSec.itineraries.length - 1}
                          onClick={() =>
                            setItinerariesSec({
                              ...itinerariesSec,
                              itineraries: moveItem(itinerariesSec.itineraries, idx, 1),
                            })
                          }
                          className="p-1.5 rounded-lg border border-[#DDD6C7] text-ink-500 disabled:opacity-35 cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setItinerariesSec({
                              ...itinerariesSec,
                              itineraries: itinerariesSec.itineraries.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Remove itinerary"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <LocalizedInput
                    label="Trail Title"
                    value={itin.title}
                    disabled={!canEdit}
                    onChange={(title) => updateItin({ title })}
                  />
                  <LocalizedTextarea
                    label="Trail Summary"
                    value={itin.subtitle}
                    disabled={!canEdit}
                    onChange={(subtitle) => updateItin({ subtitle })}
                    rows={2}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <LocalizedInput
                      label="Duration Badge"
                      value={itin.durationLabel}
                      disabled={!canEdit}
                      onChange={(durationLabel) => updateItin({ durationLabel })}
                    />
                    <LocalizedInput
                      label="Best For (Audience)"
                      value={itin.audienceLabel}
                      disabled={!canEdit}
                      onChange={(audienceLabel) => updateItin({ audienceLabel })}
                    />
                  </div>
                  <ImageUploadField
                    label="Cover Photo"
                    value={itin.coverImage}
                    folder="itineraries"
                    disabled={!canEdit}
                    onChange={(coverImage) => updateItin({ coverImage })}
                  />

                  {/* Stops Builder */}
                  <div className="pt-3 border-t border-[#EFEAE0] space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                        Itinerary Stops ({itin.stops.length})
                      </p>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => {
                            const newStop: ItineraryStop = {
                              timeLabel: { en: '12:00 PM', fil: '12:00 NT' },
                              destinationSlug: state.destinations[0]?.slug ?? '',
                              activityNote: { en: '', fil: '' },
                            };
                            updateItin({ stops: [...itin.stops, newStop] });
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-ivory-100 hover:bg-gold-400/25 border border-[#DDD6C7] text-[11px] font-bold text-navy-900 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add Stop
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      {itin.stops.map((stop, sIdx) => (
                        <div
                          key={`${itin.id}-stop-${sIdx}`}
                          className="rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#B88424]">
                              Stop {sIdx + 1}
                            </span>
                            {canEdit && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={sIdx === 0}
                                  onClick={() =>
                                    updateItin({ stops: moveItem(itin.stops, sIdx, -1) })
                                  }
                                  className="p-1 rounded border border-[#DDD6C7] bg-white text-ink-500 disabled:opacity-35 cursor-pointer"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={sIdx === itin.stops.length - 1}
                                  onClick={() =>
                                    updateItin({ stops: moveItem(itin.stops, sIdx, 1) })
                                  }
                                  className="p-1 rounded border border-[#DDD6C7] bg-white text-ink-500 disabled:opacity-35 cursor-pointer"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateItin({
                                      stops: itin.stops.filter((_, i) => i !== sIdx),
                                    })
                                  }
                                  className="p-1 rounded border border-red-200 bg-white text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <LocalizedInput
                              label="Suggested Time"
                              value={stop.timeLabel}
                              disabled={!canEdit}
                              onChange={(timeLabel) => {
                                const copy = [...itin.stops];
                                copy[sIdx] = { ...stop, timeLabel };
                                updateItin({ stops: copy });
                              }}
                            />
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold uppercase text-ink-500">
                                Destination
                              </label>
                              <select
                                disabled={!canEdit}
                                value={stop.destinationSlug}
                                onChange={(e) => {
                                  const copy = [...itin.stops];
                                  copy[sIdx] = { ...stop, destinationSlug: e.target.value };
                                  updateItin({ stops: copy });
                                }}
                                className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm bg-white"
                              >
                                {state.destinations.map((d) => (
                                  <option key={d.slug} value={d.slug}>
                                    {d.name.en}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <LocalizedTextarea
                            label="Activity Note"
                            value={stop.activityNote}
                            disabled={!canEdit}
                            onChange={(activityNote) => {
                              const copy = [...itin.stops];
                              copy[sIdx] = { ...stop, activityNote };
                              updateItin({ stops: copy });
                            }}
                            rows={2}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: PLAN YOUR VISIT & VISITOR GUIDE */}
      {tab === 'plan' && (
        <div className="space-y-5">
          {/* Homepage Banner */}
          <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-xs space-y-4">
            <h3 className="font-editorial text-xl font-semibold text-navy-900 pb-2 border-b border-[#EFEAE0]">
              Homepage Callout Banner (&ldquo;Ready for Your Journey?&rdquo;)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LocalizedInput
                label="Banner Eyebrow"
                value={planSec.bannerEyebrow}
                disabled={!canEdit}
                onChange={(bannerEyebrow) => setPlanSec({ ...planSec, bannerEyebrow })}
              />
              <LocalizedInput
                label="Button Label"
                value={planSec.bannerCta}
                disabled={!canEdit}
                onChange={(bannerCta) => setPlanSec({ ...planSec, bannerCta })}
              />
            </div>
            <LocalizedInput
              label="Banner Headline"
              value={planSec.bannerTitle}
              disabled={!canEdit}
              onChange={(bannerTitle) => setPlanSec({ ...planSec, bannerTitle })}
            />
            <LocalizedTextarea
              label="Banner Description"
              value={planSec.bannerDescription}
              disabled={!canEdit}
              onChange={(bannerDescription) => setPlanSec({ ...planSec, bannerDescription })}
              rows={2}
            />
          </div>

          {/* /plan-your-visit Page Header */}
          <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-xs space-y-4">
            <h3 className="font-editorial text-xl font-semibold text-navy-900 pb-2 border-b border-[#EFEAE0]">
              Visitor Guide Page Header (/plan-your-visit)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LocalizedInput
                label="Page Eyebrow"
                value={planSec.pageEyebrow}
                disabled={!canEdit}
                onChange={(pageEyebrow) => setPlanSec({ ...planSec, pageEyebrow })}
              />
              <LocalizedInput
                label="Getting Here Heading"
                value={planSec.gettingHereTitle}
                disabled={!canEdit}
                onChange={(gettingHereTitle) => setPlanSec({ ...planSec, gettingHereTitle })}
              />
            </div>
            <LocalizedInput
              label="Page Title"
              value={planSec.pageTitle}
              disabled={!canEdit}
              onChange={(pageTitle) => setPlanSec({ ...planSec, pageTitle })}
            />
            <LocalizedTextarea
              label="Page Subtitle"
              value={planSec.pageSubtitle}
              disabled={!canEdit}
              onChange={(pageSubtitle) => setPlanSec({ ...planSec, pageSubtitle })}
              rows={2}
            />
          </div>

          {/* Driving & Commute Steps */}
          {(
            [
              {
                key: 'byCar' as const,
                heading: 'By Private Vehicle Steps',
                titleField: 'byCarTitle' as const,
                stepsField: 'byCarSteps' as const,
              },
              {
                key: 'byCommute' as const,
                heading: 'By Public Commute Steps',
                titleField: 'byCommuteTitle' as const,
                stepsField: 'byCommuteSteps' as const,
              },
            ] as const
          ).map(({ key, heading, titleField, stepsField }) => {
            const steps: LocalizedText[] = planSec[stepsField];
            return (
              <div
                key={key}
                className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#EFEAE0]">
                  <h3 className="font-editorial text-xl font-semibold text-navy-900">{heading}</h3>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        setPlanSec({
                          ...planSec,
                          [stepsField]: [...steps, { en: '', fil: '' }],
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Step
                    </button>
                  )}
                </div>
                <LocalizedInput
                  label="Card Badge Title"
                  value={planSec[titleField]}
                  disabled={!canEdit}
                  onChange={(val) => setPlanSec({ ...planSec, [titleField]: val })}
                />
                <div className="space-y-3">
                  {steps.map((step, sIdx) => (
                    <div
                      key={`${key}-${sIdx}`}
                      className="rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-navy-900">
                          Step {sIdx + 1}
                        </span>
                        {canEdit && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={sIdx === 0}
                              onClick={() =>
                                setPlanSec({
                                  ...planSec,
                                  [stepsField]: moveItem(steps, sIdx, -1),
                                })
                              }
                              className="p-1 rounded border border-[#DDD6C7] bg-white text-ink-500 disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={sIdx === steps.length - 1}
                              onClick={() =>
                                setPlanSec({
                                  ...planSec,
                                  [stepsField]: moveItem(steps, sIdx, 1),
                                })
                              }
                              className="p-1 rounded border border-[#DDD6C7] bg-white text-ink-500 disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPlanSec({
                                  ...planSec,
                                  [stepsField]: steps.filter((_, i) => i !== sIdx),
                                })
                              }
                              className="p-1 rounded border border-red-200 bg-white text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                      <LocalizedTextarea
                        label="Instruction"
                        value={step}
                        disabled={!canEdit}
                        onChange={(val) => {
                          const copy = [...steps];
                          copy[sIdx] = val;
                          setPlanSec({ ...planSec, [stepsField]: copy });
                        }}
                        rows={2}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Etiquette Tips */}
          <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#EFEAE0]">
              <h3 className="font-editorial text-xl font-semibold text-navy-900">
                Heritage &amp; Eco-Tourism Etiquette Cards
              </h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => {
                    const newTip: VisitorEtiquetteTip = {
                      id: `tip-${Date.now()}`,
                      title: { en: 'New Visitor Tip', fil: '' },
                      body: { en: '', fil: '' },
                    };
                    setPlanSec({ ...planSec, tips: [...planSec.tips, newTip] });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Tip
                </button>
              )}
            </div>
            <LocalizedInput
              label="Section Heading"
              value={planSec.tipsTitle}
              disabled={!canEdit}
              onChange={(tipsTitle) => setPlanSec({ ...planSec, tipsTitle })}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {planSec.tips.map((tip, idx) => (
                <div
                  key={tip.id}
                  className="rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-navy-900">Tip #{idx + 1}</span>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          setPlanSec({
                            ...planSec,
                            tips: planSec.tips.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1 rounded border border-red-200 bg-white text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <LocalizedInput
                    label="Tip Title"
                    value={tip.title}
                    disabled={!canEdit}
                    onChange={(title) => {
                      const copy = [...planSec.tips];
                      copy[idx] = { ...tip, title };
                      setPlanSec({ ...planSec, tips: copy });
                    }}
                  />
                  <LocalizedTextarea
                    label="Tip Body"
                    value={tip.body}
                    disabled={!canEdit}
                    onChange={(body) => {
                      const copy = [...planSec.tips];
                      copy[idx] = { ...tip, body };
                      setPlanSec({ ...planSec, tips: copy });
                    }}
                    rows={3}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Tourism Office Note & Maps URL */}
          <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-xs space-y-4">
            <h3 className="font-editorial text-xl font-semibold text-navy-900 pb-2 border-b border-[#EFEAE0]">
              Tourism Office Card Note
            </h3>
            <p className="text-xs text-ink-500">
              Office name, address, hours, phone, email, and Facebook page are edited under{' '}
              <strong>Theme, Logos &amp; Footer</strong> so they stay synced everywhere.
            </p>
            <LocalizedTextarea
              label="Helper Message"
              value={planSec.officeNote}
              disabled={!canEdit}
              onChange={(officeNote) => setPlanSec({ ...planSec, officeNote })}
              rows={2}
            />
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Municipal Hall Google Maps URL
              </label>
              <input
                type="url"
                disabled={!canEdit}
                value={planSec.googleMapsHallUrl}
                onChange={(e) => setPlanSec({ ...planSec, googleMapsHallUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-xs sm:text-sm font-mono"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
