import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { Character } from './Character';

export interface FavoriteAttributes {
  id: number;
  characterId: number;
  sessionId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface FavoriteCreationAttributes
  extends Optional<FavoriteAttributes, 'id'> {}

export class Favorite
  extends Model<FavoriteAttributes, FavoriteCreationAttributes>
  implements FavoriteAttributes
{
  declare id: number;
  declare characterId: number;
  declare sessionId: string;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Favorite.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    characterId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Characters',
        key: 'id',
      },
    },
    sessionId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Favorite',
    tableName: 'Favorites',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['characterId', 'sessionId'],
      },
    ],
  }
);

// associations
Character.hasMany(Favorite, { foreignKey: 'characterId', as: 'favorites' });
Favorite.belongsTo(Character, { foreignKey: 'characterId', as: 'character' });
