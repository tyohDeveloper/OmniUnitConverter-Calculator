import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";

// Single page, no routing: the artifact must render from any URL path
// (file://, a hosted sub-path, or the apex), so nothing depends on location.
// MotionConfig: every framer-motion animation follows the OS reduced-motion setting (AX-4).
function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <Toaster />
        <Home />
      </TooltipProvider>
    </MotionConfig>
  );
}

export default App;
