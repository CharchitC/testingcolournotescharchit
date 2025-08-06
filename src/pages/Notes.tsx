import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Plus, StickyNote, Settings, Pin, Archive, Trash, List, Share, SortAsc, SortDesc } from "lucide-react";
import { Note, TodoItem } from "@/types/note";
import { NoteCard } from "@/components/NoteCard";
import { NoteEditor } from "@/components/NoteEditor";
import { SearchBar } from "@/components/SearchBar";
import { ColorPicker, type NoteColor } from "@/components/ColorPicker";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "@/hooks/use-toast";

interface NotesProps {
  onNavigateSettings: () => void;
}

export default function Notes({ onNavigateSettings }: NotesProps) {
  const [notes, setNotes] = useLocalStorage<Note[]>("notes", []);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNote, setSelectedNote] = useState<Note | undefined>();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [filterColor, setFilterColor] = useState<NoteColor | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'notes' | 'archive'>('notes');
  const [mobileActionsNoteId, setMobileActionsNoteId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const filteredNotes = useMemo(() => {
    const activeNotes = notes.filter(note => 
      activeTab === 'archive' ? note.isArchived : !note.isArchived
    );
    
    const filtered = activeNotes.filter((note) => {
      const matchesSearch = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (note.todos && note.todos.some(todo => 
          todo.text.toLowerCase().includes(searchQuery.toLowerCase())
        )) ||
        (note.labels && note.labels.some(label => 
          label.toLowerCase().includes(searchQuery.toLowerCase())
        ));
      
      const matchesColor = filterColor === 'all' || note.color === filterColor;
      
      return matchesSearch && matchesColor;
    });

    return filtered.sort((a, b) => {
      // Sort pinned notes first
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      // Then sort by date based on sortOrder
      const dateA = new Date(a.updatedAt).getTime();
      const dateB = new Date(b.updatedAt).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
  }, [notes, searchQuery, filterColor, activeTab, sortOrder]);

  const handleCreateNote = () => {
    setSelectedNote(undefined);
    setIsEditorOpen(true);
  };

  const handleEditNote = (note: Note) => {
    setSelectedNote(note);
    setIsEditorOpen(true);
  };

  const handleSaveNote = (noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    
    if (selectedNote) {
      // Update existing note
      setNotes(prev => prev.map(note => 
        note.id === selectedNote.id
          ? { ...note, ...noteData, updatedAt: now }
          : note
      ));
      toast({
        title: "Note updated",
        description: "Your note has been successfully updated.",
        duration: 1000,
      });
    } else {
      // Create new note
      const newNote: Note = {
        id: Date.now().toString(),
        ...noteData,
        createdAt: now,
        updatedAt: now,
      };
      setNotes(prev => [newNote, ...prev]);
      toast({
        title: "Note created",
        description: "Your new note has been created.",
        duration: 1000,
      });
    }
    
    setIsEditorOpen(false);
    setSelectedNote(undefined);
  };

  const handleDeleteNote = (id: string) => {
    setNotes(prev => prev.filter(note => note.id !== id));
    toast({
      title: "Note deleted",
      description: "Your note has been deleted.",
      variant: "destructive",
      duration: 1000,
    });
  };

  const handleColorChange = (id: string, color: NoteColor) => {
    setNotes(prev => prev.map(note =>
      note.id === id ? { ...note, color, updatedAt: new Date().toISOString() } : note
    ));
  };

  const handleTogglePin = (id: string) => {
    setNotes(prev => prev.map(note =>
      note.id === id ? { 
        ...note, 
        isPinned: !note.isPinned, 
        updatedAt: new Date().toISOString() 
      } : note
    ));
    
    const note = notes.find(n => n.id === id);
    toast({
      title: note?.isPinned ? "Note unpinned" : "Note pinned",
      description: note?.isPinned ? "Note removed from top" : "Note pinned to top",
      duration: 1000,
    });
  };

  const handleToggleArchive = (id: string) => {
    setNotes(prev => prev.map(note =>
      note.id === id ? { 
        ...note, 
        isArchived: !note.isArchived, 
        isPinned: false, // Unpin when archiving
        updatedAt: new Date().toISOString() 
      } : note
    ));
    
    const note = notes.find(n => n.id === id);
    toast({
      title: note?.isArchived ? "Note unarchived" : "Note archived",
      description: note?.isArchived ? "Note moved to notes" : "Note moved to archive",
      duration: 1000,
    });
  };

  const handleTodoUpdate = (noteId: string, todos: TodoItem[]) => {
    setNotes(prev => prev.map(note =>
      note.id === noteId ? { 
        ...note, 
        todos, 
        updatedAt: new Date().toISOString() 
      } : note
    ));
  };

  const handleNoteDoubleClick = (noteId: string) => {
    setMobileActionsNoteId(mobileActionsNoteId === noteId ? null : noteId);
  };

  const handleShareNote = async (note: Note) => {
    try {
      const noteContent = `${note.title || 'Untitled'}\n\n${note.content || ''}\n\nLabels: ${note.labels?.join(', ') || 'None'}\nCreated: ${new Date(note.createdAt).toLocaleDateString()}`;
      
      // Check if Web Share API is supported and available
      const canUseWebShare = navigator.share && navigator.canShare;
      
      if (canUseWebShare) {
        try {
          const files: File[] = [];
          
          // Add text file
          const textBlob = new Blob([noteContent], { type: 'text/plain' });
          const textFile = new File([textBlob], `${(note.title || 'note').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`, { type: 'text/plain' });
          files.push(textFile);
          
          // Check if files can be shared
          if (navigator.canShare({ files })) {
            await navigator.share({
              title: note.title || 'Untitled Note',
              files: files
            });
            return;
          }
        } catch (shareError) {
          console.log('Web Share API failed, falling back to download');
        }
      }
      
      // Fallback: Download files directly
      if (note.images && note.images.length > 0) {
        // Multiple files - create zip
        const JSZip = (await import('jszip')).default;
        const zipFile = new JSZip();
        
        // Add text file to zip
        zipFile.file(`${(note.title || 'note').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`, noteContent);
        
        // Add images to zip
        for (let i = 0; i < note.images.length; i++) {
          try {
            const response = await fetch(note.images[i]);
            const blob = await response.blob();
            const extension = blob.type.split('/')[1] || 'jpg';
            zipFile.file(`image_${i + 1}.${extension}`, blob);
          } catch (error) {
            console.error('Error adding image to zip:', error);
          }
        }
        
        const content = await zipFile.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(note.title || 'note').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        // Single text file - direct download
        const blob = new Blob([noteContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(note.title || 'note').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error sharing note:', error);
      // Show user-friendly error
      alert('Unable to share note. Please try again.');
    }
  };


  // Hide mobile actions when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setMobileActionsNoteId(null);
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-primary text-primary-foreground animate-slide-in-right">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6 animate-fade-in">
            <div className="flex items-center gap-3">
              <StickyNote className="h-8 w-8 animate-scale-in" />
              <h1 className="text-3xl font-bold">Color Notes</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={onNavigateSettings}
                className="h-9 w-9 p-0 hover:bg-white/20 hover-scale"
              >
                <Settings className="h-4 w-4" />
              </Button>
              <ThemeToggle />
            </div>
          </div>
          
          <div className="space-y-4 animate-fade-in">
            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
            
            <div className="flex items-center gap-4 flex-wrap animate-fade-in">
              <span className="text-sm font-medium">Filter by color:</span>
              <div className="flex gap-2">
                <Button
                  variant={filterColor === 'all' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setFilterColor('all')}
                  className="text-foreground hover-scale"
                >
                  All
                </Button>
                <ColorPicker
                  selectedColor={filterColor === 'all' ? 'yellow' : filterColor}
                  onColorChange={(color) => setFilterColor(color)}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Sort:</span>
                <Select value={sortOrder} onValueChange={(value: 'newest' | 'oldest') => setSortOrder(value)}>
                  <SelectTrigger className="w-[140px] text-foreground">
                    <SelectValue className="text-foreground" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover text-popover-foreground">
                    <SelectItem value="newest" className="text-foreground">
                      <div className="flex items-center gap-2">
                        <SortDesc className="h-4 w-4" />
                        Newest First
                      </div>
                    </SelectItem>
                    <SelectItem value="oldest" className="text-foreground">
                      <div className="flex items-center gap-2">
                        <SortAsc className="h-4 w-4" />
                        Oldest First
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 animate-fade-in">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'notes' | 'archive')} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="notes" className="flex items-center gap-2">
              <StickyNote className="h-4 w-4" />
              Notes ({notes.filter(n => !n.isArchived).length})
            </TabsTrigger>
            <TabsTrigger value="archive" className="flex items-center gap-2">
              <Archive className="h-4 w-4" />
              Archive ({notes.filter(n => n.isArchived).length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="notes" className="mt-0">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-16 animate-scale-in">
                <StickyNote className="h-16 w-16 mx-auto text-muted-foreground mb-4 animate-fade-in" />
                <h3 className="text-xl font-semibold mb-2">
                  {searchQuery || filterColor !== 'all' ? 'No notes found' : 'No notes yet'}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {searchQuery || filterColor !== 'all' 
                    ? 'Try adjusting your search or filter'
                    : 'Create your first note to get started!'
                  }
                </p>
                {(!searchQuery && filterColor === 'all') && (
                  <Button onClick={handleCreateNote} size="lg" className="hover-scale">
                    <Plus className="h-5 w-5 mr-2" />
                    Create Your First Note
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-2 animate-fade-in">
                {filteredNotes.map((note, index) => (
                  <div 
                    key={note.id} 
                    className="flex items-center justify-between p-4 bg-card hover:bg-accent/50 rounded-lg border border-border transition-colors animate-fade-in group"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div 
                      className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
                      onClick={() => handleEditNote(note)}
                      onDoubleClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleNoteDoubleClick(note.id);
                      }}
                    >
                      <div className={`w-1 h-12 rounded-full bg-note-${note.color} flex-shrink-0`}></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {note.isPinned && <Pin className="h-3 w-3 text-primary flex-shrink-0" />}
                          <h3 className="font-medium truncate text-foreground">
                            {note.title || 'Untitled'}
                          </h3>
                        </div>
                        {note.content && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {note.content}
                          </p>
                        )}
                        {note.todos && note.todos.length > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <List className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              {note.todos.filter(t => t.completed).length}/{note.todos.length} tasks
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-xs text-muted-foreground flex-shrink-0">
                        {new Date(note.updatedAt).toLocaleDateString('en-GB', { 
                          day: 'numeric', 
                          month: 'short' 
                        })}
                      </div>
                      <div className={`flex gap-1 transition-opacity ${mobileActionsNoteId === note.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShareNote(note);
                          }}
                          className="h-8 w-8 p-0"
                          title="Share"
                        >
                          <Share className="h-3 w-3 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTogglePin(note.id);
                          }}
                          className="h-8 w-8 p-0"
                          title={note.isPinned ? "Unpin" : "Pin"}
                        >
                          <Pin className={`h-3 w-3 ${note.isPinned ? 'text-primary' : 'text-muted-foreground'}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleArchive(note.id);
                          }}
                          className="h-8 w-8 p-0"
                          title="Archive"
                        >
                          <Archive className="h-3 w-3 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNote(note.id);
                          }}
                          className="h-8 w-8 p-0"
                          title="Delete"
                        >
                           <Trash className="h-3 w-3 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="archive" className="mt-0">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-16 animate-scale-in">
                <Archive className="h-16 w-16 mx-auto text-muted-foreground mb-4 animate-fade-in" />
                <h3 className="text-xl font-semibold mb-2">
                  {searchQuery || filterColor !== 'all' ? 'No archived notes found' : 'No archived notes'}
                </h3>
                <p className="text-muted-foreground">
                  {searchQuery || filterColor !== 'all' 
                    ? 'Try adjusting your search or filter'
                    : 'Archived notes will appear here'
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-2 animate-fade-in">
                {filteredNotes.map((note, index) => (
                  <div 
                    key={note.id} 
                    className="flex items-center justify-between p-4 bg-card hover:bg-accent/50 rounded-lg border border-border transition-colors animate-fade-in group"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div 
                      className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
                      onClick={() => handleEditNote(note)}
                      onDoubleClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleNoteDoubleClick(note.id);
                      }}
                    >
                      <div className={`w-1 h-12 rounded-full bg-note-${note.color} flex-shrink-0`}></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {note.isPinned && <Pin className="h-3 w-3 text-primary flex-shrink-0" />}
                          <h3 className="font-medium truncate text-foreground">
                            {note.title || 'Untitled'}
                          </h3>
                        </div>
                        {note.content && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {note.content}
                          </p>
                        )}
                        {note.todos && note.todos.length > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <List className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              {note.todos.filter(t => t.completed).length}/{note.todos.length} tasks
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-xs text-muted-foreground flex-shrink-0">
                        {new Date(note.updatedAt).toLocaleDateString('en-GB', { 
                          day: 'numeric', 
                          month: 'short' 
                        })}
                      </div>
                      <div className={`flex gap-1 transition-opacity ${mobileActionsNoteId === note.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShareNote(note);
                          }}
                          className="h-8 w-8 p-0"
                          title="Share"
                        >
                          <Share className="h-3 w-3 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTogglePin(note.id);
                          }}
                          className="h-8 w-8 p-0"
                          title={note.isPinned ? "Unpin" : "Pin"}
                        >
                          <Pin className={`h-3 w-3 ${note.isPinned ? 'text-primary' : 'text-muted-foreground'}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleArchive(note.id);
                          }}
                          className="h-8 w-8 p-0"
                          title="Unarchive"
                        >
                          <Archive className="h-3 w-3 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNote(note.id);
                          }}
                          className="h-8 w-8 p-0"
                          title="Delete"
                        >
                          <Trash className="h-3 w-3 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button
          onClick={handleCreateNote}
          className="h-14 w-14 rounded-full shadow-float bg-primary hover:bg-primary/90 text-primary-foreground hover-scale animate-scale-in"
          size="sm"
          title="Create Note"
        >
          <Plus className="h-6 w-6" />
        </Button>
      </div>

      {/* Note Editor Modal */}
      <NoteEditor
        note={selectedNote}
        isOpen={isEditorOpen}
        onSave={handleSaveNote}
        onClose={() => {
          setIsEditorOpen(false);
          setSelectedNote(undefined);
        }}
      />
    </div>
  );
}