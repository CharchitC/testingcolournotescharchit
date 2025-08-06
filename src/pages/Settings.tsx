import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Home, Download, Upload, FileText, AlertCircle, User, Edit3, Check, X } from "lucide-react";
import { Note } from "@/types/note";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";

interface SettingsProps {
  onNavigateHome: () => void;
}

export default function Settings({ onNavigateHome }: SettingsProps) {
  const [notes, setNotes] = useLocalStorage<Note[]>("notes", []);
  const [username, setUsername] = useLocalStorage<string>("username", "");
  const [isImporting, setIsImporting] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [tempUsername, setTempUsername] = useState("");

  const handleExportNotes = () => {
    if (notes.length === 0) {
      toast({
        title: "No notes to export",
        description: "Create some notes first before exporting.",
        duration: 1000,
      });
      return;
    }

    const dataStr = JSON.stringify(notes, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `color-notes-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Notes exported",
      description: `${notes.length} notes exported successfully.`,
      duration: 1000,
    });
  };

  const handleImportNotes = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importedNotes: Note[] = JSON.parse(content);
        
        // Validate the imported data structure
        if (!Array.isArray(importedNotes)) {
          throw new Error("Invalid file format");
        }

        // Basic validation for note structure
        const validNotes = importedNotes.filter(note => 
          note && 
          typeof note.id === 'string' && 
          typeof note.title === 'string' && 
          typeof note.content === 'string' && 
          typeof note.color === 'string'
        );

        if (validNotes.length === 0) {
          throw new Error("No valid notes found in file");
        }

        // Merge with existing notes, avoiding duplicates by ID
        const existingIds = new Set(notes.map(note => note.id));
        const newNotes = validNotes.filter(note => !existingIds.has(note.id));
        
        if (newNotes.length === 0) {
          toast({
            title: "No new notes",
            description: "All notes in the file already exist.",
            duration: 1000,
          });
        } else {
          setNotes(prev => [...prev, ...newNotes]);
          toast({
            title: "Notes imported",
            description: `${newNotes.length} new notes imported successfully.`,
            duration: 1000,
          });
        }
      } catch (error) {
        toast({
          title: "Import failed",
          description: "Please check your file format and try again.",
          variant: "destructive",
          duration: 1000,
        });
      } finally {
        setIsImporting(false);
        // Reset the input
        event.target.value = '';
      }
    };

    reader.readAsText(file);
  };

  const handleClearAllNotes = () => {
    if (notes.length === 0) {
      toast({
        title: "No notes to clear",
        description: "You don't have any notes to delete.",
        duration: 1000,
      });
      return;
    }

    if (window.confirm(`Are you sure you want to delete all ${notes.length} notes? This action cannot be undone.`)) {
      setNotes([]);
      toast({
        title: "All notes deleted",
        description: "All your notes have been permanently deleted.",
        variant: "destructive",
        duration: 1000,
      });
    }
  };

  const handleEditUsername = () => {
    setTempUsername(username);
    setIsEditingUsername(true);
  };

  const handleSaveUsername = () => {
    setUsername(tempUsername.trim());
    setIsEditingUsername(false);
    toast({
      title: "Username updated",
      description: "Your username has been saved.",
      duration: 1000,
    });
  };

  const handleCancelEditUsername = () => {
    setTempUsername("");
    setIsEditingUsername(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-primary text-primary-foreground animate-slide-in-right">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6 animate-fade-in">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={onNavigateHome}
                className="h-9 w-9 p-0 hover:bg-white/20 hover-scale"
              >
                <Home className="h-5 w-5" />
              </Button>
              <h1 className="text-3xl font-bold animate-fade-in">Settings</h1>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="space-y-6 animate-fade-in">
          {/* Username Card */}
          <Card className="hover-scale animate-scale-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                User Profile
              </CardTitle>
              <CardDescription>
                Manage your profile information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">Username:</span>
                  {isEditingUsername ? (
                    <div className="flex items-center gap-2 flex-1 animate-fade-in">
                      <Input
                        value={tempUsername}
                        onChange={(e) => setTempUsername(e.target.value)}
                        placeholder="Enter your username"
                        className="flex-1"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveUsername();
                          if (e.key === 'Escape') handleCancelEditUsername();
                        }}
                      />
                      <Button
                        size="sm"
                        onClick={handleSaveUsername}
                        className="h-8 w-8 p-0 hover-scale"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleCancelEditUsername}
                        className="h-8 w-8 p-0 hover-scale"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 flex-1">
                      <span className="text-primary font-medium">
                        {username || "Guest User"}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleEditUsername}
                        className="h-8 w-8 p-0 hover-scale"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
                {!username && !isEditingUsername && (
                  <Button
                    onClick={handleEditUsername}
                    size="sm"
                    variant="outline"
                    className="hover-scale"
                  >
                    <User className="h-4 w-4 mr-2" />
                    Set Username
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Stats Card */}
          <Card className="hover-scale">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Your Notes
              </CardTitle>
              <CardDescription>
                Overview of your stored notes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {notes.length} notes
              </div>
              <p className="text-sm text-muted-foreground">
                All notes are stored locally on your device
              </p>
            </CardContent>
          </Card>

          {/* Export Notes */}
          <Card className="hover-scale">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Export Notes
              </CardTitle>
              <CardDescription>
                Download all your notes as a JSON file for backup
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleExportNotes} 
                className="w-full"
                disabled={notes.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export All Notes ({notes.length})
              </Button>
            </CardContent>
          </Card>

          {/* Import Notes */}
          <Card className="hover-scale">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Import Notes
              </CardTitle>
              <CardDescription>
                Import notes from a previously exported JSON file
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  type="file"
                  accept=".json"
                  onChange={handleImportNotes}
                  disabled={isImporting}
                  className="cursor-pointer"
                />
                {isImporting && (
                  <p className="text-sm text-muted-foreground animate-fade-in">
                    Importing notes...
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-destructive/50 hover-scale">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-5 w-5" />
                Danger Zone
              </CardTitle>
              <CardDescription>
                Irreversible actions that will permanently delete your data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleClearAllNotes}
                variant="destructive"
                className="w-full"
                disabled={notes.length === 0}
              >
                Delete All Notes ({notes.length})
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                This action cannot be undone. Make sure to export your notes first if you want to keep them.
              </p>
            </CardContent>
          </Card>
        </div>
        
        {/* Footer */}
        <div className="text-center py-8 animate-fade-in">
          <p className="text-sm text-muted-foreground">
            Made with ❤️ by Charchit
          </p>
        </div>
      </div>
    </div>
  );
}