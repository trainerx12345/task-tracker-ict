import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Menu, Search, Clock, Plus, MoreHorizontal, 
  Layout, Calendar, User as UserIcon, CheckCircle2, 
  BarChart2, ChevronRight, Hash, Flag, FileText, CornerUpLeft,
  Trash2, GripVertical, X, Send, AlignLeft, CalendarDays,
  Paperclip, Link as LinkIcon, File, Download, AlertCircle, Infinity,
  Smile, ExternalLink
} from 'lucide-react';
import { Project, Task, Comment, ProjectUpdate, User, Attachment, StatusType, PriorityType, QuarterKey, MonthKey, MonthlyMetric } from './types';
import { INITIAL_PROJECTS, USERS } from './data/mockData';
import { Badge, ProgressBar, Avatar, IconWrapper, Checkbox } from './components/NotionUI';

// --- Types ---
type DashboardViewType = '2025' | '2026' | 'timeline' | 'board';

// --- Constants ---
const EMOJIS = ['📄', '🎯', '👥', '🎫', '📊', '👆', '💰', '🖥️', '📦', '✈️', '🚗', '📍', '🎓', '🏥', '💜', '👁️', '⚡', '🔥', '🚀', '✅', '📅', '⚙️', '🔔', '🔒', '🔑', '💡', '🎉', '🛠️', '🧬', '🔬', '💊'];

const QUARTERS: { key: QuarterKey; label: string; months: MonthKey[] }[] = [
  { key: 'Q1', label: '1st Quarter', months: ['jan', 'feb', 'mar'] },
  { key: 'Q2', label: '2nd Quarter', months: ['apr', 'may', 'jun'] },
  { key: 'Q3', label: '3rd Quarter', months: ['jul', 'aug', 'sep'] },
  { key: 'Q4', label: '4th Quarter', months: ['oct', 'nov', 'dec'] },
];

const MONTH_LABELS: Record<string, string> = {
  jan: 'Jan', feb: 'Feb', mar: 'Mar',
  apr: 'Apr', may: 'May', jun: 'Jun',
  jul: 'Jul', aug: 'Aug', sep: 'Sep',
  oct: 'Oct', nov: 'Nov', dec: 'Dec'
};

const FULL_MONTH_LABELS: Record<string, string> = {
  jan: 'January', feb: 'February', mar: 'March',
  apr: 'April', may: 'May', jun: 'June',
  jul: 'July', aug: 'August', sep: 'September',
  oct: 'October', nov: 'November', dec: 'December'
};

// --- Helper Functions ---
const calculateCompletion = (tasks: Task[]): number => {
  if (tasks.length === 0) return 0;
  const completed = tasks.filter(t => t.completed).length;
  return (completed / tasks.length) * 100;
};

const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const formatDateForInput = (date: Date) => {
  return date.toISOString().split('T')[0];
};

const getQuarterFromMonth = (month: MonthKey): QuarterKey | undefined => {
  return QUARTERS.find(q => q.months.includes(month))?.key;
}

// --- Sub-Components ---

// Icon Picker
const IconPicker: React.FC<{ currentIcon: string; onSelect: (icon: string) => void }> = ({ currentIcon, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={wrapperRef}>
       <div 
         className="text-7xl absolute -top-10 left-12 select-none filter drop-shadow-xl hover:scale-105 transition-transform cursor-pointer hover:bg-notion-hover/50 rounded-lg p-2"
         onClick={() => setIsOpen(!isOpen)}
       >
         {currentIcon}
       </div>
       {isOpen && (
         <div className="absolute top-16 left-12 z-50 bg-notion-sidebar border border-notion-border rounded-lg shadow-xl p-3 w-64">
            <div className="grid grid-cols-6 gap-2">
              {EMOJIS.map(emoji => (
                <button 
                  key={emoji} 
                  className="hover:bg-notion-hover p-1.5 rounded text-xl flex items-center justify-center transition-colors"
                  onClick={() => { onSelect(emoji); setIsOpen(false); }}
                >
                  {emoji}
                </button>
              ))}
            </div>
         </div>
       )}
    </div>
  );
};

// Quarterly Progress Table
interface QuarterlyTableProps {
  metrics: Project['metrics'];
  onUpdate: (type: 'target' | 'accomplishment', month: keyof MonthlyMetric, value: number) => void;
}

const QuarterlyTable: React.FC<QuarterlyTableProps> = ({ metrics, onUpdate }) => {
  
  const handleInputChange = (type: 'target' | 'accomplishment', month: keyof MonthlyMetric, value: number) => {
    onUpdate(type, month, value);
  };

  return (
    <div className="overflow-x-auto pb-4">
      <div className="min-w-[800px] border border-notion-border rounded-lg overflow-hidden text-sm">
        {/* Header */}
        <div className="grid grid-cols-[150px_repeat(16,1fr)] bg-notion-bg border-b border-notion-border">
           <div className="p-2 border-r border-notion-border font-semibold text-notion-textDim flex items-center">Metric</div>
           {QUARTERS.map(q => (
             <React.Fragment key={q.key}>
               {q.months.map(m => (
                 <div key={m as string} className="p-2 border-r border-notion-border text-center text-notion-textDim bg-blue-500/5">{MONTH_LABELS[m as string]}</div>
               ))}
               <div className="p-2 border-r border-notion-border text-center font-bold text-notion-text bg-blue-500/10">{q.key}</div>
             </React.Fragment>
           ))}
        </div>
        
        {/* Target Row */}
        <div className="grid grid-cols-[150px_repeat(16,1fr)] border-b border-notion-border bg-notion-sidebar/30">
           <div className="p-2 border-r border-notion-border font-medium text-blue-300 flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-blue-400"></div> Target
           </div>
           {QUARTERS.map(q => (
             <React.Fragment key={q.key}>
               {q.months.map(m => (
                 <div key={m as string} className="border-r border-notion-border relative group">
                   <input 
                     type="number" 
                     className="w-full h-full bg-transparent text-center outline-none text-notion-text focus:bg-notion-hover/50 transition-colors appearance-none p-1"
                     value={metrics.target[m as keyof MonthlyMetric] ?? ''}
                     placeholder="-"
                     onChange={(e) => handleInputChange('target', m as keyof MonthlyMetric, parseInt(e.target.value) || 0)}
                   />
                 </div>
               ))}
               <div className="border-r border-notion-border bg-blue-500/5 relative">
                  <input 
                     type="number" 
                     className="w-full h-full bg-transparent text-center outline-none text-notion-text font-bold p-1"
                     value={metrics.target[q.key.toLowerCase() as keyof MonthlyMetric] ?? ''}
                     placeholder="-"
                     onChange={(e) => onUpdate('target', q.key.toLowerCase() as keyof MonthlyMetric, parseInt(e.target.value) || 0)}
                   />
               </div>
             </React.Fragment>
           ))}
        </div>

        {/* Accomplishment Row */}
        <div className="grid grid-cols-[150px_repeat(16,1fr)] bg-notion-sidebar/50">
           <div className="p-2 border-r border-notion-border font-medium text-purple-300 flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-purple-400"></div> Actual
           </div>
           {QUARTERS.map(q => (
             <React.Fragment key={q.key}>
               {q.months.map(m => (
                 <div key={m as string} className="border-r border-notion-border relative group">
                   <input 
                     type="number" 
                     className="w-full h-full bg-transparent text-center outline-none text-notion-text focus:bg-notion-hover/50 transition-colors appearance-none p-1"
                     value={metrics.accomplishment[m as keyof MonthlyMetric] ?? ''}
                     placeholder="-"
                     onChange={(e) => handleInputChange('accomplishment', m as keyof MonthlyMetric, parseInt(e.target.value) || 0)}
                   />
                 </div>
               ))}
               <div className="border-r border-notion-border bg-purple-500/5 relative">
                  <input 
                     type="number" 
                     className="w-full h-full bg-transparent text-center outline-none text-notion-text font-bold p-1"
                     value={metrics.accomplishment[q.key.toLowerCase() as keyof MonthlyMetric] ?? ''}
                     placeholder="-"
                     onChange={(e) => onUpdate('accomplishment', q.key.toLowerCase() as keyof MonthlyMetric, parseInt(e.target.value) || 0)}
                   />
               </div>
             </React.Fragment>
           ))}
        </div>
      </div>
    </div>
  );
};


