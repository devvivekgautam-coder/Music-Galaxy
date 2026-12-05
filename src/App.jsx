import { GalaxyProvider, useGalaxy } from "./context/GalaxyContext";
import ErrorBoundary from "./components/ErrorBoundary";
import LeftSidebar from "./components/LeftSidebar";
import TopBar from "./components/TopBar";
import RightPanel from "./components/RightPanel";
import PlayerBar from "./components/PlayerBar";
import MobileBottomNav from "./components/MobileBottomNav";
import ExpandedPlayer from "./components/ExpandedPlayer";
import YouTubeAudioEngine from "./components/YouTubeAudioEngine";
import CreatePlaylistModal from "./components/CreatePlaylistModal";
import AddToPlaylistModal from "./components/AddToPlaylistModal";
import AuthModal from "./components/AuthModal";
import InstallGuideModal from "./components/InstallGuideModal";
import {
  OfflineStatusBanner,
  UpdatePromptBanner,
} from "./components/PwaStatusBanners";
import Toast from "./components/Toast";
import HomeView from "./views/HomeView";
import SearchView from "./views/SearchView";
import LibraryView from "./views/LibraryView";
import DetailView from "./views/DetailView";
import ArtistView from "./views/ArtistView";
import ProfileView from "./views/ProfileView";

function AppShell() {
  const { route, mainScrollRef, isSidebarCollapsed, isRightPanelOpen } =
    useGalaxy();

  const renderPage = () => {
    switch (route.page) {
      case "search":
        return <SearchView />;
      case "library":
        return <LibraryView />;
      case "artist":
        return <ArtistView />;
      case "profile":
        return <ProfileView />;
      case "playlist":
      case "album":
      case "genre":
        return <DetailView />;
      case "home":
      default:
        return <HomeView />;
    }
  };

  return (
    <div
      className={`sp-app-shell ${
        isSidebarCollapsed ? "left-collapsed" : ""
      } ${isRightPanelOpen ? "right-open" : "right-closed"}`}
    >
      <div className="sp-workspace">
        <LeftSidebar />

        <main className="sp-main-panel">
          <TopBar />
          <OfflineStatusBanner />
          <div className="sp-main-scroll" ref={mainScrollRef}>
            {renderPage()}
          </div>
        </main>

        <RightPanel />
      </div>

      <YouTubeAudioEngine />
      <PlayerBar />
      <MobileBottomNav />
      <ExpandedPlayer />
      <CreatePlaylistModal />
      <AddToPlaylistModal />
      <AuthModal />
      <InstallGuideModal />
      <UpdatePromptBanner />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GalaxyProvider>
        <AppShell />
      </GalaxyProvider>
    </ErrorBoundary>
  );
}
