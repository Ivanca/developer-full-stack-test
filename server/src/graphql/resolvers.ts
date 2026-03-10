import { characterService } from '../services/characterService';

export const resolvers = {
  Query: {
    characters: async (
      _: unknown,
      args: {
        filter?: { name?: string; status?: string; species?: string; gender?: string; origin?: string };
        page?: number;
        pageSize?: number;
        sortBy?: string;
        sortOrder?: string;
      }
    ) => {
      const { filter, page = 1, pageSize = 20, sortBy = 'name', sortOrder = 'ASC' } = args;
      return characterService.getCharacters(filter, page, pageSize, sortBy, sortOrder);
    },

    character: async (_: unknown, args: { id: string }) => {
      const character = await characterService.getCharacterById(parseInt(args.id, 10));
      if (!character) return null;
      return character;
    },

    favorites: async (_: unknown, args: { sessionId: string }) => {
      return characterService.getFavorites(args.sessionId);
    },

    comments: async (_: unknown, args: { characterId: string }) => {
      return characterService.getComments(parseInt(args.characterId, 10));
    },

    filterOptions: async () => {
      return characterService.getFilterOptions();
    },
  },

  Mutation: {
    addFavorite: async (
      _: unknown,
      args: { characterId: string; sessionId: string }
    ) => {
      return characterService.addFavorite(parseInt(args.characterId, 10), args.sessionId);
    },

    removeFavorite: async (
      _: unknown,
      args: { characterId: string; sessionId: string }
    ) => {
      return characterService.removeFavorite(parseInt(args.characterId, 10), args.sessionId);
    },

    addComment: async (
      _: unknown,
      args: { characterId: string; content: string; author?: string }
    ) => {
      return characterService.addComment(
        parseInt(args.characterId, 10),
        args.content,
        args.author
      );
    },

    softDeleteCharacter: async (_: unknown, args: { id: string }) => {
      return characterService.softDeleteCharacter(parseInt(args.id, 10));
    },

    restoreCharacter: async (_: unknown, args: { id: string }) => {
      return characterService.restoreCharacter(parseInt(args.id, 10));
    },
  },

  Comment: {
    createdAt: (comment: { createdAt?: Date | string | null }) => {
      if (!comment.createdAt) return null;
      const d = comment.createdAt instanceof Date ? comment.createdAt : new Date(comment.createdAt);
      return d.toISOString();
    },
  },
};
