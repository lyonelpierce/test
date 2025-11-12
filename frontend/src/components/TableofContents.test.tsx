import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MockedProvider } from "@apollo/client/testing";
import ContentTable from "./TableofContents";
import { GET_PROTOCOL_PAGES } from "../graphql/queries";
import { Protocol } from "../types";

// Mock DOMPurify
vi.mock("dompurify", () => ({
  default: {
    sanitize: (html: string) => html,
  },
}));

describe("ContentTable Component", () => {
  const mockProtocol: Protocol = {
    id: "protocol-1",
    title: "Test Protocol",
    pageCount: 2,
  };

  const mockOnNavigate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Empty and Loading States", () => {
    it("should render empty state when no protocol is selected", () => {
      render(
        <MockedProvider mocks={[]}>
          <ContentTable
            protocol={null}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      expect(screen.getByText("Table of Contents")).toBeDefined();
      expect(
        screen.getByText("Select a protocol to view its table of contents")
      ).toBeDefined();
    });

    it("should render loading state while fetching data", () => {
      render(
        <MockedProvider mocks={[]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      expect(screen.getByText("Loading TOC...")).toBeDefined();
    });

    it("should render error state when query fails", async () => {
      const errorMock = {
        request: {
          query: GET_PROTOCOL_PAGES,
          variables: {
            protocolId: mockProtocol.id,
            first: 100,
          },
        },
        error: new Error("Network error"),
      };

      render(
        <MockedProvider mocks={[errorMock]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      await waitFor(() => {
        expect(screen.getByText(/Error:/)).toBeDefined();
      });
    });

    it("should render empty state when no headings are found", async () => {
      const mockData = {
        request: {
          query: GET_PROTOCOL_PAGES,
          variables: {
            protocolId: mockProtocol.id,
            first: 100,
          },
        },
        result: {
          data: {
            pages: {
              edges: [
                {
                  node: {
                    id: "page-1",
                    pageNumber: 1,
                    html: "<p>No headings here</p>",
                    imageUrl: "test.jpg",
                    images: [],
                  },
                  cursor: "cursor-1",
                },
              ],
              pageInfo: { hasNextPage: false, endCursor: null },
              totalCount: 1,
            },
          },
        },
      };

      render(
        <MockedProvider mocks={[mockData]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      await waitFor(() => {
        expect(
          screen.getByText("No headings found in this protocol")
        ).toBeDefined();
      });
    });
  });

  describe("TOC Rendering with Headings", () => {
    const mockPagesWithHeadings = {
      request: {
        query: GET_PROTOCOL_PAGES,
        variables: {
          protocolId: mockProtocol.id,
          first: 100,
        },
      },
      result: {
        data: {
          pages: {
            edges: [
              {
                node: {
                  id: "page-1",
                  pageNumber: 1,
                  html: `
                    <h1>1 Introduction</h1>
                    <h2>1.1 Background</h2>
                    <h2>1.2 Purpose</h2>
                  `,
                  imageUrl: "page1.jpg",
                  images: [],
                },
                cursor: "cursor-1",
              },
              {
                node: {
                  id: "page-2",
                  pageNumber: 2,
                  html: `
                    <h1>2 Methods</h1>
                    <h2>2.1 Study Design</h2>
                  `,
                  imageUrl: "page2.jpg",
                  images: [],
                },
                cursor: "cursor-2",
              },
            ],
            pageInfo: { hasNextPage: false, endCursor: null },
            totalCount: 2,
          },
        },
      },
    };

    it("should render TOC items with correct hierarchy", async () => {
      const user = userEvent.setup();

      render(
        <MockedProvider mocks={[mockPagesWithHeadings]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      // Wait for top-level items to render
      await waitFor(() => {
        expect(screen.getByText(/1 Introduction/)).toBeDefined();
        expect(screen.getByText(/2 Methods/)).toBeDefined();
      });

      // Click "Expand All" to show nested items
      const expandAllButton = screen.getByText("Expand All");
      await user.click(expandAllButton);

      // Now check for nested items
      await waitFor(() => {
        expect(screen.getByText(/1.1 Background/)).toBeDefined();
        expect(screen.getByText(/1.2 Purpose/)).toBeDefined();
        expect(screen.getByText(/2.1 Study Design/)).toBeDefined();
      });
    });

    it("should display page numbers for each item", async () => {
      render(
        <MockedProvider mocks={[mockPagesWithHeadings]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      await waitFor(() => {
        // Check for page number indicators
        const pageIndicators = screen.getAllByText(/\(p\.\d+\)/);
        expect(pageIndicators.length).toBeGreaterThan(0);
      });
    });

    it("should render expand/collapse all button", async () => {
      render(
        <MockedProvider mocks={[mockPagesWithHeadings]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      await waitFor(() => {
        expect(screen.getByText("Expand All")).toBeDefined();
      });
    });
  });

  describe("User Interactions", () => {
    const mockPagesWithHeadings = {
      request: {
        query: GET_PROTOCOL_PAGES,
        variables: {
          protocolId: mockProtocol.id,
          first: 100,
        },
      },
      result: {
        data: {
          pages: {
            edges: [
              {
                node: {
                  id: "page-1",
                  pageNumber: 1,
                  html: `
                    <h1>1 Introduction</h1>
                    <h2>1.1 Background</h2>
                  `,
                  imageUrl: "page1.jpg",
                  images: [],
                },
                cursor: "cursor-1",
              },
            ],
            pageInfo: { hasNextPage: false, endCursor: null },
            totalCount: 1,
          },
        },
      },
    };

    it("should call onNavigate when a TOC item is clicked", async () => {
      const user = userEvent.setup();

      render(
        <MockedProvider mocks={[mockPagesWithHeadings]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      await waitFor(() => {
        expect(screen.getByText(/1 Introduction/)).toBeDefined();
      });

      const introButton = screen.getByText(/1 Introduction/).closest("button");
      if (introButton) {
        await user.click(introButton);
        expect(mockOnNavigate).toHaveBeenCalled();
      }
    });

    it("should toggle section expansion when expand button is clicked", async () => {
      const user = userEvent.setup();

      render(
        <MockedProvider mocks={[mockPagesWithHeadings]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      await waitFor(() => {
        expect(screen.getByText(/1 Introduction/)).toBeDefined();
      });

      // Find the expand/collapse toggle button (▶ or ▼)
      const toggleButtons = screen.getAllByRole("button");
      const expandButton = toggleButtons.find(
        (btn) => btn.textContent === "▶" || btn.textContent === "▼"
      );

      if (expandButton) {
        const initialText = expandButton.textContent;
        await user.click(expandButton);

        // The text should toggle
        await waitFor(() => {
          expect(expandButton.textContent).not.toBe(initialText);
        });
      }
    });

    it("should expand all sections when Expand All is clicked", async () => {
      const user = userEvent.setup();

      render(
        <MockedProvider mocks={[mockPagesWithHeadings]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      await waitFor(() => {
        expect(screen.getByText("Expand All")).toBeDefined();
      });

      const expandAllButton = screen.getByText("Expand All");
      await user.click(expandAllButton);

      await waitFor(() => {
        expect(screen.getByText("Collapse All")).toBeDefined();
      });
    });

    it("should collapse all sections when Collapse All is clicked", async () => {
      const user = userEvent.setup();

      render(
        <MockedProvider mocks={[mockPagesWithHeadings]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      // First expand all
      await waitFor(() => {
        expect(screen.getByText("Expand All")).toBeDefined();
      });

      const expandAllButton = screen.getByText("Expand All");
      await user.click(expandAllButton);

      await waitFor(() => {
        expect(screen.getByText("Collapse All")).toBeDefined();
      });

      // Then collapse all
      const collapseAllButton = screen.getByText("Collapse All");
      await user.click(collapseAllButton);

      await waitFor(() => {
        expect(screen.getByText("Expand All")).toBeDefined();
      });
    });
  });

  describe("Active Section Tracking", () => {
    const mockPagesWithHeadings = {
      request: {
        query: GET_PROTOCOL_PAGES,
        variables: {
          protocolId: mockProtocol.id,
          first: 100,
        },
      },
      result: {
        data: {
          pages: {
            edges: [
              {
                node: {
                  id: "page-1",
                  pageNumber: 1,
                  html: `<h1>1 Introduction</h1>`,
                  imageUrl: "page1.jpg",
                  images: [],
                },
                cursor: "cursor-1",
              },
              {
                node: {
                  id: "page-2",
                  pageNumber: 2,
                  html: `<h1>2 Methods</h1>`,
                  imageUrl: "page2.jpg",
                  images: [],
                },
                cursor: "cursor-2",
              },
            ],
            pageInfo: { hasNextPage: false, endCursor: null },
            totalCount: 2,
          },
        },
      },
    };

    it("should highlight the active section based on selectedSectionId", async () => {
      const { rerender } = render(
        <MockedProvider mocks={[mockPagesWithHeadings]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            selectedSectionId="page-0-heading-0"
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      await waitFor(() => {
        expect(screen.getByText(/1 Introduction/)).toBeDefined();
      });

      // The active section should have the active class
      const activeItem = screen.getByText(/1 Introduction/).closest("button");
      expect(activeItem?.className).toContain("toc-item-active");
    });

    it("should update active section when selectedPageIndex changes", async () => {
      const { rerender } = render(
        <MockedProvider mocks={[mockPagesWithHeadings]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      await waitFor(() => {
        expect(screen.getByText(/1 Introduction/)).toBeDefined();
      });

      // Change to page 2
      rerender(
        <MockedProvider mocks={[mockPagesWithHeadings]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={1}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      // Wait for the active section to update
      await waitFor(() => {
        const methodsButton = screen.getByText(/2 Methods/).closest("button");
        expect(methodsButton?.className).toContain("toc-item-active");
      });
    });
  });

  describe("Heading Level Detection", () => {
    it("should detect levels from numbered sections", async () => {
      const mockData = {
        request: {
          query: GET_PROTOCOL_PAGES,
          variables: {
            protocolId: mockProtocol.id,
            first: 100,
          },
        },
        result: {
          data: {
            pages: {
              edges: [
                {
                  node: {
                    id: "page-1",
                    pageNumber: 1,
                    html: `
                      <h2>1 Level One</h2>
                      <h3>1.1 Level Two</h3>
                      <h4>1.1.1 Level Three</h4>
                      <h5>1.1.1.1 Level Four</h5>
                    `,
                    imageUrl: "page1.jpg",
                    images: [],
                  },
                  cursor: "cursor-1",
                },
              ],
              pageInfo: { hasNextPage: false, endCursor: null },
              totalCount: 1,
            },
          },
        },
      };

      render(
        <MockedProvider mocks={[mockData]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      // First check for the top-level item
      await waitFor(() => {
        expect(screen.getByText(/1 Level One/)).toBeDefined();
      });

      // Expand all to show nested items
      const expandAllButton = screen.getByText("Expand All");
      const user = userEvent.setup();
      await user.click(expandAllButton);

      // Now check for all nested items
      await waitFor(() => {
        expect(screen.getByText(/1.1 Level Two/)).toBeDefined();
        expect(screen.getByText(/1.1.1 Level Three/)).toBeDefined();
        expect(screen.getByText(/1.1.1.1 Level Four/)).toBeDefined();
      });
    });

    it("should fall back to HTML heading level when no numbering is present", async () => {
      const mockData = {
        request: {
          query: GET_PROTOCOL_PAGES,
          variables: {
            protocolId: mockProtocol.id,
            first: 100,
          },
        },
        result: {
          data: {
            pages: {
              edges: [
                {
                  node: {
                    id: "page-1",
                    pageNumber: 1,
                    html: `
                      <h1>Main Title</h1>
                      <h2>Subtitle</h2>
                      <h3>Sub-subtitle</h3>
                    `,
                    imageUrl: "page1.jpg",
                    images: [],
                  },
                  cursor: "cursor-1",
                },
              ],
              pageInfo: { hasNextPage: false, endCursor: null },
              totalCount: 1,
            },
          },
        },
      };

      render(
        <MockedProvider mocks={[mockData]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      // First check for the top-level item
      await waitFor(() => {
        expect(screen.getByText("Main Title")).toBeDefined();
      });

      // Expand all to show nested items
      const expandAllButton = screen.getByText("Expand All");
      const user = userEvent.setup();
      await user.click(expandAllButton);

      // Now check for all nested items
      await waitFor(() => {
        expect(screen.getByText("Subtitle")).toBeDefined();
        expect(screen.getByText("Sub-subtitle")).toBeDefined();
      });
    });
  });

  describe("Edge Cases", () => {
    it("should handle pages with no HTML content", async () => {
      const mockData = {
        request: {
          query: GET_PROTOCOL_PAGES,
          variables: {
            protocolId: mockProtocol.id,
            first: 100,
          },
        },
        result: {
          data: {
            pages: {
              edges: [
                {
                  node: {
                    id: "page-1",
                    pageNumber: 1,
                    html: null,
                    imageUrl: "page1.jpg",
                    images: [],
                  },
                  cursor: "cursor-1",
                },
              ],
              pageInfo: { hasNextPage: false, endCursor: null },
              totalCount: 1,
            },
          },
        },
      };

      render(
        <MockedProvider mocks={[mockData]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      await waitFor(() => {
        expect(
          screen.getByText("No headings found in this protocol")
        ).toBeDefined();
      });
    });

    it("should handle headings with empty text", async () => {
      const mockData = {
        request: {
          query: GET_PROTOCOL_PAGES,
          variables: {
            protocolId: mockProtocol.id,
            first: 100,
          },
        },
        result: {
          data: {
            pages: {
              edges: [
                {
                  node: {
                    id: "page-1",
                    pageNumber: 1,
                    html: "<h1></h1><h2>Valid Heading</h2>",
                    imageUrl: "page1.jpg",
                    images: [],
                  },
                  cursor: "cursor-1",
                },
              ],
              pageInfo: { hasNextPage: false, endCursor: null },
              totalCount: 1,
            },
          },
        },
      };

      const user = userEvent.setup();

      render(
        <MockedProvider mocks={[mockData]} addTypename={false}>
          <ContentTable
            protocol={mockProtocol}
            selectedPageIndex={0}
            onNavigate={mockOnNavigate}
          />
        </MockedProvider>
      );

      // Wait for TOC to load - empty heading will be present
      await waitFor(() => {
        expect(screen.getByText("Expand All")).toBeDefined();
      });

      // Expand all to show the valid heading nested under the empty one
      const expandAllButton = screen.getByText("Expand All");
      await user.click(expandAllButton);

      // Now the valid heading should be visible
      await waitFor(() => {
        expect(screen.getByText("Valid Heading")).toBeDefined();
      });
    });
  });
});
