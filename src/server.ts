import { ApolloServer } from "apollo-server";
import { PrismaClient } from "../generated/prisma";
import { typeDefs } from "./schema";
import type {
  Connection,
  ProtocolsArgs,
  PagesArgs,
  ImagesArgs,
  TablesArgs,
  SingleEntityArgs,
  ProtocolType,
  PageType,
  ImageType,
  TableType,
} from "./types";

const prisma = new PrismaClient();

// Helper function for cursor-based pagination
const createCursorConnection = async <T extends { id: string }>(
  findManyArgs: any,
  countArgs: any,
  prismaModel: any,
  first: number,
  after?: string
): Promise<Connection<T>> => {
  const cursorId = after
    ? Buffer.from(after, "base64").toString("utf8")
    : undefined;

  const [totalCount, rows] = await Promise.all([
    prismaModel.count(countArgs),
    prismaModel.findMany({
      ...findManyArgs,
      take: first + 1, // fetch one extra for hasNextPage
      ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
    }),
  ]);

  const hasNextPage = rows.length > first;
  const items = hasNextPage ? rows.slice(0, first) : rows;

  const edges = items.map((item: T) => ({
    node: item,
    cursor: Buffer.from(item.id).toString("base64"),
  }));

  const endCursor = edges.length ? edges[edges.length - 1].cursor : null;

  return {
    edges,
    pageInfo: { hasNextPage, endCursor },
    totalCount,
  };
};

export const resolvers = {
  Query: {
    // Protocol queries
    protocol: async (
      _: unknown,
      args: SingleEntityArgs
    ): Promise<ProtocolType | null> => {
      return prisma.protocol.findUnique({
        where: { id: args.id },
      });
    },

    protocols: async (
      _: unknown,
      args: ProtocolsArgs
    ): Promise<Connection<ProtocolType>> => {
      const { query, labelIds, first = 25, after } = args;

      const where = {
        AND: [
          query ? { title: { contains: query } } : {},
          labelIds && labelIds.length > 0
            ? {
                labels: {
                  some: {
                    id: { in: labelIds },
                  },
                },
              }
            : {},
        ],
      };

      return createCursorConnection(
        { where },
        { where },
        prisma.protocol,
        first,
        after
      );
    },

    // Page queries
    page: async (
      _: unknown,
      args: SingleEntityArgs
    ): Promise<PageType | null> => {
      return prisma.page.findUnique({
        where: { id: args.id },
      });
    },

    pages: async (
      _: unknown,
      args: PagesArgs
    ): Promise<Connection<PageType>> => {
      const { protocolId, pageNumber, first = 25, after } = args;

      const where = {
        AND: [
          protocolId ? { protocolId } : {},
          pageNumber !== undefined ? { pageNumber } : {},
        ],
      };

      return createCursorConnection(
        { where, orderBy: { pageNumber: "asc" } },
        { where },
        prisma.page,
        first,
        after
      );
    },

    // Image queries
    image: async (
      _: unknown,
      args: SingleEntityArgs
    ): Promise<ImageType | null> => {
      return prisma.image.findUnique({
        where: { id: args.id },
      });
    },

    images: async (
      _: unknown,
      args: ImagesArgs
    ): Promise<Connection<ImageType>> => {
      const { pageId, protocolId, contentLayer, first = 25, after } = args;

      const where = {
        AND: [
          pageId ? { pageId } : {},
          protocolId ? { page: { protocolId } } : {},
          contentLayer ? { contentLayer } : {},
        ],
      };

      return createCursorConnection(
        { where, orderBy: { pageNumber: "asc" } },
        { where },
        prisma.image,
        first,
        after
      );
    },

    // Table queries
    table: async (
      _: unknown,
      args: SingleEntityArgs
    ): Promise<TableType | null> => {
      return prisma.table.findUnique({
        where: { id: args.id },
      });
    },

    tables: async (
      _: unknown,
      args: TablesArgs
    ): Promise<Connection<TableType>> => {
      const { pageId, protocolId, contentLayer, first = 25, after } = args;

      const where = {
        AND: [
          pageId ? { pageId } : {},
          protocolId ? { page: { protocolId } } : {},
          contentLayer ? { contentLayer } : {},
        ],
      };

      return createCursorConnection(
        { where, orderBy: { pageNumber: "asc" } },
        { where },
        prisma.table,
        first,
        after
      );
    },

    // Label queries
    allLabels: async (): Promise<any[]> => {
      return prisma.protocolLabel.findMany({
        orderBy: { createdAt: "desc" },
      });
    },
  },

  Mutation: {
    addLabel: async (
      _: unknown,
      args: { protocolId: string; name: string; color?: string }
    ) => {
      return prisma.protocolLabel.create({
        data: {
          name: args.name,
          color: args.color,
          protocolId: args.protocolId,
        },
      });
    },

    updateLabel: async (
      _: unknown,
      args: { id: string; name?: string; color?: string }
    ) => {
      const data: any = {};
      if (args.name !== undefined) data.name = args.name;
      if (args.color !== undefined) data.color = args.color;

      return prisma.protocolLabel.update({
        where: { id: args.id },
        data,
      });
    },

    removeLabel: async (_: unknown, args: { id: string }) => {
      await prisma.protocolLabel.delete({
        where: { id: args.id },
      });
      return true;
    },
  },

  // Field resolvers for relationships
  Protocol: {
    pages: async (parent: { id: string }) => {
      return prisma.page.findMany({
        where: { protocolId: parent.id },
        orderBy: { pageNumber: "asc" },
      });
    },
    labels: async (parent: { id: string }) => {
      return prisma.protocolLabel.findMany({
        where: { protocolId: parent.id },
        orderBy: { createdAt: "desc" },
      });
    },
  },

  ProtocolLabel: {
    protocol: async (parent: { protocolId: string }) => {
      return prisma.protocol.findUnique({
        where: { id: parent.protocolId },
      });
    },
  },

  Page: {
    protocol: async (parent: { protocolId: string }) => {
      return prisma.protocol.findUnique({
        where: { id: parent.protocolId },
      });
    },
    images: async (parent: { id: string }) => {
      return prisma.image.findMany({
        where: { pageId: parent.id },
        orderBy: { pageNumber: "asc" },
      });
    },
    tables: async (parent: { id: string }) => {
      return prisma.table.findMany({
        where: { pageId: parent.id },
        orderBy: { pageNumber: "asc" },
      });
    },
  },

  Image: {
    page: async (parent: { pageId: string }) => {
      return prisma.page.findUnique({
        where: { id: parent.pageId },
      });
    },
  },

  Table: {
    page: async (parent: { pageId: string }) => {
      return prisma.page.findUnique({
        where: { id: parent.pageId },
      });
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });

server.listen({ port: 4000 }).then(({ url }) => {
  console.log(`🚀 GraphQL ready at ${url}`);
});
