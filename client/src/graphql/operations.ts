import { gql } from '@apollo/client';

export const GET_CHARACTERS = gql`
  query GetCharacters(
    $filter: CharacterFilterInput
    $page: Int
    $pageSize: Int
    $sortBy: String
    $sortOrder: String
  ) {
    characters(
      filter: $filter
      page: $page
      pageSize: $pageSize
      sortBy: $sortBy
      sortOrder: $sortOrder
    ) {
      characters {
        id
        externalId
        name
        status
        species
        gender
        origin
        location
        image
        isDeleted
      }
      total
      page
      pages
    }
  }
`;

export const GET_CHARACTER = gql`
  query GetCharacter($id: ID!) {
    character(id: $id) {
      id
      externalId
      name
      status
      species
      type
      gender
      origin
      location
      image
      url
      isDeleted
      comments {
        id
        author
        content
        createdAt
      }
    }
  }
`;

export const GET_FAVORITES = gql`
  query GetFavorites($sessionId: String!) {
    favorites(sessionId: $sessionId) {
      id
      name
      status
      species
      gender
      origin
      image
      isDeleted
    }
  }
`;

export const GET_COMMENTS = gql`
  query GetComments($characterId: ID!) {
    comments(characterId: $characterId) {
      id
      author
      content
      createdAt
    }
  }
`;

export const ADD_FAVORITE = gql`
  mutation AddFavorite($characterId: ID!, $sessionId: String!) {
    addFavorite(characterId: $characterId, sessionId: $sessionId) {
      id
      name
    }
  }
`;

export const REMOVE_FAVORITE = gql`
  mutation RemoveFavorite($characterId: ID!, $sessionId: String!) {
    removeFavorite(characterId: $characterId, sessionId: $sessionId) {
      id
      name
    }
  }
`;

export const ADD_COMMENT = gql`
  mutation AddComment($characterId: ID!, $author: String, $content: String!) {
    addComment(characterId: $characterId, author: $author, content: $content) {
      id
      author
      content
      createdAt
    }
  }
`;

export const SOFT_DELETE_CHARACTER = gql`
  mutation SoftDeleteCharacter($id: ID!) {
    softDeleteCharacter(id: $id) {
      id
      isDeleted
    }
  }
`;

export const RESTORE_CHARACTER = gql`
  mutation RestoreCharacter($id: ID!) {
    restoreCharacter(id: $id) {
      id
      isDeleted
    }
  }
`;

export const GET_FILTER_OPTIONS = gql`
  query GetFilterOptions {
    filterOptions {
      species
      genders
      origins
    }
  }
`;
