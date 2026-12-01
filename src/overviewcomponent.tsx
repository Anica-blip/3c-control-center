// Repo path: src/overviewcomponent.tsx
// Overview tab - the page you land on. Moved out of App.tsx (same content, same sample
// numbers, same quick actions); restyled to the one 3C dark theme (src/theme.ts).
// Nothing here reads the database yet - the figures and the activity list are fixed samples.
//
// Designed and Built with ❤️ by Claude (Anthropic) × Chef Anica · 3C Thread To Success™ Cooking Lab 🧪👨‍🍳

import React, { useState, useEffect } from 'react';
import { useI18n } from './i18n.tsx';
import { theme, card } from './theme';

const OverviewComponent: React.FC = () => {
  const { t } = useI18n();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const quickActions = [
    { icon: '📄', label: t('nav.content'), section: 'content-manager', color: '#8b5cf6' },
    { icon: '📅', label: t('nav.schedule'), section: 'schedule-manager', color: '#10b981' },
    { icon: '💬', label: t('nav.webchat'), section: 'webchat-public', color: '#8b5cf6' },
    { icon: '📊', label: t('nav.marketing'), section: 'marketing-center', color: '#f59e0b' },
    { icon: '⚙️', label: t('nav.settings'), section: 'dashboard-settings', color: '#6b7280' },
    { icon: '🔧', label: t('nav.admin'), section: 'admin-center', color: '#ef4444' }
  ];

  const recentActivity = [
    { icon: '📄', action: 'New content created', time: '2 min ago', status: 'success' },
    { icon: '📤', action: 'Post scheduled for tomorrow', time: '15 min ago', status: 'pending' },
    { icon: '💬', action: 'Chat message received', time: '1 hour ago', status: 'info' },
    { icon: '📄', action: 'Settings updated', time: '3 hours ago', status: 'success' },
    { icon: '📊', action: 'Weekly report generated', time: '1 day ago', status: 'info' }
  ];

  const metrics = [
    { label: 'Active Posts', value: '24', change: '+12%', color: '#10b981' },
    { label: 'Scheduled', value: '8', change: '+5%', color: '#8b5cf6' },
    { label: 'Chat Messages', value: '156', change: '+23%', color: '#8b5cf6' },
    { label: 'Engagement', value: '89%', change: '+8%', color: '#f59e0b' }
  ];

  const c = theme.colors;

  return (
    <div style={{ padding: '20px', fontFamily: theme.font, color: c.text }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header with Clock */}
        <div style={{ ...card, padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
            <div style={{ textAlign: 'right' }}>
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
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '16px',
          marginBottom: '24px'
        }}>
          {metrics.map((metric, index) => (
            <div key={index} style={{ ...card, padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ color: c.text2, fontSize: '14px', margin: '0 0 4px 0' }}>
                    {metric.label}
                  </p>
                  <p style={{ color: c.text, fontSize: '24px', fontWeight: 'bold', margin: '0' }}>
                    {metric.value}
                  </p>
                </div>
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
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          {/* Quick Actions */}
          <div style={{ ...card, padding: '24px' }}>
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
          <div style={{ ...card, padding: '24px' }}>
            <h3 style={{ color: c.text, fontSize: '18px', fontWeight: 'bold', margin: '0 0 16px 0' }}>
              📊 Recent Activity
            </h3>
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
                  <div style={{ flex: 1 }}>
                    <p style={{ color: c.text, fontSize: '13px', margin: '0 0 2px 0' }}>
                      {activity.action}
                    </p>
                    <p style={{ color: c.text3, fontSize: '11px', margin: '0' }}>
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* System Status */}
        <div style={{ ...card, marginTop: '24px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4 style={{ color: c.text, margin: '0 0 4px 0' }}>
                🔧 System Status
              </h4>
              <p style={{ color: c.text2, fontSize: '14px', margin: '0' }}>
                All systems operational
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: c.ok }}>
              <div style={{
                width: '8px',
                height: '8px',
                backgroundColor: c.ok,
                borderRadius: '50%'
              }}></div>
              <span style={{ fontSize: '14px', fontWeight: 500 }}>
                Online
              </span>
            </div>
          </div>
        </div>

        {/* Footer - 3C watermark (moved here from the top of the page) */}
        <div style={{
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
