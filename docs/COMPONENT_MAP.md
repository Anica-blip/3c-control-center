# Component Map — 3C Control Center

> Repo path: `docs/COMPONENT_MAP.md`. Written by Champ, 1 December 2026, from the code on `main` (read only); updated the same day after the UI job. Names only; no secret values.

**Chef's rule for this phase:** nothing is deleted because it looks unused. Every file below is one of three: **Active** (reached from `main.tsx` → `App.tsx` → a tab), **Parked** (not reached today; kept) or **Retire?** (only a proposal; Chef decides each file by name). Nothing is marked Retire? in this map. When in doubt, a file is Parked.

## 1. The frame

`main.tsx` mounts `App.tsx` inside the language provider (`i18n.tsx`). `App.tsx` is the frame: the sign-in screen, the sidebar navigation tabs, the main header and the content pane. Each tab opens one component inside that pane. Every component is a working area inside the frame, not a full page.

Shared by the frame and the tabs: `lib/supabaseClient.ts` (the one Supabase client, owner sign-in), `i18n.tsx` (language texts), `index.css`, and the logo `assets/3C Thread To Success logo.png`.

`App.tsx` also defines `AiChatManagerComponent` (line ~1446), which is never rendered. It is Parked.

## 2. The tabs (Active)

| Tab id | Label | Entry file | Files | Tables | Buckets | Database functions | Status |
|---|---|---|---|---|---|---|---|
| `overview` | Overview | `overviewcomponent.tsx` | 1 | `content_posts`, `scheduled_posts`, `public_chat_messages` | — | `is_owner` | Active |
| `content-manager` | Content | `contentcomponent/index.tsx` | 9 | `character_profiles`, `content_posts`, `pending_content_library`, `scheduled_posts`, `social_platforms`, `telegram_configurations` | `content-media` | — | Active |
| `webchat-public` | Webchat | `webchatcomponent/webchat.tsx` | 5 | `webchat_email_accounts`, `webchat_notification_counts` | — | — | Active |
| `schedule-manager` | Schedule | `schedulecomponent/index.tsx` | 11 | `character_profiles`, `content_posts`, `dashboard_templates`, `external_services`, `keywords`, `scheduled_posts`, `social_platforms`, `telegram_configurations` | `content-media` | `increment_template_usage` | Active |
| `marketing-center` | Marketing | `marketingcomponent/MarketingComponent.tsx` | 6 | `analytics_tools`, `content_posts`, `content_strategies`, `dashboard_posts`, `keywords`, `marketing_intel`, `personas`, `research_insights`, `scheduled_posts`, `tags` | `audio-files` | — | Active |
| `dashboard-settings` | Settings | `settingscomponent.tsx` | 2 | `character_profiles`, `external_services`, `social_platforms`, `telegram_configurations` | `avatars`, `content-media` | `media_cleanup_report`, `media_mark_removed` | Active |
| `admin-center` | Admin | `admincomponents.tsx` | 1 | `brand_colors`, `brand_font`, `brand_guidelines`, `brand_logos` | `brand-assets` | — | Active |
| `voice-studio` | Voice Studio | `VoiceStudioComponent.tsx` | 1 | — | — | — | Active |
| `ai-chat-manager` | AI Chat Manager | `aichatcomponent.tsx` | 5 | — | — | — | Active |

All tabs read and write the database as the signed-in owner, through the shared client. No active file calls an edge function (all were deleted from Supabase on 23 Nov 2026).

### Notes per tab

**Overview** — Its own file since 1 Dec 2026 (`overviewcomponent.tsx`, imported by `App.tsx`; this replaces the earlier inline version). Quick-link tiles, a clock, live counts (Active Posts, Scheduled, Chat Messages), a system-status line from the database, and the panel **Next Up & Needs Attention** (read only from `scheduled_posts`; switch `NEXTUP_ON`; the older activity feed is behind `ACTIVITY_ON`, off). Engagement and the % badges are still fixed sample values, tagged "sample". The Claude watermark is in its footer.

**Content** — Internal tabs: Create New Content, Template Library, Supabase Database. Saved posts list. The screenshot helper `screenshotapi.ts` belongs to the on-hold screenshot Worker (phase 3).

