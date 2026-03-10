import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  type Character {
    id: ID!
    externalId: Int!
    name: String!
    status: String!
    species: String!
    type: String
    gender: String!
    origin: String!
    location: String!
    image: String!
    url: String!
    isDeleted: Boolean!
    isFavorite: Boolean
    comments: [Comment!]
    createdAt: String
    updatedAt: String
  }

  type Comment {
    id: ID!
    characterId: Int!
    author: String!
    content: String!
    createdAt: String
    updatedAt: String
  }

  type CharacterPage {
    characters: [Character!]!
    total: Int!
    page: Int!
    pages: Int!
  }

  input CharacterFilterInput {
    name: String
    status: String
    species: String
    gender: String
    origin: String
  }

  type FilterOptions {
    species: [String!]!
    genders: [String!]!
    origins: [String!]!
  }

  type Query {
    characters(
      filter: CharacterFilterInput
      page: Int
      pageSize: Int
      sortBy: String
      sortOrder: String
    ): CharacterPage!

    character(id: ID!): Character

    favorites(sessionId: String!): [Character!]!

    comments(characterId: ID!): [Comment!]!

    filterOptions: FilterOptions!
  }

  type Mutation {
    addFavorite(characterId: ID!, sessionId: String!): Character!
    removeFavorite(characterId: ID!, sessionId: String!): Character!
    addComment(characterId: ID!, author: String, content: String!): Comment!
    softDeleteCharacter(id: ID!): Character!
    restoreCharacter(id: ID!): Character!
  }
`;
