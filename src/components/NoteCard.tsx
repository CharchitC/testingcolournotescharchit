import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { 
  MoreVertical, 
  Edit, 
  Trash2, 
  Palette, 
  Pin, 
  PinOff, 
  Archive, 
  ArchiveRestore,
  Clock,
  List,
  FileText,
  Download,
  Share,
  Image
} from "lucide-react";
import { format } from "date-fns";
import { Note, TodoItem } from "@/types/note";
import { ColorPicker, type NoteColor } from "./ColorPicker";
import { TodoList } from "./TodoList";
import { LabelManager } from "./LabelManager";
import { toast } from "@/hooks/use-toast";

const colorClasses = {
  yellow: 'bg-note-yellow text-note-yellow-foreground',
  orange: 'bg-note-orange text-note-orange-foreground',
  red: 'bg-note-red text-note-red-foreground',
  pink: 'bg-note-pink text-note-pink-foreground',
  purple: 'bg-note-purple text-note-purple-foreground',
  blue: 'bg-note-blue text-note-blue-foreground',
  green: 'bg-note-green text-note-green-foreground',
  gray: 'bg-note-gray text-note-gray-foreground',
};

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  onColorChange: (id: string, color: NoteColor) => void;
  onTogglePin: (id: string) => void;
  onToggleArchive: (id: string) => void;
  onTodoUpdate: (noteId: string, todos: TodoItem[]) => void;
}

export function NoteCard({ note, onEdit, onDelete, onColorChange, onTogglePin, onToggleArchive, onTodoUpdate }: NoteCardProps) {
  
  const downloadNote = () => {
    const noteContent = {
      title: note.title || "Untitled",
      content: note.content,
      type: note.type,
      todos: note.todos,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
      hasImages: note.images && note.images.length > 0
    };
    
    const dataStr = JSON.stringify(noteContent, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${note.title || 'note'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Note downloaded",
      description: "Note has been saved to your device.",
    });
  };

  const shareNote = async () => {
    const noteText = `${note.title || 'Untitled'}\n\n${note.content}${
      note.todos ? '\n\nTodo items:\n' + note.todos.map(todo => `${todo.completed ? '✓' : '○'} ${todo.text}`).join('\n') : ''
    }`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: note.title || 'Untitled Note',
          text: noteText,
        });
      } catch (error) {
        // Fallback to clipboard if share fails
        await navigator.clipboard.writeText(noteText);
        toast({
          title: "Note copied",
          description: "Note content copied to clipboard.",
        });
      }
    } else {
      // Fallback for browsers without Web Share API
      await navigator.clipboard.writeText(noteText);
      toast({
        title: "Note copied",
        description: "Note content copied to clipboard.",
      });
    }
  };
  return (
    <Card 
      className={`group relative cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-1 animate-fade-in hover-scale ${colorClasses[note.color]} ${
        note.isPinned ? 'ring-2 ring-primary/20' : ''
      }`}
      onClick={() => onEdit(note)}
    >
      {note.isPinned && (
        <div className="absolute top-2 left-2 z-10">
          <Pin className="h-4 w-4 text-primary fill-current" />
        </div>
      )}
      
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {note.type === 'todo' ? (
                <List className="h-3 w-3 text-muted-foreground" />
              ) : (
                <FileText className="h-3 w-3 text-muted-foreground" />
              )}
               <h3 className="font-semibold text-sm line-clamp-2">
                 {note.title || "Untitled"}
               </h3>
            </div>
            
            {note.labels && note.labels.length > 0 && (
              <div className="mt-1">
                <LabelManager labels={note.labels} onLabelsChange={() => {}} readOnly />
              </div>
            )}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover-scale"
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="animate-scale-in">
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                onEdit(note);
              }} className="cursor-pointer">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                onTogglePin(note.id);
              }} className="cursor-pointer">
                {note.isPinned ? (
                  <>
                    <PinOff className="h-4 w-4 mr-2" />
                    Unpin
                  </>
                ) : (
                  <>
                    <Pin className="h-4 w-4 mr-2" />
                    Pin
                  </>
                )}
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                onToggleArchive(note.id);
              }} className="cursor-pointer">
                {note.isArchived ? (
                  <>
                    <ArchiveRestore className="h-4 w-4 mr-2" />
                    Unarchive
                  </>
                ) : (
                  <>
                    <Archive className="h-4 w-4 mr-2" />
                    Archive
                  </>
                )}
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                downloadNote();
              }} className="cursor-pointer">
                <Download className="h-4 w-4 mr-2" />
                Download
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                shareNote();
              }} className="cursor-pointer">
                <Share className="h-4 w-4 mr-2" />
                Share
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem asChild>
                <div className="flex items-center cursor-pointer">
                  <Palette className="h-4 w-4 mr-2" />
                  <ColorPicker
                    selectedColor={note.color}
                    onColorChange={(color) => onColorChange(note.id, color)}
                  />
                </div>
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(note.id);
                }} 
                className="cursor-pointer text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {note.type === 'todo' && note.todos ? (
          <div className="mb-3" onClick={(e) => e.stopPropagation()}>
            <TodoList
              todos={note.todos}
              onTodosChange={(todos) => onTodoUpdate(note.id, todos)}
              readOnly={false}
            />
          </div>
        ) : (
          note.content && (
            <p className="text-sm text-muted-foreground line-clamp-6 whitespace-pre-wrap mb-3">
              {note.content}
            </p>
          )
        )}
        
        {note.images && note.images.length > 0 && (
          <div className="mb-3 flex items-center gap-2 text-muted-foreground">
            <Image className="h-4 w-4" />
            <span className="text-xs">
              {note.images.length} image{note.images.length !== 1 ? 's' : ''}
            </span>
          </div>
        )}
        
        {note.reminder && (
          <div className="flex items-center gap-1 text-xs text-primary mb-2">
            <Clock className="h-3 w-3" />
            {format(new Date(note.reminder), "MMM dd, yyyy 'at' h:mm a")}
          </div>
        )}
        
        <div className="text-xs text-muted-foreground">
          {new Date(note.updatedAt).toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
}