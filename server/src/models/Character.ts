import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface CharacterAttributes {
  id: number;
  externalId: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  origin: string;
  location: string;
  image: string;
  url: string;
  isDeleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CharacterCreationAttributes
  extends Optional<CharacterAttributes, 'id' | 'isDeleted'> {}

export class Character
  extends Model<CharacterAttributes, CharacterCreationAttributes>
  implements CharacterAttributes
{
  declare id: number;
  declare externalId: number;
  declare name: string;
  declare status: string;
  declare species: string;
  declare type: string;
  declare gender: string;
  declare origin: string;
  declare location: string;
  declare image: string;
  declare url: string;
  declare isDeleted: boolean;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Character.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    externalId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    species: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    type: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    gender: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    origin: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    url: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'Character',
    tableName: 'Characters',
    timestamps: true,
  }
);
