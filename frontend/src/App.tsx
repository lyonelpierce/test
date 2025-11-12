import React, { useState } from "react";
import { ProtocolList } from "./components/ProtocolList";
import { PageViewer } from "./components/PageViewer";
import { Protocol } from "./types";
import ImagesList from "./components/ImageOverview";
import ContentTable from "./components/TableofContents";

const App: React.FC = () => {
  const [selectedProtocol, setSelectedProtocol] = useState<Protocol | null>(
    null
  );
  const [selectedPageIndex, setSelectedPageIndex] = useState(0);
  const [selectedSectionId, setSelectedSectionId] = useState<
    string | undefined
  >(undefined);

  // Reset page index when protocol changes
  const handleSelectProtocol = (protocol: Protocol | null) => {
    setSelectedProtocol(protocol);
    setSelectedPageIndex(0);
    setSelectedSectionId(undefined);
  };

  // Handle navigation from TOC
  const handleNavigateFromTOC = (pageIndex: number, sectionId?: string) => {
    setSelectedPageIndex(pageIndex);
    setSelectedSectionId(sectionId);
  };

  return (
    <div className="container">
      <h1 style={{ textAlign: "center", marginBottom: 30, color: "#1e293b" }}>
        Protocol Viewer
      </h1>

      <div className="protocol-grid">
        <ProtocolList
          onSelectProtocol={handleSelectProtocol}
          selectedProtocol={selectedProtocol}
        />

        <ContentTable
          protocol={selectedProtocol}
          selectedPageIndex={selectedPageIndex}
          selectedSectionId={selectedSectionId}
          onNavigate={handleNavigateFromTOC}
        />

        <PageViewer
          protocol={selectedProtocol}
          selectedPageIndex={selectedPageIndex}
          setSelectedPageIndex={setSelectedPageIndex}
          scrollToSectionId={selectedSectionId}
        />

        <ImagesList
          protocolId={selectedProtocol?.id || ""}
          selectedPage={selectedPageIndex}
        />
      </div>
    </div>
  );
};

export default App;
