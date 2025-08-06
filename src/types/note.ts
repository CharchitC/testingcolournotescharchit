export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'todo';
  todos?: TodoItem[];
  color: 'yellow' | 'orange' | 'red' | 'pink' | 'purple' | 'blue' | 'green' | 'gray';
  isPinned: boolean;
  isArchived: boolean;
  labels: string[];
  reminder?: string;
  images?: string[];
  createdAt: string;
  updatedAt: string;
}