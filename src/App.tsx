import React from 'react';
import { useAuth } from './context/AuthContext';
import { LoginForm } from './components/LoginForm';
import { ProductsList } from './components/ProductsList';

export const App: React.FC = () => {
  const { user } = useAuth();

  return <>{user ? <ProductsList /> : <LoginForm />}</>;
};