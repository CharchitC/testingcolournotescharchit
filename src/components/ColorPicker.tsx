import { cn } from "@/lib/utils";

export type NoteColor = 'yellow' | 'orange' | 'red' | 'pink' | 'purple' | 'blue' | 'green' | 'gray';

interface ColorPickerProps {
  selectedColor: NoteColor;
  onColorChange: (color: NoteColor) => void;
  className?: string;
}

const colors: { name: NoteColor; class: string }[] = [
  { name: 'yellow', class: 'bg-note-yellow' },
  { name: 'orange', class: 'bg-note-orange' },
  { name: 'red', class: 'bg-note-red' },
  { name: 'pink', class: 'bg-note-pink' },
  { name: 'purple', class: 'bg-note-purple' },
  { name: 'blue', class: 'bg-note-blue' },
  { name: 'green', class: 'bg-note-green' },
  { name: 'gray', class: 'bg-note-gray' },
];

export function ColorPicker({ selectedColor, onColorChange, className }: ColorPickerProps) {
  return (
    <div className={cn("flex gap-2", className)}>
      {colors.map((color) => (
        <button
          key={color.name}
          className={cn(
            "w-6 h-6 rounded-full border-2 transition-all duration-200",
            color.class,
            selectedColor === color.name
              ? "border-primary ring-2 ring-primary/30 scale-110"
              : "border-border hover:scale-105"
          )}
          onClick={() => onColorChange(color.name)}
          aria-label={`Select ${color.name} color`}
        />
      ))}
    </div>
  );
}