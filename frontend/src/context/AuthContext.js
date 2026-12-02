// Contexto con la sesión del usuario. El valor lo entrega AuthProvider.
import { createContext } from 'react';

const AuthContext = createContext(null);

export default AuthContext;