**Webchat** — Internal tabs: Chat, Email Config, Notifications. Reads and writes the two webchat tables (now owner-only). `Emailproviders.ts` sits in the same folder but nothing imports it today (Parked); the code that is used lives in `config.ts`.

**Schedule** — Internal tabs: Pending, Saved (inside `ScheduleComponent.tsx`, 143 KB, one file) plus two modals. This component works and is **not changed except for look and layout**. Six more files sit in this folder that nothing imports today (see Parked, section 3).

**Marketing** — Internal groups and tabs: Personas, Keywords & Tags, Strategy Vault, Channels; Marketing Intel, Research Insights; Analytics Tools, Caelum Archives. Uses the bucket `audio-files` and the tables listed.

**Settings** — Internal tabs: Social Platforms (with Telegram Channels & Groups), Character Profiles, External Services. Imports Media Cleanup (`mediacleanupcomponent.tsx`), which uses the two cleanup database functions. One file, 112 KB.

**Admin** — Internal tabs: Manage Templates, Libraries, Brand Kit (Colours, Logos, Typography, Guidelines). **Libraries holds 13 link buttons to the brand's other apps** (Content Template Engine, Content Library, Interactive PDF, Production Manager, Record Center, SOURCE Notes, Drop In, Notice Board, Quiz Generator, Card Game Generator, Puzzle Generator, Challenges, Card Showcase Generator). One file, 114 KB.

**Voice Studio** — Voice tools for the four personas (Aurion, Jan, Caelum, Anica). Stores its data in the browser (IndexedDB `3c-voice-studio`), not in Supabase. One file, 74 KB.

