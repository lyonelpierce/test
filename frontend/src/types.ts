export interface Protocol {
  id: string;
  title: string;
  pageCount: number;
  labels?: ProtocolLabel[];
}

export interface ProtocolLabel {
  id: string;
  name: string;
  color?: string | null;
  protocolId: string;
  createdAt: string;
}

export interface Page {
  id: string;
  pageNumber: number;
  html: string;
  imageUrl: string;
  protocol?: {
    id: string;
    title: string;
  };
  images?: Image[];
  tables?: Table[];
}

export interface Image {
  id: string;
  label: string;
  imageUrl: string;
  width: number;
  height: number;
  pageNumber: number;
}

export interface Table {
  id: string;
  label: string;
  html: string;
  numRows: number;
  numCols: number;
}

export interface Connection<T> {
  edges: Array<{
    node: T;
    cursor: string;
  }>;
  pageInfo: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
  totalCount: number;
}
