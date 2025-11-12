import React, { useState, useEffect, useRef } from "react";
import { useQuery } from "@apollo/client";
import { GET_PROTOCOL_PAGES, GET_PAGE_DETAILS } from "../graphql/queries";
import { Protocol, Page, Connection } from "../types";
import * as ScrollArea from "@radix-ui/react-scroll-area";
import * as Separator from "@radix-ui/react-separator";
import DOMPurify from "dompurify";

interface PageViewerProps {
  protocol: Protocol | null;
  selectedPageIndex: number;
  setSelectedPageIndex: (index: number) => void;
  scrollToSectionId?: string;
}

export const PageViewer: React.FC<PageViewerProps> = ({
  protocol,
  selectedPageIndex,
  setSelectedPageIndex,
  scrollToSectionId,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const {
    loading: pagesLoading,
    error: pagesError,
    data: pagesData,
  } = useQuery<{
    pages: Connection<Page>;
  }>(GET_PROTOCOL_PAGES, {
    variables: {
      protocolId: protocol?.id,
      first: 100,
    },
    skip: !protocol,
  });

  const pages = pagesData?.pages.edges.map((edge: any) => edge.node) || [];
  const currentPage = pages[selectedPageIndex];

  const {
    loading: pageLoading,
    error: pageError,
    data: pageData,
  } = useQuery<{
    page: Page;
  }>(GET_PAGE_DETAILS, {
    variables: {
      id: currentPage?.id,
    },
    skip: !currentPage,
  });

  // Add IDs to headings in the HTML content for navigation
  useEffect(() => {
    if (contentRef.current && pageData?.page?.html) {
      const headings = contentRef.current.querySelectorAll(
        "h1, h2, h3, h4, h5, h6"
      );
      headings.forEach((heading, index) => {
        const id = `page-${selectedPageIndex}-heading-${index}`;
        heading.id = id;
      });
    }
  }, [pageData, selectedPageIndex]);

  // Scroll to section when TOC navigation occurs
  useEffect(() => {
    if (scrollToSectionId && contentRef.current) {
      // Small delay to ensure content is rendered
      setTimeout(() => {
        const element = document.getElementById(scrollToSectionId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
          // Highlight the section briefly
          element.style.backgroundColor = "#fef08a";
          setTimeout(() => {
            element.style.backgroundColor = "";
          }, 1500);
        }
      }, 100);
    }
  }, [scrollToSectionId, pageData]);

  if (!protocol) {
    return (
      <div className="page-viewer">
        <div className="empty-state">
          <h3 style={{ marginBottom: 8 }}>No protocol selected</h3>
          <p>Select a protocol from the left panel to view its pages.</p>
        </div>
      </div>
    );
  }

  if (pagesLoading) {
    return (
      <div className="page-viewer">
        <div className="loading">Loading pages...</div>
      </div>
    );
  }

  if (pagesError) {
    return (
      <div className="page-viewer">
        <div className="error">Error loading pages: {pagesError.message}</div>
      </div>
    );
  }

  if (pages.length === 0) {
    return (
      <div className="page-viewer">
        <div className="empty-state">
          <h3 style={{ marginBottom: 8 }}>No pages found</h3>
          <p>This protocol doesn't have any pages.</p>
        </div>
      </div>
    );
  }

  const goToPreviousPage = () => {
    if (selectedPageIndex > 0) {
      setSelectedPageIndex(selectedPageIndex - 1);
    }
  };

  const goToNextPage = () => {
    if (selectedPageIndex < pages.length - 1) {
      setSelectedPageIndex(selectedPageIndex + 1);
    }
  };

  return (
    <div className="page-viewer">
      <div style={{ marginBottom: 20 }}>
        <h2
          style={{ margin: 0, marginBottom: 8, fontSize: 20, fontWeight: 600 }}
        >
          {protocol.title}
        </h2>
        <div style={{ color: "#64748b", fontSize: 14 }}>
          {protocol.pageCount} pages total
        </div>
      </div>

      <Separator.Root
        style={{ backgroundColor: "#e2e8f0", height: 1, margin: "16px 0" }}
      />

      <div className="page-navigation">
        <button
          className="page-nav-button"
          onClick={goToPreviousPage}
          disabled={selectedPageIndex === 0}
        >
          ← Previous
        </button>

        <div className="page-info">
          Page {selectedPageIndex + 1} of {pages.length}
        </div>

        <button
          className="page-nav-button"
          onClick={goToNextPage}
          disabled={selectedPageIndex === pages.length - 1}
        >
          Next →
        </button>
      </div>

      <ScrollArea.Root style={{ height: "calc(100% - 120px)" }}>
        <ScrollArea.Viewport style={{ width: "100%", height: "100%" }}>
          {pageLoading ? (
            <div className="loading">Loading page content...</div>
          ) : pageError ? (
            <div className="error">Error loading page: {pageError.message}</div>
          ) : pageData?.page ? (
            <div className="page-content">
              {/* Page Image */}
              {pageData.page.imageUrl && (
                <div style={{ marginBottom: 20, textAlign: "center" }}>
                  <img
                    src={pageData.page.imageUrl}
                    alt={`Page ${pageData.page.pageNumber}`}
                    style={{
                      maxWidth: "100%",
                      height: "auto",
                      border: "1px solid #e2e8f0",
                      borderRadius: 4,
                    }}
                  />
                </div>
              )}

              {/* Page HTML Content */}
              {pageData.page.html && (
                <div>
                  <h4 style={{ marginBottom: 12, color: "#374151" }}>
                    Page Content
                  </h4>
                  <div
                    ref={contentRef}
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: 6,
                      padding: 16,
                      backgroundColor: "#f9fafb",
                    }}
                    dangerouslySetInnerHTML={{
                      __html: DOMPurify.sanitize(pageData.page.html),
                    }}
                  />
                </div>
              )}

              {/* Tables on this page */}
              {pageData.page.tables && pageData.page.tables.length > 0 && (
                <div style={{ marginTop: 24 }}>
                  <h4 style={{ marginBottom: 12, color: "#374151" }}>
                    Tables ({pageData.page.tables.length})
                  </h4>
                  {pageData.page.tables.map((table: any) => (
                    <div
                      key={table.id}
                      style={{
                        border: "1px solid #e2e8f0",
                        borderRadius: 6,
                        padding: 16,
                        marginBottom: 16,
                        backgroundColor: "white",
                      }}
                    >
                      <div
                        style={{
                          marginBottom: 8,
                          fontSize: 14,
                          fontWeight: 500,
                        }}
                      >
                        {table.label}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "#6b7280",
                          marginBottom: 12,
                        }}
                      >
                        {table.numRows} rows × {table.numCols} columns
                      </div>
                      <div
                        style={{
                          overflow: "auto",
                          maxHeight: "300px",
                        }}
                        dangerouslySetInnerHTML={{
                          __html: DOMPurify.sanitize(table.html),
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical">
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </div>
  );
};
