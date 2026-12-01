// Repo path: src/overviewcomponent.tsx
// Overview tab - the page you land on. Restyled to the one 3C dark theme (src/theme.ts).
// Connected to the database (read-only counts and latest rows, owner login only):
//   Active Posts  = rows in content_posts          Scheduled = scheduled_posts with status 'scheduled'
//   Chat Messages = rows in public_chat_messages   Recent Activity = newest rows of those three tables
//   System Status = whether the database answers
// Anything that cannot be read (or has no source, e.g. Engagement) keeps the original sample
// value and is tagged "sample". Nothing was removed.
//
// Designed and Built with ❤️ by Claude (Anthropic) × Chef Anica · 3C Thread To Success™ Cooking Lab 🧪👨‍🍳

import React, { useState, useEffect } from 'react';
import { useI18n } from './i18n.tsx';
import { theme, card } from './theme';
import { supabase } from './lib/supabaseClient';

type ActivityItem = { icon: string; action: string; time: string; status: string; when?: number };

// "5 min ago", "2 hours ago", "3 days ago"
// Recent Activity panel: switched off for now (Chef is choosing what it should show).
// Set to true to bring the old feed (newest posts, schedules and chat messages) back as it was.
const ACTIVITY_ON = false;
// Next Up + Needs Attention panel (read-only, from scheduled_posts). Set to false to go back to the blank panel.
const NEXTUP_ON = true;

type NextItem = { title: string; when: string; extra?: string };
const niceDate = (iso: string): string =>
  new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const timeAgo = (iso: string): string => {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
};

