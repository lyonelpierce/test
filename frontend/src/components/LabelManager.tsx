import React, { useState } from "react";
import { useMutation } from "@apollo/client";
import * as Popover from "@radix-ui/react-popover";
import { ADD_LABEL, REMOVE_LABEL, GET_PROTOCOLS } from "../graphql/queries";
import { ProtocolLabel } from "../types";

interface LabelManagerProps {
  protocolId: string;
  labels: ProtocolLabel[];
}

const PRESET_COLORS = [
  "#ef4444", // red
  "#f59e0b", // amber
  "#10b981", // green
  "#3b82f6", // blue
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#6366f1", // indigo
  "#14b8a6", // teal
];

export const LabelManager: React.FC<LabelManagerProps> = ({
  protocolId,
  labels,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [labelName, setLabelName] = useState("");
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [open, setOpen] = useState(false);

  const [addLabel, { loading: addingLabel }] = useMutation(ADD_LABEL, {
    refetchQueries: [
      { query: GET_PROTOCOLS, variables: { first: 50 } },
      "GetAllLabels",
    ],
  });

  const [removeLabel, { loading: removingLabel }] = useMutation(REMOVE_LABEL, {
    refetchQueries: [
      { query: GET_PROTOCOLS, variables: { first: 50 } },
      "GetAllLabels",
    ],
  });

  const handleAddLabel = async () => {
    if (!labelName.trim()) return;

    try {
      await addLabel({
        variables: {
          protocolId,
          name: labelName.trim(),
          color: selectedColor,
        },
      });
      setLabelName("");
      setSelectedColor(PRESET_COLORS[0]);
      setIsAdding(false);
    } catch (error) {
      console.error("Error adding label:", error);
    }
  };

  const handleRemoveLabel = async (labelId: string) => {
    try {
      await removeLabel({
        variables: { id: labelId },
      });
    } catch (error) {
      console.error("Error removing label:", error);
    }
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          style={{
            padding: "4px 8px",
            fontSize: "11px",
            backgroundColor: "white",
            color: "#3b82f6",
            border: "1px solid #cbd5e1",
            borderRadius: 4,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          🏷️ Manage Labels
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          side="right"
          align="start"
          sideOffset={5}
          onClick={(e) => e.stopPropagation()}
          style={{
            backgroundColor: "white",
            borderRadius: 8,
            padding: 16,
            width: 280,
            boxShadow:
              "0 10px 38px -10px rgba(22, 23, 24, 0.35), 0 10px 20px -15px rgba(22, 23, 24, 0.2)",
            border: "1px solid #e2e8f0",
            zIndex: 1000,
          }}
        >
          <div style={{ marginBottom: 12 }}>
            <h3
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 600,
                color: "#1e293b",
                marginBottom: 12,
              }}
            >
              Manage Labels
            </h3>

            {labels.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <div
                  style={{
                    fontSize: 11,
                    color: "#64748b",
                    fontWeight: 600,
                    marginBottom: 6,
                  }}
                >
                  CURRENT LABELS:
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {labels.map((label) => (
                    <div
                      key={label.id}
                      style={{
                        backgroundColor: label.color || "#6b7280",
                        color: "white",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        fontSize: "12px",
                        fontWeight: 500,
                      }}
                    >
                      <span>{label.name}</span>
                      <button
                        onClick={() => handleRemoveLabel(label.id)}
                        disabled={removingLabel}
                        style={{
                          background: "none",
                          border: "none",
                          color: "white",
                          cursor: "pointer",
                          padding: "0",
                          fontSize: "14px",
                          lineHeight: 1,
                          opacity: 0.8,
                        }}
                        title="Remove label"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!isAdding ? (
              <button
                onClick={() => setIsAdding(true)}
                style={{
                  width: "100%",
                  background: "none",
                  border: "1px dashed #cbd5e1",
                  color: "#64748b",
                  padding: "8px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  cursor: "pointer",
                  fontWeight: 500,
                }}
              >
                + Add New Label
              </button>
            ) : (
              <div
                style={{
                  padding: "12px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "6px",
                  backgroundColor: "#f8fafc",
                }}
              >
                <input
                  type="text"
                  value={labelName}
                  onChange={(e) => setLabelName(e.target.value)}
                  placeholder="Label name"
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "4px",
                    fontSize: "13px",
                    marginBottom: "10px",
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddLabel();
                    if (e.key === "Escape") {
                      setIsAdding(false);
                      setLabelName("");
                    }
                  }}
                  autoFocus
                />

                <div style={{ marginBottom: "10px" }}>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#64748b",
                      marginBottom: "6px",
                      fontWeight: 600,
                    }}
                  >
                    SELECT COLOR:
                  </div>
                  <div
                    style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}
                  >
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        style={{
                          width: "28px",
                          height: "28px",
                          borderRadius: "4px",
                          backgroundColor: color,
                          border:
                            selectedColor === color
                              ? "2px solid #1e293b"
                              : "1px solid #e2e8f0",
                          cursor: "pointer",
                          padding: 0,
                          transition: "transform 0.1s",
                        }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    onClick={handleAddLabel}
                    disabled={!labelName.trim() || addingLabel}
                    style={{
                      flex: 1,
                      padding: "8px",
                      backgroundColor: "#3b82f6",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      fontSize: "13px",
                      fontWeight: 500,
                      cursor: labelName.trim() ? "pointer" : "not-allowed",
                      opacity: labelName.trim() ? 1 : 0.5,
                    }}
                  >
                    {addingLabel ? "Adding..." : "Add"}
                  </button>
                  <button
                    onClick={() => {
                      setIsAdding(false);
                      setLabelName("");
                    }}
                    style={{
                      padding: "8px 12px",
                      backgroundColor: "white",
                      color: "#64748b",
                      border: "1px solid #cbd5e1",
                      borderRadius: "4px",
                      fontSize: "13px",
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <Popover.Arrow
            style={{
              fill: "white",
              filter: "drop-shadow(-1px 0 1px rgba(0,0,0,0.1))",
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};
