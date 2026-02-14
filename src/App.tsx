import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import LoadingScreen from "@/components/LoadingScreen";
import ScrollToTop from "@/components/ScrollToTop";
import Index from "./pages/Index";
import About from "./pages/About";
import Activities from "./pages/Activities";
import BiblicalReading from "./pages/BiblicalReading";
import BibleBookDetail from "./pages/BibleBookDetail";
import Contact from "./pages/Contact";
import Gallery from "./pages/Gallery";
import FAQ from "./pages/FAQ";
import Install from "./pages/Install";
import Auth from "./pages/Auth";
import AIChat from "./pages/AIChat";
import PrayerForum from "./pages/PrayerForum";
import Careme2026 from "./pages/Careme2026";
import Admin from "./pages/Admin";
import AdminReadings from "./pages/admin/AdminReadings";
import AdminPrayers from "./pages/admin/AdminPrayers";
import AdminContact from "./pages/admin/AdminContact";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminHome from "./pages/admin/AdminHome";
import AdminAbout from "./pages/admin/AdminAbout";
import AdminActivities from "./pages/admin/AdminActivities";
import AdminGallery from "./pages/admin/AdminGallery";
import AdminFAQ from "./pages/admin/AdminFAQ";
import AdminAI from "./pages/admin/AdminAI";
import Creator from "./pages/Creator";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          {isLoading && <LoadingScreen />}
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/about" element={<About />} />
              <Route path="/activities" element={<Activities />} />
              <Route path="/biblical-reading" element={<BiblicalReading />} />
              <Route path="/bible-book/:bookId" element={<BibleBookDetail />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/contacts" element={<Contact />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/install" element={<Install />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/ai-chat" element={<AIChat />} />
              <Route path="/prayer-forum" element={<PrayerForum />} />
              <Route path="/careme-2026" element={<Careme2026 />} />
              <Route path="/createur" element={<Creator />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/home" element={<AdminHome />} />
              <Route path="/admin/about" element={<AdminAbout />} />
              <Route path="/admin/activities" element={<AdminActivities />} />
              <Route path="/admin/readings" element={<AdminReadings />} />
              <Route path="/admin/prayers" element={<AdminPrayers />} />
              <Route path="/admin/gallery" element={<AdminGallery />} />
              <Route path="/admin/faq" element={<AdminFAQ />} />
              <Route path="/admin/contact" element={<AdminContact />} />
              <Route path="/admin/ai" element={<AdminAI />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

export default App;
