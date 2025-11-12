import React, { useState, useMemo, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { GET_IMAGES } from "../graphql/queries";
import { Connection, Image } from "../types";
import * as ScrollArea from "@radix-ui/react-scroll-area";

interface ImageOverviewProps {
  protocolId: string;
  selectedPage?: number;
}

const ImageOverview: React.FC<ImageOverviewProps> = ({
  protocolId,
  selectedPage,
}) => {
  const [pageFilter, setPageFilter] = useState<number | null>(
    selectedPage !== undefined ? selectedPage : null
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);

  // Sync pageFilter with selectedPage prop when it changes
  useEffect(() => {
    setPageFilter(selectedPage !== undefined ? selectedPage : null);
  }, [selectedPage]);

  // Query images directly for the protocol
  const {
    loading: imagesLoading,
    error: imagesError,
    data: imagesData,
  } = useQuery<{
    images: Connection<Image>;
  }>(GET_IMAGES, {
    variables: {
      protocolId,
      first: 100,
    },
    skip: !protocolId,
  });

  const allImages = useMemo(() => {
    return imagesData?.images.edges.map((edge) => edge.node) || [];
  }, [imagesData]);

  // Filter images by selected page if specified
  const filteredImages = useMemo(() => {
    if (pageFilter !== null) {
      return allImages.filter((image) => image.pageNumber === pageFilter);
    }
    return allImages;
  }, [allImages, pageFilter]);

  const isLoading = imagesLoading;
  const hasError = imagesError;

  // Lightbox navigation functions
  const openLightbox = (index: number) => {
    setSelectedImageIndex(index);
    setLightboxOpen(true);
  };

  const goToNextImage = () => {
    setSelectedImageIndex((prev) =>
      prev < filteredImages.length - 1 ? prev + 1 : prev
    );
  };

  const goToPreviousImage = () => {
    setSelectedImageIndex((prev) => (prev > 0 ? prev - 1 : prev));
  };

  // Handle keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPreviousImage();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNextImage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, selectedImageIndex, filteredImages.length]);

  if (!protocolId) {
    return (
      <div className="images-list">
        <div className="empty-state">
          <h3 style={{ marginBottom: 8 }}>No protocol selected</h3>
          <p>Select a protocol to view images.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="images-list">
        <div className="loading">Loading images...</div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="images-list">
        <div className="error">
          Error loading images:{" "}
          {imagesError?.message || "Failed to load images"}
        </div>
      </div>
    );
  }

  // Get unique page numbers for the filter dropdown
  const availablePages = Array.from(
    new Set(allImages.map((img) => img.pageNumber))
  ).sort((a, b) => a - b);

  return (
    <div className="images-list">
      <div style={{ marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>
            Images {filteredImages.length > 0 && `(${filteredImages.length})`}
          </h3>

          {availablePages.length > 0 && (
            <select
              value={pageFilter ?? "all"}
              onChange={(e) =>
                setPageFilter(
                  e.target.value === "all" ? null : Number(e.target.value)
                )
              }
              style={{
                padding: "6px 12px",
                borderRadius: 6,
                border: "1px solid #e2e8f0",
                backgroundColor: "white",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              <option value="all">All Pages</option>
              {availablePages.map((pageNum) => (
                <option key={pageNum} value={pageNum}>
                  Page {pageNum}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <ScrollArea.Root style={{ height: "calc(100% - 60px)" }}>
        <ScrollArea.Viewport style={{ width: "100%", height: "100%" }}>
          {filteredImages.length === 0 ? (
            <div className="empty-state">
              <p>
                {pageFilter !== null
                  ? `No images on page ${pageFilter}`
                  : "No images found"}
              </p>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
                gap: 16,
                padding: 4,
              }}
            >
              {filteredImages.map((image, index) => (
                <div
                  key={image.id}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 6,
                    padding: 12,
                    backgroundColor: "white",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <img
                    src={image.imageUrl}
                    alt={image.label}
                    onClick={() => openLightbox(index)}
                    style={{
                      width: "100%",
                      height: "auto",
                      marginBottom: 8,
                      borderRadius: 4,
                      objectFit: "contain",
                      cursor: "pointer",
                      transition: "transform 0.2s, box-shadow 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "scale(1.02)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 6px rgba(0, 0, 0, 0.1)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "scale(1)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  />
                  <div
                    style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}
                  >
                    {image.label}
                  </div>
                  <div
                    style={{ fontSize: 10, color: "#9ca3af", marginBottom: 2 }}
                  >
                    {image.width} × {image.height}px
                  </div>
                  <div style={{ fontSize: 10, color: "#9ca3af" }}>
                    Page {image.pageNumber}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical">
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>

      {/* Lightbox Modal */}
      {lightboxOpen && filteredImages[selectedImageIndex] && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.9)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setLightboxOpen(false)}
        >
          {/* Close button */}
          <button
            onClick={() => setLightboxOpen(false)}
            style={{
              position: "absolute",
              top: 20,
              right: 20,
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              borderRadius: 6,
              color: "white",
              fontSize: 24,
              width: 40,
              height: 40,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "background 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
            }}
          >
            ×
          </button>

          {/* Image counter */}
          <div
            style={{
              position: "absolute",
              top: 20,
              left: 20,
              color: "white",
              fontSize: 14,
              background: "rgba(0, 0, 0, 0.5)",
              padding: "8px 16px",
              borderRadius: 6,
            }}
          >
            {selectedImageIndex + 1} / {filteredImages.length}
          </div>

          {/* Previous button */}
          {selectedImageIndex > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToPreviousImage();
              }}
              style={{
                position: "absolute",
                left: 20,
                top: "50%",
                transform: "translateY(-50%)",
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                borderRadius: 6,
                color: "white",
                fontSize: 24,
                width: 50,
                height: 50,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
              }}
            >
              ‹
            </button>
          )}

          {/* Next button */}
          {selectedImageIndex < filteredImages.length - 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToNextImage();
              }}
              style={{
                position: "absolute",
                right: 20,
                top: "50%",
                transform: "translateY(-50%)",
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                borderRadius: 6,
                color: "white",
                fontSize: 24,
                width: 50,
                height: 50,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
              }}
            >
              ›
            </button>
          )}

          {/* Image container */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "90%",
              maxHeight: "90%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <img
              src={filteredImages[selectedImageIndex].imageUrl}
              alt={filteredImages[selectedImageIndex].label}
              style={{
                maxWidth: "100%",
                maxHeight: "calc(90vh - 100px)",
                objectFit: "contain",
                borderRadius: 8,
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
              }}
            />

            {/* Image info */}
            <div
              style={{
                marginTop: 20,
                background: "rgba(0, 0, 0, 0.7)",
                padding: "12px 20px",
                borderRadius: 8,
                color: "white",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>
                {filteredImages[selectedImageIndex].label}
              </div>
              <div style={{ fontSize: 12, color: "#d1d5db" }}>
                {filteredImages[selectedImageIndex].width} ×{" "}
                {filteredImages[selectedImageIndex].height}px • Page{" "}
                {filteredImages[selectedImageIndex].pageNumber}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageOverview;
