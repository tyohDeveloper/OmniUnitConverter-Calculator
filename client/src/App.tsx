import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import { ConverterProvider } from "@/components/unit-converter/context/ConverterContext";
import { LiveAnnouncer } from "@/features/unit-converter/components/LiveAnnouncer";

// Single page, no routing: the artifact must render from any URL path
// (file://, a hosted sub-path, or the apex), so nothing depends on location.
// MotionConfig: every framer-motion animation follows the OS reduced-motion setting (AX-4).
function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        {/* The provider wraps the toasts and the page header so their labels follow the language (AX-6). */}
        <ConverterProvider>
          <Toaster />
          <Home />
          <LiveAnnouncer />
        </ConverterProvider>
      </TooltipProvider>
    </MotionConfig>
  );
}

export default App;
