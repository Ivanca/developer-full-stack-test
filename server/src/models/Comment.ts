import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { Character } from './Character';

export interface CommentAttributes {
  id: number;
  characterId: number;
  author: string;
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CommentCreationAttributes
  extends Optional<CommentAttributes, 'id'> {}

export class Comment
  extends Model<CommentAttributes, CommentCreationAttributes>
  implements CommentAttributes
{
  declare id: number;
  declare characterId: number;
  declare author: string;
  declare content: string;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Comment.init(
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
    author: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Anonymous',
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Comment',
    tableName: 'Comments',
    timestamps: true,
  }
);

// associations
Character.hasMany(Comment, { foreignKey: 'characterId', as: 'comments' });
Comment.belongsTo(Character, { foreignKey: 'characterId', as: 'character' });
