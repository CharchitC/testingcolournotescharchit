import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";

interface LabelManagerProps {
  labels: string[];
  onLabelsChange: (labels: string[]) => void;
  readOnly?: boolean;
}

export function LabelManager({ labels, onLabelsChange, readOnly = false }: LabelManagerProps) {
  const [newLabel, setNewLabel] = useState("");

  const addLabel = () => {
    if (newLabel.trim() && !labels.includes(newLabel.trim())) {
      onLabelsChange([...labels, newLabel.trim()]);
      setNewLabel("");
    }
  };

  const removeLabel = (labelToRemove: string) => {
    onLabelsChange(labels.filter(label => label !== labelToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addLabel();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        {labels.map((label) => (
          <Badge
            key={label}
            variant="secondary"
            className="text-xs"
          >
            {label}
            {!readOnly && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeLabel(label)}
                className="ml-1 h-3 w-3 p-0 hover:bg-transparent"
              >
                <X className="h-2 w-2" />
              </Button>
            )}
          </Badge>
        ))}
      </div>
      
      {!readOnly && (
        <div className="flex items-center gap-2">
          <Plus className="h-3 w-3 text-muted-foreground" />
          <Input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Add label"
            className="border-none bg-transparent p-0 h-auto text-xs focus-visible:ring-0"
          />
        </div>
      )}
    </div>
  );
}