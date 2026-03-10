import { Op, fn, col } from 'sequelize';
import { Character, Favorite, Comment } from '../models';
import { getOrSetCache, invalidateCache } from '../config/redis';
import { timingDecorator } from '../decorators/timing';

export interface CharacterFilter {
  name?: string;
  status?: string;
  species?: string;
  gender?: string;
  origin?: string;
}

class CharacterService {
  private buildWhereClause(filter: CharacterFilter = {}) {
    const where: Record<string, unknown> = { isDeleted: false };

    if (filter.name) {
      where.name = { [Op.iLike]: `%${filter.name}%` };
    }
    if (filter.status) {
      where.status = { [Op.iLike]: filter.status };
    }
    if (filter.species) {
      where.species = { [Op.iLike]: filter.species };
    }
    if (filter.gender) {
      where.gender = { [Op.iLike]: filter.gender };
    }
    if (filter.origin) {
      where.origin = { [Op.iLike]: `%${filter.origin}%` };
    }

    return where;
  }

  @timingDecorator
  async getCharacters(
    filter: CharacterFilter = {},
    page = 1,
    pageSize = 20,
    sortBy = 'name',
    sortOrder = 'ASC'
  ) {
    const cacheKey = `characters:${JSON.stringify({ filter, page, pageSize, sortBy, sortOrder })}`;

    return getOrSetCache(cacheKey, async () => {
      const offset = (page - 1) * pageSize;
      const where = this.buildWhereClause(filter);

      const { count, rows } = await Character.findAndCountAll({
        where,
        order: [[sortBy, sortOrder.toUpperCase()]],
        limit: pageSize,
        offset,
      });

      return {
        characters: rows,
        total: count,
        page,
        pages: Math.ceil(count / pageSize),
      };
    });
  }

  @timingDecorator
  async getCharacterById(id: number, sessionId?: string) {
    const cacheKey = `character:${id}`;

    const character = await getOrSetCache(cacheKey, async () => {
      return Character.findByPk(id, {
        include: [{ model: Comment, as: 'comments' }],
      });
    });

    if (!character) return null;

    let isFavorite = false;
    if (sessionId) {
      const fav = await Favorite.findOne({
        where: { characterId: id, sessionId },
      });
      isFavorite = !!fav;
    }

    const characterData = typeof (character as any).toJSON === 'function'
      ? (character as any).toJSON()
      : character;

    return { ...characterData, isFavorite };
  }

  async getFavorites(sessionId: string) {
    const favorites = await Favorite.findAll({
      where: { sessionId },
      include: [{ model: Character, as: 'character' }],
    });
    return favorites.map((f: any) => f.character);
  }

  async addFavorite(characterId: number, sessionId: string) {
    await Favorite.findOrCreate({
      where: { characterId, sessionId },
      defaults: { characterId, sessionId },
    });
    return Character.findByPk(characterId);
  }

  async removeFavorite(characterId: number, sessionId: string) {
    await Favorite.destroy({ where: { characterId, sessionId } });
    return Character.findByPk(characterId);
  }

  async addComment(characterId: number, content: string, author = 'Anonymous') {
    const comment = await Comment.create({ characterId, content, author });
    // invalidate character cache so comments are fresh
    await invalidateCache(`character:${characterId}`);
    return comment;
  }

  async getComments(characterId: number) {
    return Comment.findAll({
      where: { characterId },
      order: [['createdAt', 'DESC']],
    });
  }

  async softDeleteCharacter(id: number) {
    const character = await Character.findByPk(id);
    if (!character) throw new Error(`Character ${id} not found`);
    await character.update({ isDeleted: true });
    await invalidateCache(`character:${id}`);
    await invalidateCache('characters:*');
    return character;
  }

  async restoreCharacter(id: number) {
    const character = await Character.findByPk(id);
    if (!character) throw new Error(`Character ${id} not found`);
    await character.update({ isDeleted: false });
    await invalidateCache(`character:${id}`);
    await invalidateCache('characters:*');
    return character;
  }

  async getFilterOptions(): Promise<{ species: string[]; genders: string[]; origins: string[] }> {
    const cacheKey = 'filterOptions';
    return getOrSetCache(cacheKey, async () => {
      const speciesRows = await Character.findAll({
        attributes: ['species', [fn('COUNT', col('species')), 'count']],
        where: { isDeleted: false },
        group: ['species'],
        order: [[fn('COUNT', col('species')), 'DESC']],
        limit: 10,
        raw: true,
      });

      const genderRows = await Character.findAll({
        attributes: ['gender', [fn('COUNT', col('gender')), 'count']],
        where: { isDeleted: false },
        group: ['gender'],
        order: [[fn('COUNT', col('gender')), 'DESC']],
        limit: 10,
        raw: true,
      });

      const originRows = await Character.findAll({
        attributes: ['origin', [fn('COUNT', col('origin')), 'count']],
        where: { isDeleted: false },
        group: ['origin'],
        order: [[fn('COUNT', col('origin')), 'DESC']],
        limit: 10,
        raw: true,
      });

      return {
        species: speciesRows.map((r: any) => r.species as string),
        genders: genderRows.map((r: any) => r.gender as string),
        origins: originRows.map((r: any) => r.origin as string),
      };
    });
  }
}

export const characterService = new CharacterService();
