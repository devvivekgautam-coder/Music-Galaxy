import { GalaxyProvider } from "./context/GalaxyContext";
import StarCanvas from "./components/StarCanvas";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import Sidebar from "./components/Sidebar";
import MobileToolbar from "./components/MobileToolbar";
import SongsSection from "./components/SongsSection";
import PlayerBar from "./components/PlayerBar";
import CreatePlaylistModal from "./components/CreatePlaylistModal";
import AddToPlaylistModal from "./components/AddToPlaylistModal";
import AuthModal from "./components/AuthModal";
import Toast from "./components/Toast";

export default function App() {
  return (
    <GalaxyProvider>
      <StarCanvas />
      <Navbar />
      <HeroSection />

      <div className="main-layout" id="mainGrid">
        <Sidebar />
        <main className="mg-content">
          <MobileToolbar />
          <SongsSection />
        </main>
      </div>

      <PlayerBar />
      <CreatePlaylistModal />
      <AddToPlaylistModal />
      <AuthModal />
      <Toast />
    </GalaxyProvider>
  );
}