// 1. Sidebar Component
// ... (No changes needed for Sidebar logic) ...
const Sidebar = ({ projects, onSelectProject, activeProjectId, onAddProject, onShowGlobalUpdates }: any) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredProjects = projects.filter((p: Project) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
       searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  return (
    <div className="w-64 bg-notion-sidebar border-r border-notion-border flex flex-col h-screen text-notion-textDim text-sm select-none transition-all duration-300">
      <div className="p-3 hover:bg-notion-hover cursor-pointer flex items-center gap-2 m-1 rounded transition-colors group">
        <div className="w-5 h-5 bg-gradient-to-br from-green-700 to-green-900 rounded text-xs flex items-center justify-center text-white font-bold shadow-sm">D</div>
        <span className="text-notion-text font-medium truncate group-hover:text-white transition-colors">DOH Info Sys...</span>
        <div className="ml-auto flex items-center bg-notion-border/50 px-1 rounded text-[10px] text-notion-textDim/70">Manage</div>
      </div>

      <div className="flex flex-col px-1 space-y-0.5">
        <div 
          onClick={() => setIsSearchOpen(!isSearchOpen)}
          className="flex items-center gap-2 p-1.5 hover:bg-notion-hover rounded cursor-pointer text-notion-textDim hover:text-notion-text transition-colors"
        >
          <Search size={16} /> <span>Search</span>
        </div>
        
        {isSearchOpen && (
          <div className="px-1.5 pb-2">
            <input 
              ref={searchInputRef}
              type="text" 
              placeholder="Filter projects..." 
              className="w-full bg-notion-bg border border-notion-border rounded px-2 py-1 text-xs text-notion-text outline-none focus:border-notion-textDim"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}

        <div onClick={onShowGlobalUpdates} className="flex items-center gap-2 p-1.5 hover:bg-notion-hover rounded cursor-pointer text-notion-textDim hover:text-notion-text transition-colors">
          <Clock size={16} /> <span>Updates</span>
        </div>
      </div>

      <div className="mt-6 px-3 mb-1 font-semibold text-xs text-notion-textDim/60 uppercase tracking-wider">Projects</div>
      <div className="flex flex-col px-1 overflow-y-auto flex-1 space-y-0.5">
        <div 
          className={`flex items-center gap-2 p-1.5 hover:bg-notion-hover rounded cursor-pointer transition-colors ${activeProjectId === null ? 'bg-notion-hover text-notion-text' : 'text-notion-textDim'}`}
          onClick={() => onSelectProject(null)}
        >
          <div className="flex items-center justify-center w-5 h-5"><Layout size={16} /></div>
          <span>Dashboard</span>
        </div>
        
        {filteredProjects.map((p: Project) => (
          <div 
            key={p.id} 
            onClick={() => onSelectProject(p.id)}
            className={`flex items-center gap-2 p-1.5 hover:bg-notion-hover rounded cursor-pointer transition-colors ${activeProjectId === p.id ? 'bg-notion-hover text-notion-text' : 'text-notion-textDim'}`}
          >
            <div className="flex items-center justify-center w-5 h-5 text-sm">{p.icon}</div>
            <span className="truncate">{p.name}</span>
          </div>
        ))}
      </div>
      
      <div className="p-3 border-t border-notion-border mt-auto">
        <div onClick={onAddProject} className="flex items-center gap-2 hover:bg-notion-hover p-1 rounded cursor-pointer text-notion-textDim hover:text-notion-text transition-colors">
           <Plus size={16} /> <span className="text-sm">New Page</span>
        </div>
      </div>
    </div>
  );
};

// 2. Project Detail View
interface ProjectDetailProps {
  project: Project;
  onUpdateTask: (projectId: string, taskId: string) => void;
  onAddTask: (projectId: string, quarter?: QuarterKey, month?: MonthKey) => void;
  onDeleteTask: (projectId: string, taskId: string) => void;
  onUpdateTaskTitle: (projectId: string, taskId: string, newTitle: string) => void;
  onUpdateProjectProperty: (projectId: string, field: keyof Project, value: any) => void;
  onUpdateDates: (projectId: string, start: string, end: string | null, isOngoing: boolean) => void;
  onDeleteProjectRequest: (project: Project) => void;
  onAddComment: (projectId: string, text: string) => void;
  onAddAttachment: (projectId: string, type: 'file' | 'link', name: string, url: string) => void;
  onUpdateMetric: (projectId: string, type: 'target' | 'accomplishment', month: keyof MonthlyMetric, value: number) => void;
  currentUser: User;
}

const ProjectDetail = ({ 
  project, onUpdateTask, onAddTask, onDeleteTask, onUpdateTaskTitle, 
  onUpdateProjectProperty, onUpdateDates, onDeleteProjectRequest, onAddComment, onAddAttachment, onUpdateMetric, currentUser 
}: ProjectDetailProps) => {
  const completion = useMemo(() => calculateCompletion(project.tasks), [project.tasks]);
  const [showUpdates, setShowUpdates] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isOwnerPickerOpen, setIsOwnerPickerOpen] = useState(false);
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('');
  const commentInputRef = useRef<HTMLInputElement>(null);

  const focusCommentInput = () => {
    commentInputRef.current?.focus();
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    onAddComment(project.id, newComment);
    setNewComment('');
  };

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAttachmentUrl.trim()) return;
    onAddAttachment(project.id, 'link', newAttachmentUrl, newAttachmentUrl);
    setNewAttachmentUrl('');
  }

  const handleDateChange = (field: 'start' | 'end', value: string) => {
    const newStart = field === 'start' ? value : formatDateForInput(project.startDate);
    const newEnd = field === 'end' ? value : (project.endDate ? formatDateForInput(project.endDate) : '');
    
    if (field === 'end') {
       onUpdateDates(project.id, newStart, newEnd, false);
    } else {
       onUpdateDates(project.id, newStart, project.isOngoing ? null : newEnd, !!project.isOngoing);
    }
  };

  const toggleOngoing = () => {
    const newOngoing = !project.isOngoing;
    onUpdateDates(
      project.id, 
      formatDateForInput(project.startDate), 
      newOngoing ? null : formatDateForInput(new Date()), 
      newOngoing
    );
  };

  return (
    <div className="flex h-screen bg-notion-bg relative overflow-hidden">
      <div className="flex-1 overflow-y-auto scroll-smooth">
        {/* Cover Image */}
        <div className="h-[30vh] w-full relative group">
          <img src={project.coverImage || `https://picsum.photos/1200/300?random=${project.id}`} alt="cover" className="w-full h-full object-cover opacity-90 transition-opacity hover:opacity-100" />
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-200">
             <button className="bg-notion-bg/60 backdrop-blur-sm hover:bg-notion-hover text-xs px-3 py-1.5 rounded-md border border-notion-border/50 text-white transition-colors">Change cover</button>
          </div>
        </div>

        <div className="max-w-[1000px] mx-auto px-12 pb-32 relative">
          <IconPicker 
            currentIcon={project.icon} 
            onSelect={(icon) => onUpdateProjectProperty(project.id, 'icon', icon)} 
          />

          <div className="mt-16 mb-8 group flex items-start justify-between">
            <div className="flex-1">
              {/* Editable Title */}
              <input 
                type="text"
                className="text-4xl font-bold text-notion-text mb-3 bg-transparent outline-none w-full border-b border-transparent focus:border-notion-border/50 placeholder-notion-textDim"
                value={project.name}
                onChange={(e) => onUpdateProjectProperty(project.id, 'name', e.target.value)}
              />
              
              <div className="flex items-center gap-4 text-notion-textDim text-sm">
                <div onClick={focusCommentInput} className="flex items-center gap-1 hover:bg-notion-hover px-2 py-1 rounded cursor-pointer transition-colors"><UserIcon size={14} /> Add comment</div>
                <div onClick={() => setShowUpdates(!showUpdates)} className="flex items-center gap-1 hover:bg-notion-hover px-2 py-1 rounded cursor-pointer transition-colors select-none">
                  <Clock size={14} /> View updates
                </div>
              </div>
            </div>
            <button 
              onClick={() => onDeleteProjectRequest(project)}
              className="opacity-0 group-hover:opacity-100 text-notion-textDim hover:text-red-400 p-2 rounded hover:bg-notion-hover transition-all"
              title="Delete Project"
            >
              <Trash2 size={18} />
            </button>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-[160px_1fr] gap-y-2 gap-x-4 mb-10 text-sm items-center relative">
            
            {/* Description */}
            <div className="flex items-center text-notion-textDim self-start py-1.5"><IconWrapper><AlignLeft size={16}/></IconWrapper> Description</div>
            <input 
              type="text"
              className="bg-transparent text-notion-text py-1.5 border-b border-transparent hover:border-notion-border/50 focus:border-notion-textDim/50 outline-none w-full"
              value={project.description || ''}
              placeholder="Short description..."
              onChange={(e) => onUpdateProjectProperty(project.id, 'description', e.target.value)}
            />

            {/* Owner - Editable */}
            <div className="flex items-center text-notion-textDim"><IconWrapper><UserIcon size={16}/></IconWrapper> Owner</div>
            <div className="relative">
              <div 
                className="flex items-center gap-1 overflow-hidden cursor-pointer hover:bg-notion-hover p-1 -ml-1 rounded"
                onClick={() => setIsOwnerPickerOpen(!isOwnerPickerOpen)}
              >
                {project.owner.length > 0 ? project.owner.map(u => (
                  <div key={u.id} className="flex items-center gap-1.5">
                     <Avatar name={u.name} url={u.avatar} />
                     <span className="text-notion-text truncate">{u.name}</span>
                  </div>
                )) : <span className="text-notion-textDim italic pl-1">Empty</span>}
              </div>
              {isOwnerPickerOpen && (
                <div className="absolute top-full left-0 mt-1 w-48 bg-notion-sidebar border border-notion-border rounded shadow-xl z-20">
                  {USERS.map(user => {
                    const isSelected = project.owner.some(u => u.id === user.id);
                    return (
                      <div 
                        key={user.id}
                        className={`p-2 hover:bg-notion-hover cursor-pointer flex items-center gap-2 ${isSelected ? 'bg-notion-hover' : ''}`}
                        onClick={() => {
                          const newOwners = isSelected 
                            ? project.owner.filter(u => u.id !== user.id)
                            : [...project.owner, user];
                          onUpdateProjectProperty(project.id, 'owner', newOwners);
                          setIsOwnerPickerOpen(false);
                        }}
                      >
                        <Avatar name={user.name} url={user.avatar} size="sm"/>
                        <span className="text-notion-text text-sm">{user.name}</span>
                        {isSelected && <CheckCircle2 size={12} className="ml-auto text-blue-500"/>}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Status - Editable */}
            <div className="flex items-center text-notion-textDim"><IconWrapper><CheckCircle2 size={16}/></IconWrapper> Status</div>
            <div className="flex items-center h-8">
               <select 
                 className="bg-transparent text-xs border border-notion-border rounded px-2 py-1 text-notion-text outline-none cursor-pointer hover:bg-notion-hover"
                 value={project.status}
                 onChange={(e) => onUpdateProjectProperty(project.id, 'status', e.target.value)}
               >
                 <option value="In Progress">In Progress</option>
                 <option value="Maintenance">Maintenance</option>
                 <option value="Done">Done</option>
                 <option value="Planning">Planning</option>
                 <option value="Backlog">Backlog</option>
               </select>
            </div>

            <div className="flex items-center text-notion-textDim"><IconWrapper><BarChart2 size={16}/></IconWrapper> Completion</div>
            <div className="flex items-center h-8 w-full max-w-xs"><ProgressBar percentage={completion} /></div>
            
            {/* Dates */}
            <div className="flex items-center text-notion-textDim self-start py-1.5"><IconWrapper><Calendar size={16}/></IconWrapper> Dates</div>
            <div className="flex flex-col gap-1 py-1">
              <div className="flex items-center gap-2">
                 <input 
                   type="date" 
                   className="bg-transparent border border-notion-border rounded px-2 py-0.5 text-xs text-notion-text outline-none focus:border-notion-textDim"
                   value={formatDateForInput(project.startDate)}
                   onChange={(e) => handleDateChange('start', e.target.value)}
                 />
                 <span className="text-notion-textDim text-xs">→</span>
                 {project.isOngoing ? (
                    <div className="bg-notion-hover px-2 py-0.5 rounded text-xs text-notion-text border border-notion-border flex items-center gap-1 cursor-not-allowed opacity-80">
                      <Infinity size={12} /> Ongoing
                    </div>
                 ) : (
                    <input 
                      type="date" 
                      className="bg-transparent border border-notion-border rounded px-2 py-0.5 text-xs text-notion-text outline-none focus:border-notion-textDim"
                      value={project.endDate ? formatDateForInput(project.endDate) : ''}
                      onChange={(e) => handleDateChange('end', e.target.value)}
                    />
                 )}
              </div>
              <div className="flex items-center gap-2 mt-1">
                 <Checkbox checked={!!project.isOngoing} onChange={toggleOngoing} />
                 <span className="text-xs text-notion-textDim cursor-pointer select-none" onClick={toggleOngoing}>
                   In Progress (No definite end date)
                 </span>
              </div>
            </div>

            {/* Priority - Editable */}
            <div className="flex items-center text-notion-textDim self-start py-1.5"><IconWrapper><Flag size={16}/></IconWrapper> Priority</div>
            <div className="py-1.5">
               <select 
                 className="bg-transparent text-xs border border-notion-border rounded px-2 py-1 text-notion-text outline-none cursor-pointer hover:bg-notion-hover"
                 value={project.priority}
                 onChange={(e) => onUpdateProjectProperty(project.id, 'priority', e.target.value)}
               >
                 <option value="High">High</option>
                 <option value="Medium">Medium</option>
                 <option value="Low">Low</option>
               </select>
            </div>
          </div>
          
          <div className="border-t border-notion-border mb-8"></div>

          {/* Quarterly Progress Table */}
          <div className="mb-10">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-notion-text">
               Quarterly Performance
            </h3>
            <QuarterlyTable 
              metrics={project.metrics} 
              onUpdate={(type, month, value) => onUpdateMetric(project.id, type, month, value)}
            />
          </div>

          <div className="border-t border-notion-border mb-8"></div>
          
          {/* Attachments Section */}
          <div className="mb-10">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-notion-text">
              <Paperclip size={20} className="text-notion-textDim"/> Attachments
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
              {project.attachments.map(att => (
                <div key={att.id} className="flex items-center gap-3 p-2 rounded border border-notion-border bg-notion-sidebar hover:bg-notion-hover cursor-pointer group">
                   <div className="p-2 bg-notion-hover rounded text-notion-textDim group-hover:text-notion-text transition-colors">
                      <LinkIcon size={20}/>
                   </div>
                   <div className="flex-1 overflow-hidden">
                      <div className="text-sm font-medium text-notion-text truncate">{att.name}</div>
                      <div className="text-xs text-notion-textDim">{att.addedAt.toLocaleDateString()}</div>
                   </div>
                   <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-notion-textDim hover:text-notion-text mr-2">
                     <ExternalLink size={16} />
                   </a>
                </div>
              ))}
              <div className="flex items-center gap-2 p-2 rounded border border-dashed border-notion-border/50 text-notion-textDim bg-notion-sidebar/30 hover:bg-notion-hover transition-colors">
                 <form onSubmit={handleLinkSubmit} className="flex-1 flex gap-2 w-full">
                    <input 
                      type="text" 
                      className="flex-1 bg-transparent text-sm text-notion-text outline-none placeholder-notion-textDim/50" 
                      placeholder="Paste link here..."
                      value={newAttachmentUrl}
                      onChange={(e) => setNewAttachmentUrl(e.target.value)}
                    />
                    <button type="submit" disabled={!newAttachmentUrl.trim()} className="text-xs font-medium text-notion-blue hover:text-blue-400 disabled:opacity-50">
                       Add Link
                    </button>
                 </form>
              </div>
            </div>
          </div>

          <div className="border-t border-notion-border mb-8"></div>

          <div className="mb-10 group">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-notion-text">About this project</h3>
            <textarea
              className="w-full bg-transparent text-notion-text resize-none outline-none border-l-2 border-transparent focus:border-notion-textDim/50 pl-3 py-1 transition-colors min-h-[100px] text-base leading-relaxed placeholder-notion-textDim/30"
              placeholder="Type '/' for commands..."
              value={project.about || ''}
              onChange={(e) => onUpdateProjectProperty(project.id, 'about', e.target.value)}
            />
          </div>

          <div className="mb-12">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                Tasks
                <span className="text-notion-textDim text-sm font-normal ml-2 bg-notion-hover px-1.5 py-0.5 rounded">
                  {project.tasks.filter(t => t.completed).length} / {project.tasks.length}
                </span>
              </h3>
            </div>
            
            {/* Task Lists Grouped by Quarter -> Month */}
            <div className="space-y-6">
              {[...QUARTERS].map(q => {
                 // Calculate Quarter Stats
                 const tasksInQuarter = project.tasks.filter(t => 
                   t.quarter === q.key || (t.month && q.months.includes(t.month))
                 );
                 const quarterCompletion = tasksInQuarter.length > 0 
                    ? Math.round((tasksInQuarter.filter(t => t.completed).length / tasksInQuarter.length) * 100)
                    : 0;

                 return (
                   <div key={q.key} className="bg-notion-sidebar/30 rounded-lg p-4 border border-notion-border/50">
                      <h4 className="text-sm font-bold text-notion-text mb-4 uppercase tracking-wider flex items-center justify-between">
                        <span>{q.label}</span>
                        {tasksInQuarter.length > 0 && (
                          <div className="flex items-center gap-3">
                             <div className="text-xs text-notion-textDim font-normal">{quarterCompletion}% done</div>
                             <div className="w-20 h-1.5 bg-notion-border rounded-full overflow-hidden">
                                <div 
                                  className={`h-full transition-all duration-500 ease-out ${quarterCompletion === 100 ? 'bg-green-500' : 'bg-blue-500'}`} 
                                  style={{ width: `${quarterCompletion}%` }}
                                ></div>
                             </div>
                          </div>
                        )}
                      </h4>
                      <div className="space-y-4">
                        {q.months.map(month => {
                          const tasksInMonth = project.tasks.filter(t => t.month === month);
                          // Calculate Month Stats
                          const monthCompletion = tasksInMonth.length > 0 
                            ? Math.round((tasksInMonth.filter(t => t.completed).length / tasksInMonth.length) * 100)
                            : 0;

                          return (
                            <div key={month} className="pl-2 border-l-2 border-notion-border/30">
                               <h5 className="text-xs font-semibold text-notion-textDim mb-2 uppercase flex items-center gap-2 justify-between pr-2">
                                  <div className="flex items-center gap-2">
                                    {FULL_MONTH_LABELS[month]}
                                    {tasksInMonth.length > 0 && <span className="bg-notion-hover px-1.5 rounded text-[10px] text-notion-textDim">{tasksInMonth.filter(t=>t.completed).length}/{tasksInMonth.length}</span>}
                                  </div>
                                  {tasksInMonth.length > 0 && (
                                     <span className={`text-[10px] font-medium ${monthCompletion === 100 ? 'text-green-400' : 'text-notion-textDim'}`}>{monthCompletion}%</span>
                                  )}
                               </h5>
                               
                               <div className="flex flex-col space-y-0.5 mb-2">
                                  {tasksInMonth.map(task => (
                                    <div key={task.id} className="group flex items-start gap-3 py-1.5 hover:bg-notion-hover/50 px-2 rounded transition-colors relative">
                                      <div className="mt-0.5">
                                        <Checkbox checked={task.completed} onChange={() => onUpdateTask(project.id, task.id)} />
                                      </div>
                                      <input 
                                          type="text" 
                                          className={`flex-1 text-sm bg-transparent outline-none border-b border-transparent focus:border-notion-textDim/50 pb-0.5 transition-colors ${task.completed ? 'text-notion-textDim line-through decoration-notion-textDim/50' : 'text-notion-text'}`}
                                          value={task.title}
                                          onChange={(e) => onUpdateTaskTitle(project.id, task.id, e.target.value)}
                                      />
                                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-3 transition-opacity ml-2">
                                          {task.assignees.map(u => <Avatar key={u.id} name={u.name} url={u.avatar} size="sm" />)}
                                          <button onClick={() => onDeleteTask(project.id, task.id)} className="text-notion-textDim hover:text-red-400 transition-colors">
                                            <Trash2 size={14} />
                                          </button>
                                      </div>
                                    </div>
                                  ))}
                                  <div 
                                    onClick={() => onAddTask(project.id, q.key, month)}
                                    className="flex items-center gap-3 py-1 px-2 text-notion-textDim/60 hover:text-notion-textDim cursor-pointer opacity-70 hover:opacity-100 rounded transition-all"
                                  >
                                    <Plus size={14} /> <span className="text-xs">Add task to {FULL_MONTH_LABELS[month]}</span>
                                  </div>
                               </div>
                            </div>
                          )
                        })}
                      </div>
                   </div>
                 )
              })}
              
              {/* General / Unscheduled if needed */}
              {project.tasks.filter(t => !t.quarter && !t.month).length > 0 && (
                 <div className="bg-notion-sidebar/30 rounded-lg p-4 border border-notion-border/50">
                    <h4 className="text-sm font-bold text-notion-text mb-4 uppercase tracking-wider">Unscheduled</h4>
                    <div className="flex flex-col space-y-0.5">
                      {project.tasks.filter(t => !t.quarter && !t.month).map(task => (
                        <div key={task.id} className="group flex items-start gap-3 py-1.5 hover:bg-notion-hover/50 px-2 rounded transition-colors relative">
                            <div className="mt-0.5"><Checkbox checked={task.completed} onChange={() => onUpdateTask(project.id, task.id)} /></div>
                            <input 
                                type="text" 
                                className={`flex-1 text-sm bg-transparent outline-none border-b border-transparent focus:border-notion-textDim/50 pb-0.5 transition-colors ${task.completed ? 'text-notion-textDim line-through decoration-notion-textDim/50' : 'text-notion-text'}`}
                                value={task.title}
                                onChange={(e) => onUpdateTaskTitle(project.id, task.id, e.target.value)}
                            />
                             <div className="opacity-0 group-hover:opacity-100 flex items-center gap-3 transition-opacity ml-2">
                                <button onClick={() => onDeleteTask(project.id, task.id)} className="text-notion-textDim hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                             </div>
                        </div>
                      ))}
                    </div>
                 </div>
              )}
            </div>
          </div>

          {/* Comment Section */}
          <div className="mt-12">
              <h3 className="text-sm font-semibold text-notion-textDim mb-4">Comments</h3>
              <div className="space-y-4 mb-6">
                {project.comments.length === 0 ? <div className="text-notion-textDim/50 text-sm italic">No comments yet.</div> : null}
                {project.comments.map(c => {
                  const user = USERS.find(u => u.id === c.userId) || { name: 'Unknown', avatar: '' };
                  return (
                    <div key={c.id} className="flex gap-3 text-sm">
                      <Avatar name={user.name} url={user.avatar} size="sm"/>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-notion-text">{user.name}</span>
                          <span className="text-notion-textDim text-xs">{c.timestamp.toLocaleDateString()} {c.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <p className="text-notion-text mt-0.5">{c.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="flex items-center gap-3">
                 <Avatar name={currentUser.name} url={currentUser.avatar} />
                 <form onSubmit={handleCommentSubmit} className="flex-1 relative">
                   <input 
                     ref={commentInputRef}
                     type="text" 
                     value={newComment}
                     onChange={(e) => setNewComment(e.target.value)}
                     placeholder="Add a comment..." 
                     className="bg-transparent text-sm w-full outline-none text-notion-text placeholder-notion-textDim/50 border-b border-notion-border focus:border-notion-blue pb-1 transition-colors"
                   />
                   <button type="submit" disabled={!newComment.trim()} className="absolute right-0 bottom-1.5 text-notion-blue disabled:opacity-30 hover:text-blue-400">
                     <Send size={14} />
                   </button>
                 </form>
              </div>
          </div>
        </div>
      </div>

      {/* Slide-over Updates Panel (Local Project) */}
      <div className={`absolute top-0 right-0 h-full w-80 bg-notion-sidebar border-l border-notion-border transform transition-transform duration-300 ease-in-out ${showUpdates ? 'translate-x-0' : 'translate-x-full'} shadow-2xl z-50`}>
         <div className="p-4 border-b border-notion-border flex items-center justify-between">
            <h3 className="font-semibold text-notion-text flex items-center gap-2"><Clock size={16}/> Project Updates</h3>
            <button onClick={() => setShowUpdates(false)} className="text-notion-textDim hover:text-white"><X size={18}/></button>
         </div>
         <div className="p-4 overflow-y-auto h-[calc(100%-60px)]">
           <div className="space-y-6 relative">
              <div className="absolute left-[11px] top-2 bottom-2 w-[1px] bg-notion-border"></div>
              {project.history.length === 0 ? <div className="text-notion-textDim text-sm pl-8">No recorded history.</div> : null}
              {project.history.sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()).map(h => {
                const user = USERS.find(u => u.id === h.userId);
                return (
                  <div key={h.id} className="relative pl-8">
                     <div className="absolute left-0 top-1 w-6 h-6 flex items-center justify-center bg-notion-sidebar border border-notion-border rounded-full z-10">
                        <Avatar name={user?.name || '?'} size="sm" />
                     </div>
                     <div className="text-sm">
                        <span className="font-medium text-notion-text">{user?.name}</span>
                        <span className="text-notion-textDim text-xs ml-2">{h.timestamp.toLocaleDateString()}</span>
                        <p className="text-notion-textDim mt-1">{h.action}</p>
                     </div>
                  </div>
                )
              })}
           </div>
         </div>
      </div>
    </div>
  );
}

// ... (Dashboard View Components: ProjectRow, BoardView, TimelineView are mostly unchanged but ensuring imports work) ...

const ProjectRow: React.FC<{ project: Project; onClick: () => void }> = ({ project, onClick }) => {
  const completion = calculateCompletion(project.tasks);
  return (
    <tr onClick={onClick} className="border-b border-notion-border/50 hover:bg-notion-hover/40 transition-colors group cursor-pointer">
      <td className="py-2.5 px-3 border-r border-notion-border/30">
        <div className="flex items-center gap-2 font-medium text-notion-text text-sm hover:underline decoration-notion-textDim/50 underline-offset-2">
          <div className="flex items-center justify-center w-5 h-5">{project.icon}</div>
          {project.name}
          <div className="ml-auto opacity-0 group-hover:opacity-100 text-notion-textDim flex items-center gap-1 text-[10px] border border-notion-border rounded px-1">OPEN</div>
        </div>
      </td>
      <td className="py-2.5 px-3 w-32 border-r border-notion-border/30"><Badge type={project.status} /></td>
      <td className="py-2.5 px-3 border-r border-notion-border/30 text-xs whitespace-pre-line text-notion-textDim/80">{project.description}</td>
      <td className="py-2.5 px-3 border-r border-notion-border/30 text-xs whitespace-nowrap text-notion-textDim/80">{project.duration}</td>
      <td className="py-2.5 px-3 border-r border-notion-border/30">
        <div className="flex -space-x-2 overflow-hidden hover:space-x-0 transition-all">
          {project.owner.map(u => <Avatar key={u.id} name={u.name} url={u.avatar} />)}
        </div>
      </td>
      <td className="py-2.5 px-3 border-r border-notion-border/30"><Badge type={project.priority} /></td>
      <td className="py-2.5 px-3 w-36"><ProgressBar percentage={completion} /></td>
    </tr>
  );
};

// ... BoardView & TimelineView components ...
const BoardView: React.FC<any> = ({ projects, onSelect, onUpdateStatus }) => {
  const columns = ['Backlog', 'In Progress', 'Maintenance', 'Done'];
  const [draggedProjectId, setDraggedProjectId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedProjectId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    if (draggedProjectId) {
      onUpdateStatus(draggedProjectId, status as StatusType);
      setDraggedProjectId(null);
    }
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 h-full items-start">
      {columns.map(status => (
        <div 
          key={status} 
          className="min-w-[280px] w-[280px] flex flex-col h-full rounded"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, status)}
        >
          <div className="flex items-center justify-between mb-3 px-1">
             <div className="flex items-center gap-2">
               <Badge type={status as any} />
               <span className="text-notion-textDim text-xs">{projects.filter((p: Project) => p.status === status).length}</span>
             </div>
             <div className="flex items-center gap-1 text-notion-textDim hover:bg-notion-hover p-1 rounded cursor-pointer"><Plus size={14}/></div>
          </div>
          <div className="space-y-3 flex-1 pb-10 min-h-[200px] border border-transparent transition-colors rounded">
             {projects.filter((p: Project) => p.status === status).map((p: Project) => (
               <div 
                 key={p.id} 
                 draggable
                 onDragStart={(e) => handleDragStart(e, p.id)}
                 onClick={() => onSelect(p.id)} 
                 className="bg-notion-sidebar border border-notion-border rounded p-3 hover:bg-notion-hover cursor-pointer shadow-sm group active:cursor-grabbing hover:shadow-md transition-all"
               >
                  <div className="text-2xl mb-2">{p.icon}</div>
                  <h4 className="font-medium text-notion-text mb-2 group-hover:underline">{p.name}</h4>
                  <div className="mb-3"><ProgressBar percentage={calculateCompletion(p.tasks)} /></div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-notion-border/50">
                     <div className="flex -space-x-1">{p.owner.map(u => <Avatar key={u.id} name={u.name} url={u.avatar} size="sm"/>)}</div>
                     <span className="text-[10px] text-notion-textDim">
                       {p.isOngoing ? 'Ongoing' : p.endDate.toLocaleDateString()}
                     </span>
                  </div>
               </div>
             ))}
             <div className="p-2 rounded hover:bg-notion-hover text-notion-textDim text-sm cursor-pointer flex items-center gap-2 opacity-50 hover:opacity-100">
                <Plus size={14}/> New
             </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const TimelineView: React.FC<{ projects: Project[], onSelect: (id: string) => void }> = ({ projects, onSelect }) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const getPosition = (date: Date) => {
    if (date.getFullYear() < 2025) return 0;
    if (date.getFullYear() > 2025) return 100;
    const month = date.getMonth();
    const day = date.getDate();
    return ((month + (day/30)) / 12) * 100;
  };

  return (
    <div className="border border-notion-border rounded bg-notion-sidebar overflow-hidden flex flex-col h-[600px] shadow-sm">
       <div className="flex border-b border-notion-border bg-notion-bg/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="w-56 p-3 border-r border-notion-border text-xs font-semibold text-notion-textDim shrink-0 bg-notion-bg">Project</div>
          <div className="flex-1 flex relative">
             {months.map((m, i) => (
               <div key={m} className={`flex-1 border-r border-notion-border/30 p-2 text-xs font-medium text-notion-textDim text-center ${i % 2 === 0 ? 'bg-notion-bg/30' : ''}`}>{m}</div>
             ))}
          </div>
       </div>
       <div className="flex-1 overflow-y-auto relative">
          <div className="absolute inset-0 flex left-56 pointer-events-none z-0">
             {months.map((_, i) => (
                <div key={i} className={`flex-1 border-r border-notion-border/10 ${i % 2 === 0 ? 'bg-white/5' : ''}`}></div>
             ))}
          </div>

          {projects.map(p => {
            const startPos = getPosition(p.startDate);
            const endPos = p.isOngoing ? 100 : getPosition(p.endDate);
            const width = Math.max(endPos - startPos, 1);
            
            return (
              <div key={p.id} className="flex border-b border-notion-border/30 hover:bg-notion-hover/50 cursor-pointer relative z-10 h-12" onClick={() => onSelect(p.id)}>
                 <div className="w-56 px-3 py-2 border-r border-notion-border text-sm text-notion-text truncate shrink-0 flex items-center gap-2 bg-notion-sidebar/50 backdrop-blur-sm z-20">
                    <span className="text-base">{p.icon}</span> {p.name}
                 </div>
                 <div className="flex-1 relative py-3 px-1">
                    <div 
                      className={`absolute h-6 rounded-md flex items-center px-2 text-[10px] text-white whitespace-nowrap overflow-hidden shadow-sm border
                        ${p.status === 'Done' ? 'bg-green-600/40 border-green-500/50' : 
                          p.status === 'In Progress' ? 'bg-blue-600/40 border-blue-500/50' : 
                          'bg-gray-600/40 border-gray-500/50'}`}
                      style={{ left: `${startPos}%`, width: `${width}%` }}
                    >
                       <span className="drop-shadow-md font-medium">{Math.round(calculateCompletion(p.tasks))}% {p.isOngoing && '• Ongoing'}</span>
                    </div>
                 </div>
              </div>
            )
          })}
       </div>
    </div>
  )
}

const Dashboard = ({ projects, onAddProject, onSelectProject, onUpdateStatus, view, setView }: any) => {
  const [collapsedGroups, setCollapsedGroups] = useState<{[key: string]: boolean}>({
     'active': false,
     'maintenance': false
  });

  const toggleGroup = (group: string) => {
    setCollapsedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const filteredProjects = useMemo(() => {
    if (view === '2025' || view === 'timeline' || view === 'board') {
       return projects.filter((p: Project) => p.duration.includes('2025') || p.endDate.getFullYear() === 2025 || (p.startDate.getFullYear() <= 2025 && (p.isOngoing || p.endDate.getFullYear() >= 2025)));
    }
    if (view === '2026') {
       return projects.filter((p: Project) => p.duration.includes('2026') || (!p.isOngoing && p.startDate.getFullYear() === 2026));
    }
    return projects;
  }, [projects, view]);

  const groupedProjects = useMemo(() => {
    return {
      active: filteredProjects.filter((p: Project) => p.status === 'In Progress'),
      maintenance: filteredProjects.filter((p: Project) => p.status === 'Maintenance' || p.status === 'Done' || p.status === 'Planning'),
    };
  }, [filteredProjects]);

  return (
    <div className="flex-1 h-screen overflow-y-auto bg-notion-bg p-8 md:p-16 scroll-smooth">
      <div className="max-w-[1400px] mx-auto">
        <div className="mb-12 relative group animate-fade-in">
          <div className="h-48 w-full overflow-hidden rounded-lg mb-8 relative border border-notion-border/20 shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-800 to-black opacity-90"></div>
             <div className="absolute inset-0 flex flex-col items-center justify-center text-notion-text font-mono z-10">
                <div className="text-5xl md:text-6xl font-bold tracking-tighter opacity-20 select-none pointer-events-none">
                  eat(); sleep(); code(); repeat();
                </div>
             </div>
             <img src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=2070" className="w-full h-full object-cover opacity-10 mix-blend-overlay" alt="code"/>
          </div>

          <div className="flex flex-col md:flex-row md:items-end gap-6 mb-6">
             <div className="bg-white p-3 rounded-xl shadow-lg shadow-black/50 -mt-16 z-20 mx-4 md:mx-0">
               <img src="https://upload.wikimedia.org/wikipedia/commons/8/8e/Doh_logo_2016.png" className="w-20 h-20 object-contain" alt="DOH Logo" />
             </div>
             <div className="flex-1 px-2">
                <h1 className="text-4xl font-bold mb-2">DOH Information Systems</h1>
                <div className="flex flex-col md:flex-row gap-4 text-notion-textDim text-sm">
                   <div className="flex items-center gap-2"><span className="opacity-70 bg-notion-hover px-1 rounded">👁️ Projects</span> Overview of all DOH-CHD-CAR Systems</div>
                   <div className="flex items-center gap-2"><span className="opacity-70 bg-notion-hover px-1 rounded">✅ Tasks</span> Detailed breakdown per system</div>
                </div>
             </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-notion-border pb-1 mb-6 sticky top-0 bg-notion-bg z-30 pt-4">
           <div className="flex items-center gap-1">
              <button onClick={() => setView('2025')} className={`text-sm font-medium px-3 py-1.5 rounded hover:bg-notion-hover cursor-pointer transition-all ${view === '2025' ? 'text-notion-text border-b-2 border-notion-text' : 'text-notion-textDim'}`}>2025 Projects</button>
              <button onClick={() => setView('timeline')} className={`text-sm font-medium px-3 py-1.5 rounded hover:bg-notion-hover cursor-pointer transition-all ${view === 'timeline' ? 'text-notion-text border-b-2 border-notion-text' : 'text-notion-textDim'}`}>Timeline</button>
              <button onClick={() => setView('board')} className={`text-sm font-medium px-3 py-1.5 rounded hover:bg-notion-hover cursor-pointer transition-all ${view === 'board' ? 'text-notion-text border-b-2 border-notion-text' : 'text-notion-textDim'}`}>Board</button>
              <button onClick={() => setView('2026')} className={`text-sm font-medium px-3 py-1.5 rounded hover:bg-notion-hover cursor-pointer transition-all ${view === '2026' ? 'text-notion-text border-b-2 border-notion-text' : 'text-notion-textDim'}`}>2026 Projects</button>
           </div>
           <div onClick={onAddProject} className="flex items-center gap-2 bg-notion-blue text-white text-sm cursor-pointer hover:bg-blue-600 px-3 py-1.5 rounded shadow-sm transition-all active:scale-95">
              New <ChevronRight size={14} className="rotate-90"/>
           </div>
        </div>

        {view === 'board' ? (
          <BoardView projects={filteredProjects} onSelect={onSelectProject} onUpdateStatus={onUpdateStatus} />
        ) : view === 'timeline' ? (
          <TimelineView projects={filteredProjects} onSelect={onSelectProject} />
        ) : (
          <>
            <div className="mb-12">
              <div 
                className="flex items-center gap-2 mb-3 group cursor-pointer select-none"
                onClick={() => toggleGroup('active')}
              >
                 <span className={`p-1 hover:bg-notion-hover rounded transition-transform duration-200 ${collapsedGroups['active'] ? '' : 'rotate-90'}`}>
                   <ChevronRight size={16} className="text-notion-textDim"/>
                 </span>
                 <Badge type="In Progress" className="bg-yellow-500/20 text-yellow-200 border border-yellow-500/30 px-2" />
                 <span className="text-notion-textDim text-xs ml-1 font-mono">{groupedProjects.active.length}</span>
                 <div className="ml-2 flex-1 h-[1px] bg-notion-border/50"></div>
              </div>
              
              {!collapsedGroups['active'] && (
                <div className="overflow-x-auto rounded border border-notion-border/30">
                  <table className="w-full text-left border-collapse min-w-[1000px]">
                    <thead className="text-xs text-notion-textDim bg-notion-sidebar/50">
                      <tr>
                        <th className="font-normal py-2.5 px-3 w-[250px] border-r border-notion-border/30">Aa Project name</th>
                        <th className="font-normal py-2.5 px-3 w-32 border-r border-notion-border/30">Status</th>
                        <th className="font-normal py-2.5 px-3 border-r border-notion-border/30">Description</th>
                        <th className="font-normal py-2.5 px-3 border-r border-notion-border/30">Duration</th>
                        <th className="font-normal py-2.5 px-3 border-r border-notion-border/30">Owner</th>
                        <th className="font-normal py-2.5 px-3 border-r border-notion-border/30">Priority</th>
                        <th className="font-normal py-2.5 px-3 w-36">Completion</th>
                      </tr>
                    </thead>
                    <tbody>
                      {groupedProjects.active.map((p: Project) => <ProjectRow key={p.id} project={p} onClick={() => onSelectProject(p.id)} />)}
                    </tbody>
                  </table>
                </div>
              )}
              
              {!collapsedGroups['active'] && (
                <div onClick={onAddProject} className="text-notion-textDim/60 hover:text-notion-textDim cursor-pointer text-sm p-2 flex items-center gap-2 mt-1 transition-colors">
                   <Plus size={14}/> New project
                </div>
              )}
            </div>

            <div className="mb-12">
               <div 
                 className="flex items-center gap-2 mb-3 group cursor-pointer select-none"
                 onClick={() => toggleGroup('maintenance')}
               >
                 <span className={`p-1 hover:bg-notion-hover rounded transition-transform duration-200 ${collapsedGroups['maintenance'] ? '' : 'rotate-90'}`}>
                   <ChevronRight size={16} className="text-notion-textDim"/>
                 </span>
                 <Badge type="Maintenance" className="border border-purple-500/30 px-2" />
                 <span className="text-notion-textDim text-xs ml-1 font-mono">{groupedProjects.maintenance.length}</span>
                 <div className="ml-2 flex-1 h-[1px] bg-notion-border/50"></div>
              </div>
               {!collapsedGroups['maintenance'] && (
                 <div className="overflow-x-auto rounded border border-notion-border/30">
                   <table className="w-full text-left border-collapse min-w-[1000px]">
                     <tbody>
                      {groupedProjects.maintenance.map((p: Project) => <ProjectRow key={p.id} project={p} onClick={() => onSelectProject(p.id)} />)}
                     </tbody>
                  </table>
                </div>
               )}
            </div>
          </>
        )}

      </div>
    </div>
  );
};


// 3. Modals
interface DeleteConfirmModalProps {
  isOpen: boolean;
  projectName: string;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({ isOpen, projectName, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-notion-sidebar border border-notion-border rounded-lg shadow-xl w-full max-w-sm overflow-hidden animate-fade-in">
        <div className="p-6">
          <div className="w-10 h-10 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mb-4 mx-auto">
             <AlertCircle size={20} />
          </div>
          <h3 className="text-lg font-medium text-notion-text text-center mb-2">Delete Project</h3>
          <p className="text-sm text-notion-textDim text-center mb-6">
            Are you sure you want to delete <span className="font-semibold text-notion-text">"{projectName}"</span>? This action cannot be undone.
          </p>
          <div className="flex gap-3">
             <button 
               onClick={onClose}
               className="flex-1 px-4 py-2 border border-notion-border rounded text-sm font-medium text-notion-text hover:bg-notion-hover transition-colors"
             >
               Cancel
             </button>
             <button 
               onClick={onConfirm}
               className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-sm font-medium transition-colors shadow-sm"
             >
               Delete
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 4. Main App Layout
export default function App() {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<DashboardViewType>('2025');
  const [showGlobalUpdates, setShowGlobalUpdates] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const currentUser = USERS[0]; 

  // -- Helper for Task Calculation --
  // Calculates percentage based on filtered tasks (either by Month or Quarter)
  const recalculatePercentage = (tasks: Task[], filterFn: (t: Task) => boolean): number => {
     const filtered = tasks.filter(filterFn);
     if (filtered.length === 0) return 0;
     const completed = filtered.filter(t => t.completed).length;
     return Math.round((completed / filtered.length) * 100);
  };

  // -- Actions --

  const handleTaskToggle = (projectId: string, taskId: string) => {
    setProjects(prevProjects => {
      return prevProjects.map(p => {
        if (p.id !== projectId) return p;
        
        const task = p.tasks.find(t => t.id === taskId);
        const action = task?.completed ? `Unchecked task "${task.title}"` : `Completed task "${task.title}"`;
        const updateLog: ProjectUpdate = { id: `h${Date.now()}`, userId: currentUser.id, action, timestamp: new Date(), projectId: p.id, projectName: p.name };
        
        // Update tasks
        const updatedTasks: Task[] = p.tasks.map(t => {
             if (t.id !== taskId) return t;
             const newCompleted = !t.completed;
             return { ...t, completed: newCompleted, status: (newCompleted ? 'Done' : 'In Progress') as StatusType };
        });

        // Recalculate Metric for Month AND Quarter
        let updatedMetrics = { ...p.metrics };
        let accomplishment = { ...p.metrics.accomplishment };

        if (task?.month) {
           const monthKey = task.month;
           const newMonthVal = recalculatePercentage(updatedTasks, t => t.month === monthKey);
           accomplishment[monthKey] = newMonthVal;

           // Also recalc Quarter
           const quarterKey = getQuarterFromMonth(monthKey);
           if (quarterKey) {
             // Filter tasks that belong to any month in this quarter
             const quarterMonths = QUARTERS.find(q => q.key === quarterKey)?.months || [];
             const finalQuarterVal = recalculatePercentage(updatedTasks, t => t.quarter === quarterKey || (t.month && quarterMonths.includes(t.month)));
             accomplishment[quarterKey.toLowerCase() as keyof MonthlyMetric] = finalQuarterVal;
           }
        } else if (task?.quarter) {
           // Fallback if no month but has quarter
           const quarterKey = task.quarter;
           const newQuarterVal = recalculatePercentage(updatedTasks, t => t.quarter === quarterKey);
           accomplishment[quarterKey.toLowerCase() as keyof MonthlyMetric] = newQuarterVal;
        }

        updatedMetrics.accomplishment = accomplishment;

        return {
          ...p,
          history: [updateLog, ...p.history],
          tasks: updatedTasks,
          metrics: updatedMetrics
        };
      });
    });
  };

  const handleUpdateTaskTitle = (projectId: string, taskId: string, newTitle: string) => {
    setProjects(prev => prev.map(p => {
      if(p.id !== projectId) return p;
      return { ...p, tasks: p.tasks.map(t => t.id === taskId ? { ...t, title: newTitle } : t) }
    }));
  };

  const handleUpdateProjectProperty = (projectId: string, field: keyof Project, value: any) => {
    setProjects(prev => prev.map(p => {
      if(p.id !== projectId) return p;
      let newHistory = p.history;
      if (['status', 'priority'].includes(field)) {
         newHistory = [{ 
           id: `h${Date.now()}`, userId: currentUser.id, 
           action: `Changed ${field} to ${value}`, timestamp: new Date(),
           projectId: p.id, projectName: p.name
         }, ...p.history];
      }
      return { ...p, [field]: value, history: newHistory };
    }));
  };

  const handleUpdateMetric = (projectId: string, type: 'target' | 'accomplishment', month: keyof MonthlyMetric, value: number) => {
    setProjects(prev => prev.map(p => {
      if(p.id !== projectId) return p;
      return {
        ...p,
        metrics: {
          ...p.metrics,
          [type]: {
            ...p.metrics[type],
            [month]: value
          }
        }
      };
    }));
  };

  const handleUpdateDates = (projectId: string, start: string, end: string | null, isOngoing: boolean) => {
    setProjects(prev => prev.map(p => {
      if(p.id !== projectId) return p;
      const startDate = new Date(start);
      let endDate = p.endDate;
      let duration = '';
      
      if (isOngoing) {
         endDate = new Date(); // Or keep old date, but ignore it
         duration = `${formatDate(startDate)} → Ongoing`;
      } else if (end) {
         endDate = new Date(end);
         duration = `${formatDate(startDate)} → ${formatDate(endDate)}`;
      } else {
         duration = `${formatDate(startDate)} → ?`;
      }

      return { ...p, startDate, endDate, isOngoing, duration };
    }));
  };

  const handleUpdateStatus = (projectId: string, newStatus: StatusType) => {
    handleUpdateProjectProperty(projectId, 'status', newStatus);
  };

  const handleAddTask = (projectId: string, quarter?: QuarterKey, month?: MonthKey) => {
    setProjects(prevProjects => {
      return prevProjects.map(p => {
        if (p.id !== projectId) return p;
        const newTask: Task = { 
          id: `t${Date.now()}`, 
          title: 'New Task', 
          completed: false, 
          assignees: [], 
          status: 'In Progress',
          quarter: quarter,
          month: month
        };
        const updateLog: ProjectUpdate = { id: `h${Date.now()}`, userId: currentUser.id, action: 'Added a new task', timestamp: new Date(), projectId: p.id, projectName: p.name };
        const updatedTasks = [...p.tasks, newTask];

        // Recalculate Metric for Month AND Quarter
        let updatedMetrics = { ...p.metrics };
        let accomplishment = { ...p.metrics.accomplishment };

        if (month) {
           const newMonthVal = recalculatePercentage(updatedTasks, t => t.month === month);
           accomplishment[month] = newMonthVal;

           const quarterKey = getQuarterFromMonth(month);
           if (quarterKey) {
             const quarterMonths = QUARTERS.find(q => q.key === quarterKey)?.months || [];
             const finalQuarterVal = recalculatePercentage(updatedTasks, t => t.quarter === quarterKey || (t.month && quarterMonths.includes(t.month)));
             accomplishment[quarterKey.toLowerCase() as keyof MonthlyMetric] = finalQuarterVal;
           }
        } else if (quarter) {
           const newQuarterVal = recalculatePercentage(updatedTasks, t => t.quarter === quarter);
           accomplishment[quarter.toLowerCase() as keyof MonthlyMetric] = newQuarterVal;
        }

        updatedMetrics.accomplishment = accomplishment;

        return { ...p, tasks: updatedTasks, history: [updateLog, ...p.history], metrics: updatedMetrics };
      });
    });
  };

  const handleDeleteTask = (projectId: string, taskId: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      
      const taskToDelete = p.tasks.find(t => t.id === taskId);
      const updatedTasks = p.tasks.filter(t => t.id !== taskId);

      // Recalculate Metric for Month AND Quarter
        let updatedMetrics = { ...p.metrics };
        let accomplishment = { ...p.metrics.accomplishment };

        if (taskToDelete?.month) {
           const monthKey = taskToDelete.month;
           const newMonthVal = recalculatePercentage(updatedTasks, t => t.month === monthKey);
           accomplishment[monthKey] = newMonthVal;

           const quarterKey = getQuarterFromMonth(monthKey);
           if (quarterKey) {
             const quarterMonths = QUARTERS.find(q => q.key === quarterKey)?.months || [];
             const finalQuarterVal = recalculatePercentage(updatedTasks, t => t.quarter === quarterKey || (t.month && quarterMonths.includes(t.month)));
             accomplishment[quarterKey.toLowerCase() as keyof MonthlyMetric] = finalQuarterVal;
           }
        } else if (taskToDelete?.quarter) {
           const quarterKey = taskToDelete.quarter;
           const newQuarterVal = recalculatePercentage(updatedTasks, t => t.quarter === quarterKey);
           accomplishment[quarterKey.toLowerCase() as keyof MonthlyMetric] = newQuarterVal;
        }

        updatedMetrics.accomplishment = accomplishment;

      return { ...p, tasks: updatedTasks, metrics: updatedMetrics };
    }));
  };

  const handleAddProject = () => {
    const newProject: Project = {
      id: `p${Date.now()}`,
      name: 'Untitled Project',
      icon: '📄',
      status: 'In Progress', 
      owner: [currentUser],
      priority: 'Medium',
      duration: 'Jan 1, 2025 → Dec 31, 2025',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-12-31'),
      isOngoing: false,
      metrics: { target: {}, accomplishment: {} },
      tasks: [],
      about: '',
      comments: [],
      history: [{ id: `h${Date.now()}`, userId: currentUser.id, action: 'Created project', timestamp: new Date(), projectId: `p${Date.now()}`, projectName: 'Untitled Project' }],
      attachments: []
    };
    setProjects(prev => [...prev, newProject]);
    setActiveProjectId(newProject.id);
  };

  const confirmDeleteProject = () => {
    if (projectToDelete) {
      setProjects(prev => prev.filter(p => p.id !== projectToDelete.id));
      if (activeProjectId === projectToDelete.id) setActiveProjectId(null);
      setProjectToDelete(null);
    }
  };

  const handleAddComment = (projectId: string, text: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      return { ...p, comments: [...p.comments, { id: `c${Date.now()}`, userId: currentUser.id, text, timestamp: new Date() }] };
    }));
  };

  const handleAddAttachment = (projectId: string, type: 'file' | 'link', name: string, url: string) => {
    setProjects(prev => prev.map(p => {
       if (p.id !== projectId) return p;
       return { ...p, attachments: [...p.attachments, { id: `a${Date.now()}`, name, type, url, addedAt: new Date() }] };
    }));
  };

  const activeProject = activeProjectId ? projects.find(p => p.id === activeProjectId) : null;
  const allUpdates = useMemo(() => projects.flatMap(p => p.history).sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()), [projects]);

  return (
    <div className="flex w-full h-screen bg-notion-bg text-notion-text font-sans overflow-hidden">
      <Sidebar 
        projects={projects} 
        onSelectProject={setActiveProjectId} 
        activeProjectId={activeProjectId}
        onAddProject={handleAddProject}
        onShowGlobalUpdates={() => setShowGlobalUpdates(true)}
      />
      
      <main className="flex-1 flex flex-col h-full relative transition-all">
        {/* Top Navbar */}
        <div className="h-11 flex items-center px-4 justify-between bg-notion-bg sticky top-0 z-40 w-full select-none border-b border-notion-border/50 backdrop-blur-sm bg-notion-bg/95">
          <div className="flex items-center gap-2 text-sm text-notion-textDim overflow-hidden">
             {activeProject ? (
               <div className="flex items-center gap-1">
                 <span onClick={() => setActiveProjectId(null)} className="hover:bg-notion-hover px-2 py-1 rounded cursor-pointer truncate hidden md:block transition-colors">DOH Information Systems</span>
                 <span className="text-notion-textDim/50">/</span>
                 <span className="hover:bg-notion-hover px-2 py-1 rounded cursor-pointer truncate font-medium text-notion-text flex items-center gap-2 transition-colors">
                   <div className="flex items-center justify-center w-5 h-5 text-base">{activeProject.icon}</div> {activeProject.name}
                 </span>
               </div>
             ) : (
                <span className="font-medium text-notion-text px-2">Dashboard</span>
             )}
          </div>
          <div className="flex items-center gap-3 text-notion-textDim">
             <span className="text-xs hidden md:block opacity-60">Synced</span>
             <div className="hover:bg-notion-hover p-1.5 rounded cursor-pointer transition-colors"><MoreHorizontal size={18}/></div>
          </div>
        </div>

        {/* Content Area */}
        {activeProject ? (
          <ProjectDetail 
            project={activeProject} 
            onUpdateTask={handleTaskToggle} 
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
            onUpdateTaskTitle={handleUpdateTaskTitle}
            onUpdateProjectProperty={handleUpdateProjectProperty}
            onUpdateDates={handleUpdateDates}
            onDeleteProjectRequest={setProjectToDelete}
            onAddComment={handleAddComment}
            onAddAttachment={handleAddAttachment}
            onUpdateMetric={handleUpdateMetric}
            currentUser={currentUser}
          />
        ) : (
          <Dashboard 
            projects={projects} 
            onAddProject={handleAddProject}
            onSelectProject={setActiveProjectId}
            onUpdateStatus={handleUpdateStatus}
            view={currentView}
            setView={setCurrentView}
          />
        )}

        {/* Mobile Back Button */}
        {activeProject && (
          <div className="absolute top-16 left-4 md:hidden z-50">
             <button onClick={() => setActiveProjectId(null)} className="flex items-center gap-1 bg-notion-sidebar border border-notion-border px-3 py-2 rounded-full text-xs shadow-xl text-notion-text font-medium active:scale-95 transition-all">
                <CornerUpLeft size={14} /> Back
             </button>
          </div>
        )}

        {/* Global Updates Panel */}
        <div className={`absolute top-0 right-0 h-full w-96 bg-notion-sidebar border-l border-notion-border transform transition-transform duration-300 ease-in-out ${showGlobalUpdates ? 'translate-x-0' : 'translate-x-full'} shadow-2xl z-50`}>
         <div className="p-4 border-b border-notion-border flex items-center justify-between">
            <h3 className="font-semibold text-notion-text flex items-center gap-2"><Clock size={16}/> Global Updates</h3>
            <button onClick={() => setShowGlobalUpdates(false)} className="text-notion-textDim hover:text-white"><X size={18}/></button>
         </div>
         <div className="p-4 overflow-y-auto h-[calc(100%-60px)]">
           <div className="space-y-6 relative">
              <div className="absolute left-[11px] top-2 bottom-2 w-[1px] bg-notion-border"></div>
              {allUpdates.length === 0 ? <div className="text-notion-textDim text-sm pl-8">No recorded activity.</div> : null}
              {allUpdates.map(h => {
                const user = USERS.find(u => u.id === h.userId);
                return (
                  <div key={h.id} className="relative pl-8">
                     <div className="absolute left-0 top-1 w-6 h-6 flex items-center justify-center bg-notion-sidebar border border-notion-border rounded-full z-10">
                        <Avatar name={user?.name || '?'} size="sm" />
                     </div>
                     <div className="text-sm">
                        <div className="flex items-center gap-2">
                           <span className="font-medium text-notion-text">{user?.name}</span>
                           <span className="text-notion-textDim text-xs">{h.timestamp.toLocaleDateString()}</span>
                        </div>
                        {h.projectName && <div className="text-[10px] text-blue-400 mt-0.5">{h.projectName}</div>}
                        <p className="text-notion-textDim mt-1">{h.action}</p>
                     </div>
                  </div>
                )
              })}
           </div>
         </div>
      </div>

      {/* Delete Modal */}
      <DeleteConfirmModal 
        isOpen={!!projectToDelete} 
        projectName={projectToDelete?.name || ''} 
        onClose={() => setProjectToDelete(null)}
        onConfirm={confirmDeleteProject}
      />

      </main>
    </div>
  );
}