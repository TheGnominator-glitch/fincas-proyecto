// Atajo para leer la sesión desde cualquier componente
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

export default function useAuth() {
  return useContext(AuthContext);
}
