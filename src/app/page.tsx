import Scene from "@/components/3d/Scene";
import LeftPanel from "@/components/layout/LeftPanel";
import RightPanel from "@/components/layout/RightPanel";
import BottomPanel from "@/components/layout/BottomPanel";
import AIAnalysisPanel from "@/components/layout/AIAnalysisPanel";
import ConnectWallet from "@/components/web3/ConnectWallet";
import GovernanceStatus from "@/components/web3/GovernanceStatus";
import TransactionModal from "@/components/web3/TransactionModal";
import RoomLobby from "@/components/layout/RoomLobby";
import MultiplayerSync from "@/components/multiplayer/MultiplayerSync";
import FutureProjectionToggle from "@/components/layout/FutureProjectionToggle";

export default function Home() {
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black selection:bg-cyan-900">
      <Scene />
      
      {/* UI Overlay layer */}
      <div className="absolute inset-0 pointer-events-none z-10">
        <div className="pointer-events-auto h-full w-full">
          <MultiplayerSync />
          <RoomLobby />
          <GovernanceStatus />
          <ConnectWallet />
          <FutureProjectionToggle />
          <LeftPanel />
          <AIAnalysisPanel />
          <RightPanel />
          <BottomPanel />
          <TransactionModal />
        </div>
      </div>
    </main>
  );
}
