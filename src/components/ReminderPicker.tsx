import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface ReminderPickerProps {
  reminder?: string;
  onReminderChange: (reminder?: string) => void;
}

export function ReminderPicker({ reminder, onReminderChange }: ReminderPickerProps) {
  const [date, setDate] = useState<Date | undefined>(
    reminder ? new Date(reminder) : undefined
  );
  const [time, setTime] = useState(
    reminder ? format(new Date(reminder), "HH:mm") : "09:00"
  );

  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    if (selectedDate) {
      const [hours, minutes] = time.split(':');
      const reminderDate = new Date(selectedDate);
      reminderDate.setHours(parseInt(hours), parseInt(minutes));
      onReminderChange(reminderDate.toISOString());
    }
  };

  const handleTimeChange = (newTime: string) => {
    setTime(newTime);
    if (date) {
      const [hours, minutes] = newTime.split(':');
      const reminderDate = new Date(date);
      reminderDate.setHours(parseInt(hours), parseInt(minutes));
      onReminderChange(reminderDate.toISOString());
    }
  };

  const clearReminder = () => {
    setDate(undefined);
    onReminderChange(undefined);
  };

  return (
    <div className="flex items-center gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={cn(
              "justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="h-4 w-4 mr-2" />
            {date ? format(date, "PPP") : "Set reminder"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-3">
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              initialFocus
              className={cn("p-3 pointer-events-auto")}
              disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
            />
            <div className="mt-3 space-y-2">
              <Label htmlFor="time" className="text-sm font-medium">
                Time
              </Label>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="time"
                  type="time"
                  value={time}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="w-auto"
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      
      {reminder && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearReminder}
          className="h-8 w-8 p-0"
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
}