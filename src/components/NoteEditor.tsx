import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Note, TodoItem } from "@/types/note";
import { ColorPicker, type NoteColor } from "./ColorPicker";
import { TodoList } from "./TodoList";
import { ReminderPicker } from "./ReminderPicker";
import { LabelManager } from "./LabelManager";
import { ImageUpload } from "./ImageUpload";
import { FileText, List } from "lucide-react";

interface NoteEditorProps {
  note?: Note;
  isOpen: boolean;
  onSave: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
}

export function NoteEditor({ note, isOpen, onSave, onClose }: NoteEditorProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState<'text' | 'todo'>('text');
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [color, setColor] = useState<NoteColor>("yellow");
  const [labels, setLabels] = useState<string[]>([]);
  const [reminder, setReminder] = useState<string | undefined>();
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setType(note.type);
      setTodos(note.todos || []);
      setColor(note.color);
      setLabels(note.labels || []);
      setReminder(note.reminder);
      setImages(note.images || []);
    } else {
      setTitle("");
      setContent("");
      setType('text');
      setTodos([]);
      setColor("yellow");
      setLabels([]);
      setReminder(undefined);
      setImages([]);
    }
  }, [note]);

  const handleSave = () => {
    const hasContent = title.trim() || content.trim() || (type === 'todo' && todos.length > 0);
    if (hasContent) {
      onSave({
        title: title.trim(),
        content: content.trim(),
        type,
        todos: type === 'todo' ? todos : undefined,
        color,
        isPinned: note?.isPinned || false,
        isArchived: note?.isArchived || false,
        labels,
        reminder,
        images,
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-screen h-screen max-w-none max-h-none flex flex-col gap-4 border-0 bg-background p-4 shadow-lg m-0 rounded-none">
        <DialogHeader className="pb-2 flex-shrink-0">
          <DialogTitle className="text-lg">{note ? "Edit Note" : "Create New Note"}</DialogTitle>
          <DialogDescription className="sr-only">
            {note ? "Edit your existing note" : "Create a new note or todo list"}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-3 overflow-y-auto flex-1 pr-2 -mr-2 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter note title..."
              className="mt-1"
            />
          </div>

          {note ? (
            // Editing mode - show only the current type content
            type === 'text' ? (
              <div>
                <Label htmlFor="content" className="text-sm">Content</Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your note here..."
                  className="mt-1 min-h-[120px] resize-none"
                />
              </div>
            ) : (
              <div>
                <Label className="text-sm">Todo Items</Label>
                <div className="mt-1 p-2 border rounded-md">
                  <TodoList
                    todos={todos}
                    onTodosChange={setTodos}
                  />
                </div>
              </div>
            )
          ) : (
            // Creating mode - show tabs to choose type
            <Tabs value={type} onValueChange={(value) => setType(value as 'text' | 'todo')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="text" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Text Note
                </TabsTrigger>
                <TabsTrigger value="todo" className="flex items-center gap-2">
                  <List className="h-4 w-4" />
                  Todo List
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="text" className="space-y-3">
                <div>
                  <Label htmlFor="content" className="text-sm">Content</Label>
                  <Textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your note here..."
                    className="mt-1 min-h-[120px] resize-none"
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="todo" className="space-y-3">
                <div>
                  <Label className="text-sm">Todo Items</Label>
                  <div className="mt-1 p-2 border rounded-md">
                    <TodoList
                      todos={todos}
                      onTodosChange={setTodos}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}


          <div>
            <Label className="text-sm">Color</Label>
            <div className="mt-1">
              <ColorPicker
                selectedColor={color}
                onColorChange={setColor}
              />
            </div>
          </div>

          <ImageUpload
            images={images}
            onImagesChange={setImages}
          />

        </div>
        
        <div className="flex justify-end gap-2 pt-3 border-t flex-shrink-0 mt-auto">
          <Button variant="outline" onClick={onClose} className="hover-scale flex-1 sm:flex-none">
            Cancel
          </Button>
          <Button onClick={handleSave} className="hover-scale flex-1 sm:flex-none">
            {note ? "Update" : "Create"} Note
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}