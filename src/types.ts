// GraphQL Types for better type safety

export interface ProtocolType {
  id: string;
  protocolsId: string;
  title: string;
  pageCount: number;
}

export interface PageType {
  id: string;
  imageUrl: string;
  html: string;
  pageNumber: number;
  protocolId: string;
}

export interface ImageType {
  id: string;
  selfRef: string;
  contentLayer: string;
  label: string;
  pageNumber: number;
  bbox: string;
  imageUrl: string;
  mimetype: string;
  dpi: number;
  width: number;
  height: number;
  pageId: string;
}

export interface TableType {
  id: string;
  selfRef: string;
  contentLayer: string;
  label: string;
  pageNumber: number;
  bbox: string;
  numRows: number;
  numCols: number;
  html: string;
  pageId: string;
}

export interface ProtocolLabelType {
  id: string;
  name: string;
  color?: string | null;
  protocolId: string;
  createdAt: string;
}

// GraphQL Connection Types
export interface Connection<T> {
  edges: Edge<T>[];
  pageInfo: PageInfo;
  totalCount: number;
}

export interface Edge<T> {
  node: T;
  cursor: string;
}

export interface PageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

// Query Arguments
export interface ProtocolsArgs {
  query?: string;
  labelIds?: string[];
  first?: number;
  after?: string;
}

export interface PagesArgs {
  protocolId?: string;
  pageNumber?: number;
  first?: number;
  after?: string;
}

export interface ImagesArgs {
  pageId?: string;
  protocolId?: string;
  contentLayer?: string;
  first?: number;
  after?: string;
}

export interface TablesArgs {
  pageId?: string;
  protocolId?: string;
  contentLayer?: string;
  first?: number;
  after?: string;
}

export interface SingleEntityArgs {
  id: string;
}

// Prisma Where Clauses
export interface ProtocolWhere {
  AND: Array<{
    title?: {
      contains: string;
      mode: "insensitive";
    };
  }>;
}

export interface PageWhere {
  AND: Array<{
    protocolId?: string;
    pageNumber?: number;
  }>;
}

export interface ImageWhere {
  AND: Array<{
    pageId?: string;
    page?: {
      protocolId: string;
    };
    contentLayer?: string;
  }>;
}

export interface TableWhere {
  AND: Array<{
    pageId?: string;
    page?: {
      protocolId: string;
    };
    contentLayer?: string;
  }>;
}
