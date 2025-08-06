import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, X } from "lucide-react";
import { TodoItem } from "@/types/note";

interface TodoListProps {
  todos: TodoItem[];
  onTodosChange: (todos: TodoItem[]) => void;
  readOnly?: boolean;
}

export function TodoList({ todos, onTodosChange, readOnly = false }: TodoListProps) {
  const [newTodo, setNewTodo] = useState("");

  const addTodo = () => {
    if (newTodo.trim()) {
      const newTodoItem: TodoItem = {
        id: Date.now().toString(),
        text: newTodo.trim(),
        completed: false,
      };
      onTodosChange([...todos, newTodoItem]);
      setNewTodo("");
    }
  };

  const updateTodo = (id: string, updates: Partial<TodoItem>) => {
    onTodosChange(todos.map(todo => 
      todo.id === id ? { ...todo, ...updates } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    onTodosChange(todos.filter(todo => todo.id !== id));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTodo();
    }
  };

  return (
    <div className="space-y-2">
      {todos.map((todo) => (
        <div key={todo.id} className="flex items-center gap-2 group">
          <Checkbox
            checked={todo.completed}
            onCheckedChange={(checked) => 
              updateTodo(todo.id, { completed: !!checked })
            }
            disabled={readOnly}
          />
          <Input
            value={todo.text}
            onChange={(e) => updateTodo(todo.id, { text: e.target.value })}
            className={`flex-1 border-none bg-transparent p-0 h-auto focus-visible:ring-0 ${
              todo.completed ? 'line-through text-muted-foreground' : ''
            }`}
            readOnly={readOnly}
          />
          {!readOnly && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => deleteTodo(todo.id)}
              className="opacity-0 group-hover:opacity-100 h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      ))}
      
      {!readOnly && (
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-muted-foreground" />
          <Input
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Add a new item"
            className="border-none bg-transparent p-0 h-auto focus-visible:ring-0 placeholder:text-muted-foreground"
            autoFocus={!readOnly}
          />
          {newTodo.trim() && (
            <Button
              onClick={addTodo}
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-primary"
            >
              <Plus className="h-3 w-3" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}