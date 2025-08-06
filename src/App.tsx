import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Notes from "./pages/Notes";
import Settings from "./pages/Settings";

const queryClient = new QueryClient();

const App = () => {
  const [currentPage, setCurrentPage] = useState<'notes' | 'settings'>('notes');

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {currentPage === 'notes' ? (
          <Notes onNavigateSettings={() => setCurrentPage('settings')} />
        ) : (
          <Settings onNavigateHome={() => setCurrentPage('notes')} />
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
