import React, { useState, useEffect, useMemo } from "react";
import { useQuery } from "@apollo/client";
import { GET_PROTOCOL_PAGES } from "../graphql/queries";
import { Protocol, Page, Connection } from "../types";
import * as ScrollArea from "@radix-ui/react-scroll-area";
import * as Collapsible from "@radix-ui/react-collapsible";
import DOMPurify from "dompurify";

interface TOCItem {
  id: string;
  text: string;
  level: number; // 1 for h1, 2 for h2, etc.
  pageNumber: number;
  pageIndex: number;
  children: TOCItem[];
}

interface ContentTableProps {
  protocol: Protocol | null;
  selectedPageIndex: number;
  selectedSectionId?: string;
  onNavigate: (pageIndex: number, sectionId?: string) => void;
}

const ContentTable: React.FC<ContentTableProps> = ({
  protocol,
  selectedPageIndex,
  selectedSectionId,
  onNavigate,
}) => {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set()
  );
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const { loading, error, data } = useQuery<{
    pages: Connection<Page>;
  }>(GET_PROTOCOL_PAGES, {
    variables: {
      protocolId: protocol?.id,
      first: 100,
    },
    skip: !protocol,
  });

  // Memoize pages to prevent unnecessary recalculations
  const pages = useMemo(
    () => data?.pages.edges.map((edge: any) => edge.node) || [],
    [data]
  );

  // Extract headings from HTML and build TOC structure
  const tocItems = useMemo(() => {
    const items: TOCItem[] = [];
    const stack: TOCItem[] = [];

    pages.forEach((page, pageIndex) => {
      if (!page.html) return;

      // Sanitize and parse HTML to extract headings
      const sanitizedHtml = DOMPurify.sanitize(page.html);
      const parser = new DOMParser();
      const doc = parser.parseFromString(sanitizedHtml, "text/html");
      const headings = doc.querySelectorAll("h1, h2, h3, h4, h5, h6");

      headings.forEach((heading, headingIndex) => {
        const text = heading.textContent?.trim() || "";
        const id = `page-${pageIndex}-heading-${headingIndex}`;

        // Add ID to heading for scrolling
        heading.id = id;

        // Determine level based on section numbering pattern
        // Matches patterns like "1", "1.1", "1.1.1", "1.1.1.1", etc.
        const numberMatch = text.match(/^(\d+(?:\.\d+)*)\s/);
        let level: number;

        if (numberMatch) {
          // Count dots to determine depth (1 = level 1, 1.1 = level 2, etc.)
          const dots = (numberMatch[1].match(/\./g) || []).length;
          level = dots + 1;
        } else {
          // Fall back to HTML heading level if no numbering
          level = parseInt(heading.tagName.substring(1));
        }

        const item: TOCItem = {
          id,
          text,
          level,
          pageNumber: page.pageNumber,
          pageIndex,
          children: [],
        };

        // Build hierarchy
        while (stack.length > 0 && stack[stack.length - 1].level >= level) {
          stack.pop();
        }

        if (stack.length === 0) {
          items.push(item);
        } else {
          stack[stack.length - 1].children.push(item);
        }

        stack.push(item);
      });
    });

    return items;
  }, [pages]);

  // Track active section based on current page and selected section
  useEffect(() => {
    // If a specific section is selected, use that
    if (selectedSectionId) {
      setActiveSection(selectedSectionId);
      return;
    }

    // Otherwise, find the first heading on the current page
    const currentPageItems = tocItems.flatMap((item) => {
      const allItems: TOCItem[] = [item];
      const collectItems = (i: TOCItem) => {
        i.children.forEach((child) => {
          allItems.push(child);
          collectItems(child);
        });
      };
      collectItems(item);
      return allItems;
    });

    const firstOnPage = currentPageItems.find(
      (item) => item.pageIndex === selectedPageIndex
    );
    if (firstOnPage) {
      setActiveSection(firstOnPage.id);
    }
  }, [selectedPageIndex, selectedSectionId, tocItems]);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleNavigate = (item: TOCItem) => {
    setActiveSection(item.id);

    // Auto-expand parent sections to ensure the clicked item is visible
    const findParents = (
      searchId: string,
      items: TOCItem[],
      parents: string[] = []
    ): string[] | null => {
      for (const tocItem of items) {
        if (tocItem.id === searchId) {
          return parents;
        }
        if (tocItem.children.length > 0) {
          const found = findParents(searchId, tocItem.children, [
            ...parents,
            tocItem.id,
          ]);
          if (found) return found;
        }
      }
      return null;
    };

    const parentIds = findParents(item.id, tocItems);
    if (parentIds) {
      setExpandedSections((prev) => {
        const newSet = new Set(prev);
        parentIds.forEach((id) => newSet.add(id));
        return newSet;
      });
    }

    onNavigate(item.pageIndex, item.id);
  };

  const renderTOCItem = (item: TOCItem, depth: number = 0) => {
    const hasChildren = item.children.length > 0;
    const isExpanded = expandedSections.has(item.id);
    const isActive = activeSection === item.id;

    return (
      <div key={item.id} style={{ marginLeft: depth * 24 }}>
        <Collapsible.Root
          open={isExpanded}
          onOpenChange={() => toggleSection(item.id)}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            {hasChildren && (
              <Collapsible.Trigger asChild>
                <button
                  className="toc-toggle"
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 4,
                    display: "flex",
                    alignItems: "center",
                    color: "#64748b",
                  }}
                >
                  {isExpanded ? "▼" : "▶"}
                </button>
              </Collapsible.Trigger>
            )}
            <button
              className={`toc-item ${isActive ? "toc-item-active" : ""}`}
              onClick={() => handleNavigate(item)}
              style={{
                flex: 1,
                textAlign: "left",
                padding: "6px 8px",
                border: "none",
                background: isActive ? "#e0f2fe" : "transparent",
                borderRadius: 4,
                cursor: "pointer",
                fontSize: item.level === 1 ? 14 : 13,
                fontWeight:
                  item.level === 1 ? 600 : item.level === 2 ? 500 : 400,
                color: isActive ? "#0284c7" : "#334155",
                transition: "all 0.2s",
                marginLeft: hasChildren ? 0 : 24,
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "#f1f5f9";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "transparent";
                }
              }}
            >
              {item.text}
              <span
                style={{
                  fontSize: 11,
                  color: "#94a3b8",
                  marginLeft: 8,
                }}
              >
                (p.{item.pageNumber})
              </span>
            </button>
          </div>
          {hasChildren && (
            <Collapsible.Content>
              <div style={{ marginTop: 4 }}>
                {item.children.map((child) => renderTOCItem(child, depth + 1))}
              </div>
            </Collapsible.Content>
          )}
        </Collapsible.Root>
      </div>
    );
  };

  if (!protocol) {
    return (
      <div className="content-table">
        <div className="empty-state">
          <h3 style={{ marginBottom: 8, fontSize: 16 }}>Table of Contents</h3>
          <p style={{ fontSize: 13, color: "#64748b" }}>
            Select a protocol to view its table of contents
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="content-table">
        <h3 style={{ marginBottom: 16, fontSize: 16, fontWeight: 600 }}>
          Table of Contents
        </h3>
        <div className="loading">Loading TOC...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="content-table">
        <h3 style={{ marginBottom: 16, fontSize: 16, fontWeight: 600 }}>
          Table of Contents
        </h3>
        <div className="error">Error: {error.message}</div>
      </div>
    );
  }

  if (tocItems.length === 0) {
    return (
      <div className="content-table">
        <h3 style={{ marginBottom: 16, fontSize: 16, fontWeight: 600 }}>
          Table of Contents
        </h3>
        <div className="empty-state">
          <p style={{ fontSize: 13, color: "#64748b" }}>
            No headings found in this protocol
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="content-table">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
          Table of Contents
        </h3>
        <button
          className="toc-expand-all"
          onClick={() => {
            const allIds = new Set<string>();
            const collectIds = (items: TOCItem[]) => {
              items.forEach((item) => {
                if (item.children.length > 0) {
                  allIds.add(item.id);
                  collectIds(item.children);
                }
              });
            };
            collectIds(tocItems);
            setExpandedSections(expandedSections.size > 0 ? new Set() : allIds);
          }}
          style={{
            padding: "4px 8px",
            fontSize: 11,
            background: "none",
            border: "1px solid #e2e8f0",
            borderRadius: 4,
            cursor: "pointer",
            color: "#64748b",
          }}
        >
          {expandedSections.size > 0 ? "Collapse All" : "Expand All"}
        </button>
      </div>
      <ScrollArea.Root style={{ height: "calc(100% - 40px)" }}>
        <ScrollArea.Viewport style={{ width: "100%", height: "100%" }}>
          <div style={{ paddingRight: 12 }}>
            {tocItems.map((item) => renderTOCItem(item))}
          </div>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical">
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </div>
  );
};

export default ContentTable;