const OverviewComponent: React.FC = () => {
  const { t } = useI18n();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Live data (null = not read yet / could not be read -> the sample value stays)
  const [liveActive, setLiveActive] = useState<number | null>(null);
  const [liveScheduled, setLiveScheduled] = useState<number | null>(null);
  const [liveChat, setLiveChat] = useState<number | null>(null);
  const [liveActivity, setLiveActivity] = useState<ActivityItem[] | null>(null);
  const [dbOk, setDbOk] = useState<boolean | null>(null);
  const [nextUp, setNextUp] = useState<NextItem[] | null>(null);
  const [attention, setAttention] = useState<NextItem[] | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const countRows = async (table: string, status?: string): Promise<number | null> => {
      try {
        let q = supabase.from(table).select('*', { count: 'exact', head: true });
        if (status) q = q.eq('status', status);
        const { count, error } = await q;
        if (error) return null;
        return count ?? 0;
      } catch {
        return null;
      }
    };

    const latest = async (table: string, col: string, titleCol: string | null): Promise<any[] | null> => {
      try {
        const { data, error } = await supabase
          .from(table)
          .select(titleCol ? `${titleCol}, ${col}` : col)
          .order(col, { ascending: false })
          .limit(3);
        if (error) return null;
        return data || [];
      } catch {
        return null;
      }
    };

    // Next Up = ready for the runner and still in the future. Needs Attention = failed, or past its time and not sent.
    const loadNextUp = async () => {
      if (!NEXTUP_ON) return;
      const nowIso = new Date().toISOString();
      const base = () => supabase
        .from('scheduled_posts')
        .select('title, scheduled_date, service_type, failure_reason, posting_status')
        .eq('is_hidden', 'false')
        .eq('is_deleted', 'false');
      try {
        const [up, failed, overdue] = await Promise.all([
          base().eq('posting_status', 'pending').gte('scheduled_date', nowIso).order('scheduled_date', { ascending: true }).limit(3),
          base().eq('posting_status', 'failed').order('scheduled_date', { ascending: false }).limit(5),
          base().eq('posting_status', 'pending').lt('scheduled_date', nowIso).order('scheduled_date', { ascending: false }).limit(5)
        ]);
        if (cancelled) return;
        setNextUp(up.error ? null : (up.data || []).map((r: any) => ({
          title: r.title || 'Untitled post', when: r.scheduled_date ? niceDate(r.scheduled_date) : 'No date', extra: r.service_type || undefined
        })));
        if (failed.error && overdue.error) { setAttention(null); return; }
        const items: NextItem[] = [];
        (failed.data || []).forEach((r: any) => items.push({
          title: r.title || 'Untitled post', when: r.scheduled_date ? niceDate(r.scheduled_date) : 'No date',
          extra: 'Failed' + (r.failure_reason ? ': ' + r.failure_reason : '')
        }));
        (overdue.data || []).forEach((r: any) => items.push({
          title: r.title || 'Untitled post', when: r.scheduled_date ? niceDate(r.scheduled_date) : 'No date',
          extra: 'Past its time and not sent'
        }));
        setAttention(items.slice(0, 5));
      } catch {
        if (!cancelled) { setNextUp(null); setAttention(null); }
      }
    };

    const load = async () => {
      loadNextUp();
      const [active, scheduled, chat, posts, sched, msgs] = await Promise.all([
        countRows('content_posts'),
        countRows('scheduled_posts', 'scheduled'),
        countRows('public_chat_messages'),
        ACTIVITY_ON ? latest('content_posts', 'created_at', 'title') : Promise.resolve(null),
        ACTIVITY_ON ? latest('scheduled_posts', 'created_at', 'title') : Promise.resolve(null),
        ACTIVITY_ON ? latest('public_chat_messages', 'timestamp', null) : Promise.resolve(null)
      ]);
      if (cancelled) return;

      setLiveActive(active);
      setLiveScheduled(scheduled);
      setLiveChat(chat);
      setDbOk([active, scheduled, chat].some(v => v !== null) ? true : false);

      const items: ActivityItem[] = [];
      (posts || []).forEach((r: any) => items.push({
        icon: '📄', status: 'success',
        action: `New content created: ${r.title || 'Untitled post'}`,
        time: timeAgo(r.created_at), when: new Date(r.created_at).getTime()
      }));
      (sched || []).forEach((r: any) => items.push({
        icon: '📤', status: 'pending',
        action: `Post scheduled: ${r.title || 'Untitled post'}`,
        time: timeAgo(r.created_at), when: new Date(r.created_at).getTime()
      }));
      (msgs || []).forEach((r: any) => items.push({
        icon: '💬', status: 'info',
        action: 'Chat message received',
        time: timeAgo(r.timestamp), when: new Date(r.timestamp).getTime()
      }));
      items.sort((a, b) => (b.when || 0) - (a.when || 0));
      setLiveActivity(items.length > 0 ? items.slice(0, 5) : null);
    };

    load();
    const refresh = setInterval(load, 60000);
    return () => { cancelled = true; clearInterval(refresh); };
  }, []);

  const quickActions = [
    { icon: '📄', label: t('nav.content'), section: 'content-manager', color: '#8b5cf6' },
    { icon: '📅', label: t('nav.schedule'), section: 'schedule-manager', color: '#10b981' },
    { icon: '💬', label: t('nav.webchat'), section: 'webchat-public', color: '#8b5cf6' },
    { icon: '📊', label: t('nav.marketing'), section: 'marketing-center', color: '#f59e0b' },
    { icon: '⚙️', label: t('nav.settings'), section: 'dashboard-settings', color: '#6b7280' },
    { icon: '🔧', label: t('nav.admin'), section: 'admin-center', color: '#ef4444' }
  ];

  // Original sample list - still shown when there is nothing to read yet
  const sampleActivity: ActivityItem[] = [
    { icon: '📄', action: 'New content created', time: '2 min ago', status: 'success' },
    { icon: '📤', action: 'Post scheduled for tomorrow', time: '15 min ago', status: 'pending' },
    { icon: '💬', action: 'Chat message received', time: '1 hour ago', status: 'info' },
    { icon: '📄', action: 'Settings updated', time: '3 hours ago', status: 'success' },
    { icon: '📊', action: 'Weekly report generated', time: '1 day ago', status: 'info' }
  ];
  const activityIsLive = liveActivity !== null;
  const recentActivity = activityIsLive ? (liveActivity as ActivityItem[]) : sampleActivity;

  // live = real number from the database; otherwise the original sample value stays
  const metrics = [
    { label: 'Active Posts', value: liveActive !== null ? String(liveActive) : '24', change: '+12%', color: '#10b981', live: liveActive !== null },
    { label: 'Scheduled', value: liveScheduled !== null ? String(liveScheduled) : '8', change: '+5%', color: '#8b5cf6', live: liveScheduled !== null },
    { label: 'Chat Messages', value: liveChat !== null ? String(liveChat) : '156', change: '+23%', color: '#8b5cf6', live: liveChat !== null },
    { label: 'Engagement', value: '89%', change: '+8%', color: '#f59e0b', live: false }
  ];

  const c = theme.colors;
  const tagStyle: React.CSSProperties = {
    marginLeft: '8px',
    fontSize: '10px',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: c.text3
  };

  const statusText = dbOk === null ? 'Checking connection…' : dbOk ? 'All systems operational' : 'Database not reachable';
  const statusLabel = dbOk === null ? 'Checking' : dbOk ? 'Online' : 'Offline';
  const statusColor = dbOk === null ? c.text3 : dbOk ? c.ok : c.bad;

  return (
    <div style={{ padding: '20px', fontFamily: theme.font, color: c.text }}>
      <style>{`
        /* Phone layout (below 768px only; desktop above is untouched) */
        @media (max-width: 768px) {
          .ov-row { flex-wrap: wrap; gap: 12px; }
          .ov-two { grid-template-columns: minmax(0, 1fr) !important; gap: 16px !important; }
          .ov-card { padding: 16px !important; }
          .ov-clock { text-align: left !important; }
        }
      `}</style>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header with Clock */}
        <div className="ov-card" style={{ ...card, padding: '20px', marginBottom: '24px' }}>
          <div className="ov-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{
                fontSize: '20px',
                fontWeight: 'bold',
                color: c.text,
                margin: '0 0 8px 0'
              }}>
                💎 {t('nav.overview')}
              </h1>
              <p style={{ color: c.text2, fontSize: '14px', margin: '0' }}>
                Welcome to your content management dashboard
              </p>
            </div>
            <div className="ov-clock" style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: c.text, marginBottom: '4px' }}>
                {currentTime.toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit',
                  timeZone: 'Europe/Lisbon'
                })}
              </div>
              <div style={{ fontSize: '12px', color: c.text2, marginBottom: '2px' }}>
                {currentTime.toLocaleDateString('en-GB', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  timeZone: 'Europe/Lisbon'
                })}
              </div>
              <div style={{ fontSize: '10px', color: c.text3 }}>
                {t('dashboard.timezone')}
              </div>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '16px',
          marginBottom: '24px'
        }}>
          {metrics.map((metric, index) => (
            <div key={index} className="ov-card" style={{ ...card, padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ color: c.text2, fontSize: '14px', margin: '0 0 4px 0' }}>
                    {metric.label}
                    {!metric.live && <span style={tagStyle} title="Fixed sample value - not read from the database yet">sample</span>}
                    {metric.live && <span style={{ ...tagStyle, color: c.teal }} title="Read from the database">live</span>}
                  </p>
                  <p style={{ color: c.text, fontSize: '24px', fontWeight: 'bold', margin: '0' }}>
                    {metric.value}
                  </p>
                </div>
                {/* The % change has no data source yet, so it is only shown next to sample values */}
                {!metric.live && (
                  <div style={{
                    backgroundColor: metric.color + '20',
                    color: metric.color,
                    padding: '4px 8px',
                    borderRadius: '16px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {metric.change}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="ov-two" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          {/* Quick Actions */}
          <div className="ov-card" style={{ ...card, padding: '24px' }}>
            <h3 style={{ color: c.text, fontSize: '18px', fontWeight: 'bold', margin: '0 0 16px 0' }}>
              🚀 Quick Actions
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '12px'
            }}>
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  onClick={() => (window as any).setActiveSection?.(action.section)}
                  style={{
                    padding: '16px',
                    backgroundColor: c.btnBg,
                    border: `1px solid ${c.btnBorder}`,
                    borderRadius: theme.radiusSm,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'center',
                    fontFamily: theme.font
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = action.color + '30';
                    e.currentTarget.style.borderColor = action.color;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.backgroundColor = c.btnBg;
                    e.currentTarget.style.borderColor = c.btnBorder;
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                    {action.icon}
                  </div>
                  <div style={{ color: c.text, fontSize: '12px', fontWeight: 500 }}>
                    {action.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="ov-card" style={{ ...card, padding: '24px' }}>
            <h3 style={{ color: c.text, fontSize: '18px', fontWeight: 'bold', margin: '0 0 16px 0' }}>
              📊 {NEXTUP_ON ? 'Next Up & Needs Attention' : 'Recent Activity'}
              {!NEXTUP_ON && ACTIVITY_ON && (activityIsLive
                ? <span style={{ ...tagStyle, color: c.teal }} title="Newest rows from your posts, schedule and chat tables">live</span>
                : <span style={tagStyle} title="Fixed sample list - nothing to show from the database yet">sample</span>)}
            </h3>
            {NEXTUP_ON ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {[
                  { head: '⏭️ Next up', items: nextUp, empty: 'Nothing waiting in the queue.', tone: c.teal },
                  { head: '⚠️ Needs attention', items: attention, empty: 'All clear ✅', tone: c.warn }
                ].map(sec => (
                  <div key={sec.head}>
                    <p style={{ color: c.text2, fontSize: '12px', letterSpacing: '0.06em', textTransform: 'uppercase', margin: '0 0 8px 0' }}>{sec.head}</p>
                    {sec.items === null ? (
                      <p style={{ color: c.text3, fontSize: '12px', margin: 0 }}>Could not read this right now.</p>
                    ) : sec.items.length === 0 ? (
                      <p style={{ color: c.text3, fontSize: '13px', margin: 0 }}>{sec.empty}</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {sec.items.map((it, i) => (
                          <div key={i} style={{
                            padding: '10px 12px', backgroundColor: 'rgba(255, 255, 255, 0.04)',
                            border: `1px solid ${c.cardBorder}`, borderLeft: `3px solid ${sec.tone}`, borderRadius: '6px'
                          }}>
                            <p style={{ color: c.text, fontSize: '13px', margin: '0 0 2px 0', overflowWrap: 'anywhere' }}>{it.title}</p>
                            <p style={{ color: c.text3, fontSize: '11px', margin: 0, overflowWrap: 'anywhere' }}>
                              {it.when}{it.extra ? ` · ${it.extra}` : ''}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <p style={{ color: c.text3, fontSize: '11px', margin: 0 }}>
                  To re-send a failed post: Schedule Manager → Status Management → Save Template, then schedule it again.
                </p>
              </div>
            ) : !ACTIVITY_ON ? (
              <div style={{
                padding: '28px 16px', textAlign: 'center',
                border: `1px dashed ${c.cardBorder}`, borderRadius: '8px'
              }}>
                <p style={{ color: c.text2, fontSize: '14px', margin: '0 0 6px 0' }}>Reserved for something useful</p>
                <p style={{ color: c.text3, fontSize: '12px', margin: 0 }}>Chef is choosing what goes here.</p>
              </div>
            ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recentActivity.map((activity, index) => (
                <div key={index} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: `1px solid ${c.cardBorder}`,
                  borderRadius: '6px'
                }}>
                  <div style={{ fontSize: '16px' }}>
                    {activity.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: c.text, fontSize: '13px', margin: '0 0 2px 0', overflowWrap: 'anywhere' }}>
                      {activity.action}
                    </p>
                    <p style={{ color: c.text3, fontSize: '11px', margin: '0' }}>
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        </div>

        {/* System Status */}
        <div className="ov-card" style={{ ...card, marginTop: '24px', padding: '20px' }}>
          <div className="ov-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4 style={{ color: c.text, margin: '0 0 4px 0' }}>
                🔧 System Status
              </h4>
              <p style={{ color: c.text2, fontSize: '14px', margin: '0' }}>
                {statusText}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: statusColor }}>
              <div style={{
                width: '8px',
                height: '8px',
                backgroundColor: statusColor,
                borderRadius: '50%'
              }}></div>
              <span style={{ fontSize: '14px', fontWeight: 500 }}>
                {statusLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Footer - 3C watermark (moved here from the top of the page) */}
        <div className="ov-card" style={{
          ...card,
          marginTop: '32px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <p style={{ color: c.text2, fontSize: '12px', margin: '0 0 8px 0' }}>
            Designed and Built with ❤️ by Claude (Anthropic) × Chef Anica · 3C Thread To Success™ Cooking Lab 🧪👨‍🍳
          </p>
          <p style={{ color: c.text3, fontSize: '12px', margin: '0 0 8px 0' }}>
            💻 <strong>Open Source Project</strong> • GitHub Repository Access
          </p>
          <p style={{ color: c.text3, fontSize: '11px', margin: '0' }}>
            🌎 Language: English (UK) • 🕘 Timezone: WEST (UTC+1) • 💎 3C Control Centre v2.0
          </p>
        </div>
      </div>
    </div>
  );
};

export default OverviewComponent;
