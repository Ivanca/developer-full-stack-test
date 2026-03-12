import { characterService } from '../services/characterService';
import { Character, Favorite, Comment } from '../models';
import * as redisConfig from '../config/redis';

// Mock models and redis
jest.mock('../models');
jest.mock('../config/redis', () => ({
  getOrSetCache: jest.fn(),
  invalidateCache: jest.fn(),
}));

const mockGetOrSetCache = redisConfig.getOrSetCache as jest.MockedFunction<typeof redisConfig.getOrSetCache>;
const mockInvalidateCache = redisConfig.invalidateCache as jest.MockedFunction<typeof redisConfig.invalidateCache>;

describe('CharacterService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getCharacters', () => {
    it('should return paginated characters from cache', async () => {
      const mockResult = {
        characters: [{ id: 1, name: 'Rick Sanchez' }],
        total: 1,
        page: 1,
        pages: 1,
      };

      mockGetOrSetCache.mockResolvedValue(mockResult);

      const result = await characterService.getCharacters({}, 1, 20, 'name', 'ASC');

      expect(mockGetOrSetCache).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockResult);
    });

    it('should use correct cache key based on filter and pagination', async () => {
      mockGetOrSetCache.mockResolvedValue({ characters: [], total: 0, page: 1, pages: 0 });

      const filter = { name: 'Rick', status: 'Alive' };
      await characterService.getCharacters(filter, 2, 10, 'name', 'DESC');

      const cacheKey = (mockGetOrSetCache.mock.calls[0] as unknown[])[0] as string;
      expect(cacheKey).toContain('characters:');
      expect(cacheKey).toContain('Rick');
    });
  });

  describe('addComment', () => {
    it('should create a comment and invalidate cache', async () => {
      const mockComment = { id: 1, characterId: 1, content: 'Great character!', author: 'Test' };
      (Comment.create as jest.Mock).mockResolvedValue(mockComment);
      mockInvalidateCache.mockResolvedValue(undefined);

      const result = await characterService.addComment(1, 'Great character!', 'Test');

      expect(Comment.create).toHaveBeenCalledWith({
        characterId: 1,
        content: 'Great character!',
        author: 'Test',
      });
      expect(mockInvalidateCache).toHaveBeenCalledWith('character:1');
      expect(result).toEqual(mockComment);
    });

    it('should default author to Anonymous when not provided', async () => {
      const mockComment = { id: 2, characterId: 1, content: 'Hello', author: 'Anonymous' };
      (Comment.create as jest.Mock).mockResolvedValue(mockComment);
      mockInvalidateCache.mockResolvedValue(undefined);

      await characterService.addComment(1, 'Hello');

      expect(Comment.create).toHaveBeenCalledWith({
        characterId: 1,
        content: 'Hello',
        author: 'Anonymous',
      });
    });
  });

  describe('softDeleteCharacter', () => {
    it('should set isDeleted to true and invalidate caches', async () => {
      const mockCharacter = {
        id: 1,
        name: 'Rick',
        isDeleted: false,
        update: jest.fn().mockResolvedValue(undefined),
      };
      (Character.findByPk as jest.Mock).mockResolvedValue(mockCharacter);
      mockInvalidateCache.mockResolvedValue(undefined);

      await characterService.softDeleteCharacter(1);

      expect(mockCharacter.update).toHaveBeenCalledWith({ isDeleted: true });
      expect(mockInvalidateCache).toHaveBeenCalledWith('character:1');
      expect(mockInvalidateCache).toHaveBeenCalledWith('characters:*');
    });

    it('should throw an error when character is not found', async () => {
      (Character.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(characterService.softDeleteCharacter(999)).rejects.toThrow(
        'Character 999 not found'
      );
    });
  });

  describe('getFavorites', () => {
    it('should return characters favorited by sessionId', async () => {
      const mockFavorites = [
        { character: { id: 1, name: 'Rick Sanchez' } },
        { character: { id: 2, name: 'Morty Smith' } },
      ];
      (Favorite.findAll as jest.Mock).mockResolvedValue(mockFavorites);

      const result = await characterService.getFavorites('session-abc');

      expect(Favorite.findAll).toHaveBeenCalledWith(
        expect.objectContaining({ where: { sessionId: 'session-abc' } })
      );
      expect(result).toHaveLength(2);
    });
  });
});
