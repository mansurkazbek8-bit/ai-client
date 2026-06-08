import React, { createContext, useContext, useState } from 'react';

const TokenContext = createContext(null);

export function TokenProvider({ children }) {
  const [token, setTokenState] = useState(() => localStorage.getItem('api_token') || '');

  function setToken(t) {
    localStorage.setItem('api_token', t);
    setTokenState(t);
  }

  return (
    <TokenContext.Provider value={{ token, setToken }}>
      {children}
    </TokenContext.Provider>
  );
}

export function useToken() {
  return useContext(TokenContext);
}
