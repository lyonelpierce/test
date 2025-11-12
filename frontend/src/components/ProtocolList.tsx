import React, { useState } from "react";
import { useQuery } from "@apollo/client";
import * as Collapsible from "@radix-ui/react-collapsible";
import { GET_PROTOCOLS, GET_ALL_LABELS } from "../graphql/queries";
import { Protocol, Connection, ProtocolLabel } from "../types";
import { LabelManager } from "./LabelManager";

interface ProtocolListProps {
  onSelectProtocol: (protocol: Protocol) => void;
  selectedProtocol: Protocol | null;
}

export const ProtocolList: React.FC<ProtocolListProps> = ({
  onSelectProtocol,
  selectedProtocol,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([]);
  const [filterOpen, setFilterOpen] = useState(true);

  const { loading, error, data } = useQuery<{
    protocols: Connection<Protocol>;
  }>(GET_PROTOCOLS, {
    variables: {
      query: searchQuery || undefined,
      labelIds: selectedLabelIds.length > 0 ? selectedLabelIds : undefined,
      first: 50,
    },
  });

  const { data: allLabelsData } = useQuery<{
    allLabels: ProtocolLabel[];
  }>(GET_ALL_LABELS);

  if (loading) return <div className="loading">Loading protocols...</div>;
  if (error) return <div className="error">Error: {error.message}</div>;

  const protocols = data?.protocols.edges.map((edge) => edge.node) || [];
  const allLabels = allLabelsData?.allLabels || [];

  // Get unique label names for filtering
  const uniqueLabels = allLabels.reduce((acc, label) => {
    if (!acc.find((l) => l.name === label.name)) {
      acc.push(label);
    }
    return acc;
  }, [] as ProtocolLabel[]);

  const toggleLabelFilter = (labelName: string) => {
    // Get all label IDs with this name
    const labelIds = allLabels
      .filter((l) => l.name === labelName)
      .map((l) => l.id);

    if (selectedLabelIds.some((id) => labelIds.includes(id))) {
      // Remove all label IDs with this name
      setSelectedLabelIds(
        selectedLabelIds.filter((id) => !labelIds.includes(id))
      );
    } else {
      // Add all label IDs with this name
      setSelectedLabelIds([...selectedLabelIds, ...labelIds]);
    }
  };

  const isLabelSelected = (labelName: string) => {
    const labelIds = allLabels
      .filter((l) => l.name === labelName)
      .map((l) => l.id);
    return selectedLabelIds.some((id) => labelIds.includes(id));
  };

  return (
    <div className="protocol-list">
      <h2
        style={{
          marginTop: 0,
          marginBottom: 16,
          fontSize: 18,
          fontWeight: 600,
        }}
      >
        Protocols
      </h2>

      <input
        type="text"
        placeholder="Search protocols..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="search-box"
      />

      {uniqueLabels.length > 0 && (
        <Collapsible.Root
          open={filterOpen}
          onOpenChange={setFilterOpen}
          style={{
            marginTop: 12,
            marginBottom: 12,
            border: "1px solid #e2e8f0",
            borderRadius: 6,
            overflow: "hidden",
            backgroundColor: "white",
          }}
        >
          <Collapsible.Trigger asChild>
            <button
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 12px",
                backgroundColor:
                  selectedLabelIds.length > 0 ? "#eff6ff" : "#f8fafc",
                border: "none",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
                color: "#1e293b",
                transition: "background-color 0.2s",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 14 }}>🏷️</span>
                <span>FILTER BY TAGS</span>
                {selectedLabelIds.length > 0 && (
                  <span
                    style={{
                      backgroundColor: "#3b82f6",
                      color: "white",
                      padding: "2px 6px",
                      borderRadius: 10,
                      fontSize: 10,
                      fontWeight: 700,
                      marginLeft: 4,
                    }}
                  >
                    {selectedLabelIds.length}
                  </span>
                )}
              </div>
              <span
                style={{
                  fontSize: 16,
                  transform: filterOpen ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s",
                }}
              >
                ▼
              </span>
            </button>
          </Collapsible.Trigger>

          <Collapsible.Content
            style={{
              padding: "12px",
              backgroundColor: "white",
              borderTop: "1px solid #e2e8f0",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {uniqueLabels.map((label) => {
                const selected = isLabelSelected(label.name);
                return (
                  <button
                    key={label.name}
                    onClick={() => toggleLabelFilter(label.name)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 6,
                      fontSize: 12,
                      border: "2px solid",
                      borderColor: selected
                        ? label.color || "#6b7280"
                        : "#e2e8f0",
                      backgroundColor: selected
                        ? label.color || "#6b7280"
                        : "white",
                      color: selected ? "white" : "#64748b",
                      cursor: "pointer",
                      fontWeight: selected ? 600 : 500,
                      transition: "all 0.15s",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    {selected && <span style={{ fontSize: 10 }}>✓</span>}
                    {label.name}
                  </button>
                );
              })}
            </div>

            {selectedLabelIds.length > 0 && (
              <button
                onClick={() => setSelectedLabelIds([])}
                style={{
                  marginTop: 10,
                  width: "100%",
                  padding: "6px 12px",
                  borderRadius: 6,
                  fontSize: 12,
                  border: "1px solid #fecaca",
                  backgroundColor: "#fef2f2",
                  color: "#dc2626",
                  cursor: "pointer",
                  fontWeight: 600,
                  transition: "all 0.15s",
                }}
              >
                ✕ Clear All Filters
              </button>
            )}
          </Collapsible.Content>
        </Collapsible.Root>
      )}

      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 12 }}>
        {data?.protocols.totalCount} protocol(s) found
      </div>

      {protocols.length === 0 ? (
        <div className="empty-state">No protocols found</div>
      ) : (
        protocols.map((protocol) => (
          <div
            key={protocol.id}
            className={`protocol-item ${
              selectedProtocol?.id === protocol.id ? "selected" : ""
            }`}
            style={{ position: "relative" }}
          >
            <div onClick={() => onSelectProtocol(protocol)}>
              <div className="protocol-title">{protocol.title}</div>
              <div className="protocol-meta">{protocol.pageCount} pages</div>

              {protocol.labels && protocol.labels.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  {protocol.labels.map((label) => (
                    <span
                      key={label.id}
                      style={{
                        display: "inline-block",
                        backgroundColor: label.color || "#6b7280",
                        color: "white",
                        padding: "2px 6px",
                        borderRadius: 3,
                        fontSize: 11,
                        fontWeight: 500,
                        marginRight: 4,
                        marginBottom: 4,
                      }}
                    >
                      {label.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div
              style={{
                marginTop: 8,
                paddingTop: 8,
                borderTop: "1px solid #e2e8f0",
              }}
            >
              <LabelManager
                protocolId={protocol.id}
                labels={protocol.labels || []}
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
};