**AI Chat Manager** — The live AI Assistant (Jan). Calls the `jan-assistant` Worker (owner-only). Keeps chats and projects in the browser through the three helpers in `utils/`. **These helpers are Active** (Chief's report listed them as not reached; they are imported here).

### Files per tab

**Overview** (1)  
`overviewcomponent.tsx` (about 25 KB)

**Content** (9)  
`contentcomponent/EnhancedContentCreationForm.tsx` (103 KB), `contentcomponent/SavedPostsList.tsx` (14 KB), `contentcomponent/SupabaseConnection.tsx` (6 KB), `contentcomponent/TemplateLibrary.tsx` (36 KB), `contentcomponent/index.tsx` (14 KB), `contentcomponent/screenshotapi.ts` (7 KB), `contentcomponent/supabaseAPI.ts` (33 KB), `contentcomponent/types.ts` (1 KB), `contentcomponent/utils.ts` (4 KB)

**Webchat** (5)  
`webchatcomponent/config.ts` (3 KB), `webchatcomponent/supabaseAPI.ts` (6 KB), `webchatcomponent/types.ts` (1 KB), `webchatcomponent/utils.ts` (8 KB), `webchatcomponent/webchat.tsx` (37 KB)

**Schedule** (11)  
`schedulecomponent/ScheduleComponent.tsx` (139 KB), `schedulecomponent/api/scheduleAPI.ts` (47 KB), `schedulecomponent/components/EditModal.tsx` (45 KB), `schedulecomponent/components/ScheduleModal.tsx` (27 KB), `schedulecomponent/config.ts` (1 KB), `schedulecomponent/hooks/useScheduleData.ts` (13 KB), `schedulecomponent/index.tsx` (0 KB), `schedulecomponent/types.ts` (6 KB), `schedulecomponent/utils/dateUtils.ts` (17 KB), `schedulecomponent/utils/platformUtils.tsx` (3 KB), `schedulecomponent/utils/styleUtils.ts` (7 KB)

**Marketing** (6)  
`marketingcomponent/MarketingComponent.tsx` (74 KB), `marketingcomponent/api/marketingAPI.ts` (23 KB), `marketingcomponent/config.ts` (3 KB), `marketingcomponent/hooks/useMarketingData.ts` (20 KB), `marketingcomponent/types.ts` (7 KB), `marketingcomponent/utils/styleUtils.ts` (17 KB)

**Settings** (2)  
`mediacleanupcomponent.tsx` (14 KB), `settingscomponent.tsx` (109 KB)

**Admin** (1)  
`admincomponents.tsx` (112 KB)

**Voice Studio** (1)  
`VoiceStudioComponent.tsx` (72 KB)

**AI Chat Manager** (5)  
`aichatcomponent.tsx` (107 KB), `assets/jan-profile.png` (661 KB), `utils/defaultTemplates.ts` (8 KB), `utils/janChatStorage.ts` (8 KB), `utils/janProjectStorage.ts` (10 KB)

**Update 1 Dec 2026 (UI job):** new shared files `theme.ts` and `theme.css` (the one 3C dark theme; always changed together) and `public/static/fonts/` (Open Sans, Raleway; see `docs/FONT_LICENCES.md`). Every tab now has its phone rules inside its own file. In the Schedule tab, the Pending list also skips posts that are already scheduled or sent. The Schedule files not reached from `App.tsx` (section 3c) are unchanged.

## 3. Parked (not reached from `App.tsx` today; all kept)

Column "Retire?" is empty on purpose. Only Chef fills it, by file name.

### 3a. `components/Dashboard/` (an earlier dashboard set)

Twenty-three files that form an earlier version of the dashboard (layout, sidebar, content manager, chat manager, schedule editor, settings, Caelum control centre and more). They import helper files that no longer exist (for example `@/components/ui/button`, `@/integrations/supabase/client`), so they cannot be built as they are today. They hold ideas and layouts that the current tabs grew out of.

| File | Size | Imports (missing) | Imported by | Touches | Retire? |
|---|---|---|---|---|---|
| `components/Dashboard/Admin.tsx` | 16 KB | 4 (4) | nothing | — |  |
| `components/Dashboard/CaelumControlCenter.tsx` | 32 KB | 10 (10) | nothing | keyword, keywords, personas |  |
| `components/Dashboard/CharacterProfileSelector.tsx` | 5 KB | 6 (6) | `components/Dashboard/MediaContentForm.tsx`, `components/Dashboard/ScheduledContent.tsx` | character_profiles |  |
| `components/Dashboard/CharacterProfileSettings.tsx` | 16 KB | 9 (9) | `components/Dashboard/Settings.tsx` | character_profiles, media |  |
| `components/Dashboard/ChatManager.tsx` | 13 KB | 9 (8) | nothing | — |  |
| `components/Dashboard/ContentEditor.tsx` | 4 KB | 7 (7) | `components/Dashboard/ContentLibrary.tsx` | media_content |  |
| `components/Dashboard/ContentLibrary.tsx` | 10 KB | 7 (6) | `components/Dashboard/ContentManager.tsx` | media_content, scheduled_posts |  |
| `components/Dashboard/ContentManager.tsx` | 1 KB | 4 (1) | nothing | — |  |
| `components/Dashboard/ContentStats.tsx` | 3 KB | 2 (2) | `components/Dashboard/ContentManager.tsx` | — |  |
| `components/Dashboard/DailyScheduledPrompts.tsx` | 11 KB | 7 (7) | nothing | daily_schedule_prompts |  |
| `components/Dashboard/DashboardHeader.tsx` | 1 KB | 2 (2) | nothing | — |  |
| `components/Dashboard/DashboardLayout.tsx` | 0 KB | 1 (1) | nothing | — |  |
| `components/Dashboard/DashboardSidebar.tsx` | 3 KB | 1 (0) | nothing | — |  |
| `components/Dashboard/ErrorLogs.tsx` | 5 KB | 5 (5) | `components/Dashboard/Settings.tsx` | — |  |
| `components/Dashboard/MediaContentForm.tsx` | 18 KB | 10 (8) | `components/Dashboard/ContentManager.tsx` | media_content, post_platforms, scheduled_posts, media |  |
| `components/Dashboard/MessageMonitor.tsx` | 6 KB | 5 (5) | nothing | public_chat_messages |  |
| `components/Dashboard/Overview.tsx` | 4 KB | 2 (2) | nothing | — |  |
| `components/Dashboard/PlatformSelector.tsx` | 5 KB | 6 (6) | `components/Dashboard/MediaContentForm.tsx`, `components/Dashboard/ScheduleEditor.tsx`, `components/Dashboard/ScheduledContent.tsx` | social_platforms |  |
| `components/Dashboard/PostPlatformDisplay.tsx` | 2 KB | 2 (2) | `components/Dashboard/ScheduledContent.tsx` | post_platforms |  |
| `components/Dashboard/ScheduleEditor.tsx` | 6 KB | 7 (6) | `components/Dashboard/ScheduledContent.tsx` | post_platforms, scheduled_posts |  |
| `components/Dashboard/ScheduledContent.tsx` | 41 KB | 13 (9) | nothing | post_platforms, scheduled_posts |  |
| `components/Dashboard/Settings.tsx` | 9 KB | 10 (8) | nothing | social_platforms |  |
| `components/Dashboard/WebChat.tsx` | 11 KB | 10 (10) | `components/Dashboard/ChatManager.tsx` | ai-chat |  |

### 3b. Other `components/`

Visitor chat, a test page, an older sign-in screen and four placeholder files for interface pieces. `PublicWebChat.tsx` uses `public_chat_sessions` and `public_chat_messages` (visitors insert only) and used to call the deleted `ai-chat` edge function; check with Chef where it is shown (possibly outside this app). `GitHubLoginScreen.tsx` and `services/auth.ts` are an older sign-in; the sign-in used today is inside `App.tsx`.

| File | Size | Imports (missing) | Imported by | Touches | Retire? |
|---|---|---|---|---|---|
| `components/Dashboard/Admin.tsx` | 16 KB | 4 (4) | nothing | — |  |
| `components/Dashboard/CaelumControlCenter.tsx` | 32 KB | 10 (10) | nothing | keyword, keywords, personas |  |
| `components/Dashboard/CharacterProfileSelector.tsx` | 5 KB | 6 (6) | `components/Dashboard/MediaContentForm.tsx`, `components/Dashboard/ScheduledContent.tsx` | character_profiles |  |
| `components/Dashboard/CharacterProfileSettings.tsx` | 16 KB | 9 (9) | `components/Dashboard/Settings.tsx` | character_profiles, media |  |
| `components/Dashboard/ChatManager.tsx` | 13 KB | 9 (8) | nothing | — |  |
| `components/Dashboard/ContentEditor.tsx` | 4 KB | 7 (7) | `components/Dashboard/ContentLibrary.tsx` | media_content |  |
| `components/Dashboard/ContentLibrary.tsx` | 10 KB | 7 (6) | `components/Dashboard/ContentManager.tsx` | media_content, scheduled_posts |  |
| `components/Dashboard/ContentManager.tsx` | 1 KB | 4 (1) | nothing | — |  |
| `components/Dashboard/ContentStats.tsx` | 3 KB | 2 (2) | `components/Dashboard/ContentManager.tsx` | — |  |
| `components/Dashboard/DailyScheduledPrompts.tsx` | 11 KB | 7 (7) | nothing | daily_schedule_prompts |  |
| `components/Dashboard/DashboardHeader.tsx` | 1 KB | 2 (2) | nothing | — |  |
| `components/Dashboard/DashboardLayout.tsx` | 0 KB | 1 (1) | nothing | — |  |
| `components/Dashboard/DashboardSidebar.tsx` | 3 KB | 1 (0) | nothing | — |  |
| `components/Dashboard/ErrorLogs.tsx` | 5 KB | 5 (5) | `components/Dashboard/Settings.tsx` | — |  |
| `components/Dashboard/MediaContentForm.tsx` | 18 KB | 10 (8) | `components/Dashboard/ContentManager.tsx` | media_content, post_platforms, scheduled_posts, media |  |
| `components/Dashboard/MessageMonitor.tsx` | 6 KB | 5 (5) | nothing | public_chat_messages |  |
| `components/Dashboard/Overview.tsx` | 4 KB | 2 (2) | nothing | — |  |
| `components/Dashboard/PlatformSelector.tsx` | 5 KB | 6 (6) | `components/Dashboard/MediaContentForm.tsx`, `components/Dashboard/ScheduleEditor.tsx`, `components/Dashboard/ScheduledContent.tsx` | social_platforms |  |
| `components/Dashboard/PostPlatformDisplay.tsx` | 2 KB | 2 (2) | `components/Dashboard/ScheduledContent.tsx` | post_platforms |  |
| `components/Dashboard/ScheduleEditor.tsx` | 6 KB | 7 (6) | `components/Dashboard/ScheduledContent.tsx` | post_platforms, scheduled_posts |  |
| `components/Dashboard/ScheduledContent.tsx` | 41 KB | 13 (9) | nothing | post_platforms, scheduled_posts |  |
| `components/Dashboard/Settings.tsx` | 9 KB | 10 (8) | nothing | social_platforms |  |
| `components/Dashboard/WebChat.tsx` | 11 KB | 10 (10) | `components/Dashboard/ChatManager.tsx` | ai-chat |  |
| `components/PublicWebChat.tsx` | 9 KB | 6 (6) | nothing | public_chat_messages, public_chat_sessions, ai-chat |  |
| `components/TestPage.tsx` | 0 KB | 0 (0) | nothing | — |  |
| `components/auth/GitHubLoginScreen.tsx` | 3 KB | 1 (0) | nothing | — |  |
| `components/ui/chart_components.ts` | 4 KB | 5 (4) | nothing | — |  |
| `components/ui/final_ui_components.ts` | 13 KB | 1 (0) | nothing | — |  |
| `components/ui/more_missing_components.ts` | 7 KB | 1 (0) | nothing | — |  |
| `components/ui/remaining_ui_components.ts` | 8 KB | 1 (0) | nothing | — |  |

### 3c. Other Parked code

| File | Size | Imports (missing) | Imported by | Touches | Retire? |
|---|---|---|---|---|---|
| `contentcomponent/ContentCreationForm.tsx` | 0 KB | 1 (0) | nothing | — |  |
| `contentcomponent/ContentDashboard.tsx` | 10 KB | 3 (0) | nothing | — |  |
| `contentcomponent/DatabaseStatus.tsx` | 0 KB | 1 (0) | nothing | — |  |
| `contentcomponent/PostsDisplayComponent.tsx` | 0 KB | 1 (0) | nothing | — |  |
| `headercontrols.tsx` | 12 KB | 0 (0) | nothing | — |  |
| `hooks/use-mobile.tsx` | 1 KB | 0 (0) | nothing | — |  |
| `hooks/use-toast.ts` | 4 KB | 1 (1) | nothing | — |  |
| `integration/supabase/use-mobile.tsx` | 1 KB | 0 (0) | nothing | — |  |
| `integration/supabase/use-toast.ts` | 4 KB | 1 (1) | nothing | — |  |
| `lib/utils.ts` | 0 KB | 0 (0) | `components/ui/final_ui_components.ts`, `components/ui/more_missing_components.ts`, `components/ui/chart_components.ts`, `components/ui/remaining_ui_components.ts`, `components/Dashboard/DashboardSidebar.tsx` | — |  |
| `overviewcomponent_parked.tsx` | 22 KB | 1 (1) | nothing | content_posts, dashboard_posts, scheduled_posts |  |
| `pages/notfound_page.ts` | 0 KB | 0 (0) | nothing | — |  |
| `schedulecomponent/api/contentAPI.ts` | 10 KB | 2 (0) | nothing | content_posts |  |
| `schedulecomponent/components/CalendarView.tsx` | 20 KB | 4 (0) | nothing | — |  |
| `schedulecomponent/components/PendingTab.tsx` | 13 KB | 5 (0) | nothing | — |  |
| `schedulecomponent/components/StatusManagement.tsx` | 30 KB | 5 (0) | nothing | — |  |
| `schedulecomponent/components/TemplateManager.tsx` | 33 KB | 4 (0) | nothing | — |  |
| `schedulecomponent/utils/statusUtils.ts` | 8 KB | 1 (0) | `schedulecomponent/components/StatusManagement.tsx`, `schedulecomponent/components/CalendarView.tsx`, `schedulecomponent/components/PendingTab.tsx` | — |  |
| `services/auth.ts` | 3 KB | 0 (0) | `components/auth/GitHubLoginScreen.tsx` | — |  |
| `vite-env.d.ts` | 0 KB | 0 (0) | nothing | — |  |
| `webchatcomponent/Emailproviders.ts` | 6 KB | 0 (0) | nothing | — |  |

Notes: the six files in `schedulecomponent/` (`CalendarView`, `PendingTab`, `StatusManagement`, `TemplateManager`, `contentAPI`, `statusUtils`) import each other and the active schedule files, but nothing imports them; they look like a split of the schedule screen that was not wired in. `overviewcomponent_parked.tsx` (the old Overview, replaced on 1 Dec 2026; Chef is deleting it) imports `./supabaseAPI`, which does not exist in `src/`. `hooks/` and `integration/supabase/` hold the same two helpers twice. `headercontrols.tsx` has no imports and nothing imports it.

### 3d. Assets and other files in `src/`

| File | Size | Used in code | Retire? |
|---|---|---|---|
| `App.css` | 1 KB | not imported (an image can also be linked from outside the repo) |  |
| `assets/3C Training Hub.png` | 161 KB | not imported (an image can also be linked from outside the repo) |  |
| `assets/3c Thread to Success(1).png` | 486 KB | not imported (an image can also be linked from outside the repo) |  |
| `assets/3c Thread to Success.jpg` | 32 KB | not imported (an image can also be linked from outside the repo) |  |
| `assets/Anica_avatar.png` | 85 KB | not imported (an image can also be linked from outside the repo) |  |
| `assets/Aurion_avatar.png` | 5012 KB | not imported (an image can also be linked from outside the repo) |  |
| `assets/Caelum_avatar.png` | 93 KB | not imported (an image can also be linked from outside the repo) |  |
| `assets/favicon1.png` | 219 KB | not imported (an image can also be linked from outside the repo) |  |
| `assets/mobilechat_bg.png` | 96 KB | not imported (an image can also be linked from outside the repo) |  |
| `assets/webchat_bg.png` | 1330 KB | not imported (an image can also be linked from outside the repo) |  |

`assets/Aurion_avatar.png` is 5 MB and `assets/webchat_bg.png` 1.3 MB; worth knowing for the page weight when the UI work starts. `assets/3c Thread to Success(1).png` is the Clubhouse logo; Chef's decision: left as it is.

## 4. Database objects

Tables the active tabs do not touch: `about_3c`, `brand_assets_metadata`, `caelum_decisions`, `caelum_files`, `caelum_folders`, `caelum_messages`, `caelum_minutes`, `caelum_sessions`, `content_templates`, `daily_schedule_prompts`, `dashboard_platform_assignments`, `fact`, `faq`, `greeted_users`, `intel_entries`, `keyword`, `media_content`, `post_platforms`, `public_chat_messages`, `public_chat_sessions`. Reasons seen in the code and the register: `about_3c`, `fact`, `faq`, `greeted_users`, `keyword` belong to the Aurion bot; `public_chat_*` belong to the visitor chat (Parked); the others are not referenced by any active file today. None is removed.

Buckets the active tabs do not touch: `intel-audio`, `marketing-assets`, `media`.

## 5. What the UI work needs from this map

1. **The frame first** (`App.tsx`, about 60 KB with all colours inline), then one tab at a time in sidebar order. Overview is the first test of the new 3C style, with no other fixes.
2. **Big single files** (`ScheduleComponent.tsx` 143 KB, `admincomponents.tsx` 114 KB, `settingscomponent.tsx` 112 KB, `EnhancedContentCreationForm.tsx` 105 KB, `aichatcomponent.tsx` 109 KB) carry their own inline colours; each is delivered as one complete file.
3. **Behaviour stays as it is.** `ScheduleComponent.tsx` works with the `aurion-bot` and changes only in look and layout.

## 6. Change log

| Date | Change | By |
|---|---|---|
| 1 Dec 2026 | Map written from `main` (read only). Nothing marked Retire? | Champ |
