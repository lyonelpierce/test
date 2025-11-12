import { gql } from "apollo-server";

export const typeDefs = gql/* GraphQL */ `
  """
  A single uploaded/parsed protocol document.
  """
  type Protocol {
    id: ID!
    protocolsId: String!
    title: String!
    pageCount: Int!
    pages: [Page!]!
    labels: [ProtocolLabel!]!
  }

  """
  A label that can be attached to a protocol.
  """
  type ProtocolLabel {
    id: ID!
    name: String!
    color: String
    protocolId: String!
    protocol: Protocol!
    createdAt: String!
  }

  """
  A page within a protocol document.
  """
  type Page {
    id: ID!
    imageUrl: String!
    html: String!
    pageNumber: Int!
    protocolId: String!
    protocol: Protocol!
    images: [Image!]!
    tables: [Table!]!
  }

  """
  An image extracted from a page.
  """
  type Image {
    id: ID!
    selfRef: String!
    contentLayer: String!
    label: String!
    pageNumber: Int!
    bbox: String!
    imageUrl: String!
    mimetype: String!
    dpi: Int!
    width: Int!
    height: Int!
    pageId: String!
    page: Page!
  }

  """
  A table extracted from a page.
  """
  type Table {
    id: ID!
    selfRef: String!
    contentLayer: String!
    label: String!
    pageNumber: Int!
    bbox: String!
    numRows: Int!
    numCols: Int!
    html: String!
    pageId: String!
    page: Page!
  }

  """
  Cursor-based page of protocols.
  """
  type ProtocolConnection {
    edges: [ProtocolEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }

  type ProtocolEdge {
    node: Protocol!
    cursor: String!
  }

  """
  Cursor-based page of pages.
  """
  type PageConnection {
    edges: [PageEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }

  type PageEdge {
    node: Page!
    cursor: String!
  }

  """
  Cursor-based page of images.
  """
  type ImageConnection {
    edges: [ImageEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }

  type ImageEdge {
    node: Image!
    cursor: String!
  }

  """
  Cursor-based page of tables.
  """
  type TableConnection {
    edges: [TableEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }

  type TableEdge {
    node: Table!
    cursor: String!
  }

  type PageInfo {
    hasNextPage: Boolean!
    endCursor: String
  }

  """
  Basic ordering.
  """
  enum OrderDirection {
    ASC
    DESC
  }

  type Query {
    """
    Get a single protocol by ID.
    """
    protocol(id: ID!): Protocol

    """
    List protocols with optional text search on title and cursor pagination.
    Pass 'after' with the previous endCursor to get the next page.
    Filter by labelIds to show only protocols with those labels (OR logic).
    """
    protocols(
      query: String
      labelIds: [String!]
      first: Int = 25
      after: String
    ): ProtocolConnection!

    """
    Get a single page by ID.
    """
    page(id: ID!): Page

    """
    List pages with optional filtering and cursor pagination.
    """
    pages(
      protocolId: String
      pageNumber: Int
      first: Int = 25
      after: String
    ): PageConnection!

    """
    Get a single image by ID.
    """
    image(id: ID!): Image

    """
    List images with optional filtering and cursor pagination.
    """
    images(
      pageId: String
      protocolId: String
      contentLayer: String
      first: Int = 25
      after: String
    ): ImageConnection!

    """
    Get a single table by ID.
    """
    table(id: ID!): Table

    """
    List tables with optional filtering and cursor pagination.
    """
    tables(
      pageId: String
      protocolId: String
      contentLayer: String
      first: Int = 25
      after: String
    ): TableConnection!

    """
    Get all available labels across all protocols.
    """
    allLabels: [ProtocolLabel!]!
  }

  type Mutation {
    """
    Add a new label to a protocol.
    """
    addLabel(protocolId: ID!, name: String!, color: String): ProtocolLabel!

    """
    Update an existing label.
    """
    updateLabel(id: ID!, name: String, color: String): ProtocolLabel!

    """
    Remove a label from a protocol.
    """
    removeLabel(id: ID!): Boolean!
  }
`;
