import React from 'react';
import { BrowserRouter, Link, Routes, Route, Outlet } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client';
import { client } from './apollo/client';
import CharacterListPage from './pages/CharacterListPage';
import CharacterDetailPage from './pages/CharacterDetailPage';

const WelcomePlaceholder: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-gray-500 select-none">
    <p className="text-lg font-medium">Select a character</p>
    <p className="text-sm mt-1">Pick one from the list to see details</p>
  </div>
);

const SidebarLayout: React.FC = () => (
  <div className="flex flex-col md:flex-row md:h-dvh md:overflow-hidden">
    <aside
      className="w-full md:w-[412px] md:flex-shrink-0 overflow-y-auto bg-gray-50"
    >
      <CharacterListPage />
    </aside>
    <main className="flex-1 overflow-y-auto bg-white">
      <Outlet />
    </main>
  </div>
);

const App: React.FC = () => {
  return (
    <ApolloProvider client={client}>
      <BrowserRouter>
        <div className="min-h-screen bg-white flex flex-col">
          <Routes>
            <Route element={<SidebarLayout />}>
              <Route path="/" element={<WelcomePlaceholder />} />
              <Route path="/character/:id" element={<CharacterDetailPage />} />
            </Route>
          </Routes>
        </div>
      </BrowserRouter>
    </ApolloProvider>
  );
};

export default App;
