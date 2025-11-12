import { gql } from "@apollo/client";

export const GET_PROTOCOLS = gql`
  query GetProtocols(
    $query: String
    $labelIds: [String!]
    $first: Int
    $after: String
  ) {
    protocols(
      query: $query
      labelIds: $labelIds
      first: $first
      after: $after
    ) {
      edges {
        node {
          id
          title
          pageCount
          labels {
            id
            name
            color
            createdAt
          }
        }
        cursor
      }
      pageInfo {
        hasNextPage
        endCursor
      }
      totalCount
    }
  }
`;

export const GET_PROTOCOL_PAGES = gql`
  query GetProtocolPages($protocolId: String!, $first: Int, $after: String) {
    pages(protocolId: $protocolId, first: $first, after: $after) {
      edges {
        node {
          id
          pageNumber
          html
          imageUrl
          images {
            id
            label
            imageUrl
            width
            height
          }
        }
        cursor
      }
      pageInfo {
        hasNextPage
        endCursor
      }
      totalCount
    }
  }
`;

export const GET_PAGE_DETAILS = gql`
  query GetPageDetails($id: ID!) {
    page(id: $id) {
      id
      pageNumber
      html
      imageUrl
      protocol {
        id
        title
      }
      images {
        id
        label
        imageUrl
        width
        height
      }
      tables {
        id
        label
        html
        numRows
        numCols
      }
    }
  }
`;

export const GET_IMAGES = gql`
  query GetImages(
    $protocolId: String
    $pageId: String
    $first: Int
    $after: String
  ) {
    images(
      protocolId: $protocolId
      pageId: $pageId
      first: $first
      after: $after
    ) {
      edges {
        node {
          id
          label
          imageUrl
          width
          height
          pageNumber
        }
        cursor
      }
      pageInfo {
        hasNextPage
        endCursor
      }
      totalCount
    }
  }
`;

export const GET_ALL_LABELS = gql`
  query GetAllLabels {
    allLabels {
      id
      name
      color
      protocolId
      createdAt
    }
  }
`;

export const ADD_LABEL = gql`
  mutation AddLabel($protocolId: ID!, $name: String!, $color: String) {
    addLabel(protocolId: $protocolId, name: $name, color: $color) {
      id
      name
      color
      protocolId
      createdAt
    }
  }
`;

export const UPDATE_LABEL = gql`
  mutation UpdateLabel($id: ID!, $name: String, $color: String) {
    updateLabel(id: $id, name: $name, color: $color) {
      id
      name
      color
      protocolId
      createdAt
    }
  }
`;

export const REMOVE_LABEL = gql`
  mutation RemoveLabel($id: ID!) {
    removeLabel(id: $id)
  }
`;
