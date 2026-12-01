import React, { useState, useEffect, useContext } from 'react';
import { Edit3, Database, Library } from 'lucide-react'; // ADD Library icon
import { ContentPost, SocialPlatform, CharacterProfile } from './types';
import { supabaseAPI, supabase } from './supabaseAPI';
import { EnhancedContentCreationForm } from './EnhancedContentCreationForm';
import { SavedPostsList } from './SavedPostsList';
import { SupabaseConnection } from './SupabaseConnection';
import { TemplateLibrary, useTemplateLibrary } from './TemplateLibrary'; // ADD Template Library imports

// Theme Context (assuming this comes from your App.tsx)
const ThemeContext = React.createContext({
  isDarkMode: false,
  toggleDarkMode: () => {}
});

const useTheme = () => useContext(ThemeContext);

export default function ContentComponent() {
  const { isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('create');
  const [savedPosts, setSavedPosts] = useState<ContentPost[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingPost, setEditingPost] = useState<ContentPost | null>(null);

  // ADD TEMPLATE LIBRARY HOOK:
  const { loadedTemplate, handleLoadTemplate, handleTemplateLoaded, clearLoadedTemplate } = useTemplateLibrary();

  // Supabase data states
  const [characterProfiles, setCharacterProfiles] = useState<CharacterProfile[]>([]);
  const [platforms, setPlatforms] = useState<SocialPlatform[]>([]);
  const [telegramChannels, setTelegramChannels] = useState<any[]>([]);
  const [isLoadingProfiles, setIsLoadingProfiles] = useState(true);

  // Load data from Supabase on component mount
  useEffect(() => {
    loadCharacterProfiles();
    loadPlatformsData();
    loadTelegramChannels();
    fetchSupabasePosts();
  }, []);

  const loadCharacterProfiles = async () => {
    if (!supabase) {
      console.warn('Supabase not configured. Using mock character data.');
      setCharacterProfiles([
        { id: 'anica', name: 'Anica', username: '@anica', role: 'Community Manager', description: 'Empathetic and supportive communication style', avatar_id: null, is_active: true, created_at: new Date().toISOString() },
        { id: 'caelum', name: 'Caelum', username: '@caelum', role: 'Strategist', description: 'Analytical and strategic approach', avatar_id: null, is_active: true, created_at: new Date().toISOString() },
        { id: 'aurion', name: 'Aurion', username: '@aurion', role: 'Creative Director', description: 'Creative and inspiring messaging', avatar_id: null, is_active: true, created_at: new Date().toISOString() },
      ]);
      setIsLoadingProfiles(false);
      return;
    }

    try {
      setIsLoadingProfiles(true);
      const { data, error } = await supabase
        .from('character_profiles')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setCharacterProfiles(data || []);
    } catch (error) {
      console.error('Error loading character profiles:', error);
      // Fallback to mock data
      setCharacterProfiles([
        { id: 'anica', name: 'Anica', username: '@anica', role: 'Community Manager', description: 'Empathetic and supportive communication style', avatar_id: null, is_active: true, created_at: new Date().toISOString() },
        { id: 'caelum', name: 'Caelum', username: '@caelum', role: 'Strategist', description: 'Analytical and strategic approach', avatar_id: null, is_active: true, created_at: new Date().toISOString() },
        { id: 'aurion', name: 'Aurion', username: '@aurion', role: 'Creative Director', description: 'Creative and inspiring messaging', avatar_id: null, is_active: true, created_at: new Date().toISOString() },
      ]);
    } finally {
      setIsLoadingProfiles(false);
    }
  };

  const loadPlatformsData = async () => {
    if (!supabase) {
      console.warn('Supabase not configured. Using mock platform data.');
      setPlatforms([
        { id: '1', name: 'Facebook', url: 'https://facebook.com/page', isActive: true, isDefault: false },
        { id: '2', name: 'Instagram', url: 'https://instagram.com/page', isActive: true, isDefault: true },
      ]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('social_platforms_content')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      const platformData = (data || []).map(item => ({
        id: item.id.toString(),
        name: item.name,
        url: item.url,
        isActive: item.is_active,
        isDefault: item.is_default || false
      }));
      
      setPlatforms(platformData);
    } catch (error) {
      console.error('Error loading platforms:', error);
      setPlatforms([]);
    }
  };

  const loadTelegramChannels = async () => {
    if (!supabase) {
      console.warn('Supabase not configured. Using empty Telegram data.');
      setTelegramChannels([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('telegram_configurations')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Ensure data has required fields
      const safeData = (data || []).filter(item => 
        item && 
        item.id && 
        item.name && 
        typeof item.name === 'string'
      );
      
      setTelegramChannels(safeData);
    } catch (error) {
      console.error('Error loading Telegram channels:', error);
      setTelegramChannels([]);
    }
  };

  // Load posts from Supabase on component mount
  const fetchSupabasePosts = async () => {
    try {
      setIsLoadingPosts(true);
      const posts = await supabaseAPI.loadContentPosts();
      setSavedPosts(posts);
    } catch (error) {
      console.error('Failed to load posts:', error);
      setSavedPosts([]);
    } finally {
      setIsLoadingPosts(false);
    }
  };

  const handleSavePost = async (postData: Omit<ContentPost, 'id' | 'createdDate'>) => {
    try {
      setIsSaving(true);
      
      // Check if editing existing post or creating new
      const postDataWithId = postData as any;
      
      if (postDataWithId.id) {
        // UPDATE existing post
        const updatedPost = await supabaseAPI.updateContentPost(postDataWithId.id, postData);
        setSavedPosts(prev => prev.map(post => 
          post.id === postDataWithId.id ? updatedPost : post
        ));
        setEditingPost(null);
        alert('Content updated successfully!');
      } else {
        // INSERT new post
        const savedPost = await supabaseAPI.saveContentPost(postData);
        setSavedPosts(prev => [savedPost, ...prev]);
        alert('Content saved successfully to Supabase database!');
      }
      
      // Clear template after saving:
      clearLoadedTemplate();
      
    } catch (error) {
      console.error('Save failed:', error);
      alert('Failed to save content. Please try again.\n\nError: ' + (error instanceof Error ? error.message : 'Unknown error'));
      // Don't reset form data on error - form content is preserved
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddToSchedule = async (postData: Omit<ContentPost, 'id' | 'createdDate'>) => {
    try {
      setIsSaving(true);
      
      // Cast to check for id
      const postDataWithId = postData as any;
      
      // Call addToSchedule which handles content_posts + scheduled_posts flow
      const result = await supabaseAPI.addToSchedule(postDataWithId);
      
      if (!result.success) {
        throw new Error('Failed to schedule post');
      }
      
      // Refresh posts list
      await fetchSupabasePosts();
      
      // Clear template and editing state
      clearLoadedTemplate();
      setEditingPost(null);
      
      alert('Content sent to Schedule Manager for scheduling!\n\nYou can now set the date and time in the Schedule Manager > Pending Scheduling tab.');
      
    } catch (error) {
      console.error('Schedule save failed:', error);
      alert('Failed to save content for scheduling. Please try again.\n\nError: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditPost = (postId: string) => {
    // Find the post to edit
    const postToEdit = savedPosts.find(p => p.id === postId);
    if (!postToEdit) {
      alert('Post not found for editing.');
      return;
    }

    // Set the post as currently being edited
    setEditingPost(postToEdit);
    
    // Switch to create tab
    setActiveTab('create');
    
    alert(`Loading "${postToEdit.title || 'Untitled Post'}" into the form for editing.\n\nYou can now modify the content and either save as draft (updates existing) or schedule the post.`);
  };

  const handleEditComplete = () => {
    // Clear editing state when edit is complete or cancelled
    setEditingPost(null);
    
    // Refresh posts list to show updated content
    fetchSupabasePosts();
  };

  const handleSchedulePost = async (postId: string) => {
    try {
      // Find the post to schedule
      const postToSchedule = savedPosts.find(p => p.id === postId);
      if (!postToSchedule) {
        alert('Post not found for scheduling.');
        return;
      }

      // Update post status to scheduled in database
      await supabaseAPI.updateContentPost(postId, { status: 'scheduled' });
      
      // Update local state
      setSavedPosts(prev => prev.map(post => 
        post.id === postId 
          ? { ...post, status: 'scheduled' as const }
          : post
      ));
      
      alert(`"${postToSchedule.title || 'Untitled Post'}" sent to Schedule Manager!\n\nYou can now set the date and time in the Schedule Manager > Pending Scheduling tab.`);
      
    } catch (error) {
      console.error('Schedule failed:', error);
      alert('Failed to send post to scheduler. Please try again.');
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this content? This action cannot be undone.')) {
      return;
    }

    try {
      await supabaseAPI.deleteContentPost(postId);
      
      // Remove from local state
      setSavedPosts(prev => prev.filter(post => post.id !== postId));
      
      alert('Content deleted successfully.');
      
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete content. Please try again.');
    }
  };

  // UPDATED TEMPLATE LOAD HANDLER:
  const handleTemplateLoad = (template: any) => {
    handleLoadTemplate(template);
    setActiveTab('create'); // Switch to create tab when template is loaded
  };

  // UPDATED TABS ARRAY - NOW INCLUDES TEMPLATE LIBRARY:
  const tabs = [
    { id: 'create', label: 'Create New Content', icon: Edit3 },
    { id: 'templates', label: 'Template Library', icon: Library }, // ADDED THIS LINE
    { id: 'supabase', label: 'Supabase Database', icon: Database },
  ];

  return (
    <div style={{
      fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gap: '24px'
      }}>
        <style>{`
          /* Content Manager (desktop look): containers are invisible, sections sit on soft purple glass.
             Visual only - no behaviour. Classes: cc-plain, cc-glass, cc-pair, cc-tile, cc-tile-on, cc-tab-active. */
          .content-manager > div { background: transparent !important; border-color: transparent !important; }
          .content-manager div.cc-plain[style] {
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          .content-manager div.cc-glass[style] {
            background: rgba(123, 63, 228, 0.07) !important;
            border: 1px solid rgba(155, 89, 182, 0.25) !important;
            border-radius: 12px !important;
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
          }
          .content-manager .cc-pair {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 16px;
            margin-bottom: 16px;
          }
          .content-manager .cc-pair > * { margin-bottom: 0 !important; }
          .content-manager .cc-glass,
          .content-manager .cc-plain,
          .content-manager .cc-pair > *,
          .content-manager .cc-tile { box-sizing: border-box !important; }
          .content-manager input,
          .content-manager textarea,
          .content-manager select { box-sizing: border-box !important; max-width: 100%; }
          .content-manager option { background-color: #1f1633; color: #f0eaf8; }
          .content-manager label.cc-tile {
            background: rgba(123, 63, 228, 0.08) !important;
            border: 1px solid rgba(155, 89, 182, 0.30) !important;
            border-radius: 10px !important;
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
          }
          .content-manager label.cc-tile:hover { background: rgba(123, 63, 228, 0.16) !important; }
          .content-manager label.cc-tile.cc-tile-on {
            background: rgba(123, 63, 228, 0.28) !important;
            border-color: #00d4c8 !important;
            box-shadow: 0 0 14px rgba(0, 212, 200, 0.12);
          }
          .content-manager label.cc-tile input { accent-color: #c084fc !important; }
          .content-manager button.cc-tab-active {
            background: rgba(123, 63, 228, 0.38) !important;
            border-color: #00d4c8 !important;
          }

          /* Phone layout (below 768px only; desktop above is untouched):
             every tab becomes its own full-width stacked section. */
          @media (max-width: 768px) {
            .content-manager > div { grid-template-columns: minmax(0, 1fr) !important; gap: 16px !important; }
            .content-manager div[style*="grid-template-columns"] { grid-template-columns: minmax(0, 1fr) !important; }
            .content-manager .cc-pair { grid-template-columns: minmax(0, 1fr); }
            .content-manager div[style*="display: grid"] { min-width: 0; }
            .content-manager .cc-tabs { flex-wrap: wrap; gap: 8px !important; }
            .content-manager .cc-tabs button { flex: 1 1 100% !important; justify-content: flex-start !important; padding: 12px 16px !important; }
            .content-manager .cc-glass[style] { padding: 14px !important; }
            .content-manager select,
            .content-manager input,
            .content-manager textarea { max-width: 100% !important; }
            .content-manager div[style*="max-width"] { max-width: 100% !important; }
            .content-manager div[style*="justify-content: space-between"] { flex-wrap: wrap; gap: 10px; }
            .content-manager h2, .content-manager h3 { overflow-wrap: anywhere; }
          }
        `}</style>

        {/* Tabs */}
        <div className="cc-plain" style={{
          backgroundColor: isDarkMode ? '#334155' : '#f8fafc',
          padding: '20px',
          borderRadius: '8px',
          border: `1px solid ${isDarkMode ? '#334155' : '#e5e7eb'}`
        }}>
          <div className="cc-tabs" style={{ display: 'flex', gap: '12px' }}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={activeTab === tab.id ? 'cc-tab-active' : undefined}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 24px',
                    fontSize: '14px',
                    fontWeight: activeTab === tab.id ? 'bold' : 'normal',
                    flex: 1,
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: activeTab === tab.id ? '#3b82f6' : (isDarkMode ? '#475569' : '#e5e7eb'),
                    color: activeTab === tab.id ? 'white' : (isDarkMode ? '#94a3b8' : '#6b7280'),
                    transition: 'all 0.2s ease',
                    fontFamily: 'inherit'
                  }}
                >
                  <Icon style={{ height: '20px', width: '20px' }} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'create' && (
            <div style={{ display: 'grid', gap: '24px' }}>
              <EnhancedContentCreationForm
                onSave={handleSavePost}
                onAddToSchedule={handleAddToSchedule}
                characterProfiles={characterProfiles}
                platforms={[...platforms, ...telegramChannels.map(t => ({
                  id: t.id ? t.id.toString() : Math.random().toString(),
                  name: t.name ? `${t.name} (Telegram)` : 'Telegram Channel',
                  url: t.channel_group_id ? `https://t.me/${t.channel_group_id}` : '',
                  isActive: true,
                  isDefault: false
                }))].filter(p => p.id && p.name)}
                isSaving={isSaving}
                isLoadingProfiles={isLoadingProfiles}
                editingPost={editingPost}
                onEditComplete={handleEditComplete}
                // ADD TEMPLATE INTEGRATION PROPS:
                loadedTemplate={loadedTemplate}
                onTemplateLoaded={handleTemplateLoaded}
              />
              
              <SavedPostsList
                posts={savedPosts}
                onEditPost={handleEditPost}
                onSchedulePost={handleSchedulePost}
                onDeletePost={handleDeletePost}
                isLoading={isLoadingPosts}
              />
            </div>
          )}

          {/* ADD TEMPLATE LIBRARY TAB CASE: */}
          {activeTab === 'templates' && (
            <TemplateLibrary
              onLoadTemplate={handleTemplateLoad}
            />
          )}

          {activeTab === 'supabase' && <SupabaseConnection />}
        </div>
      </div>
    </div>
  );
}
