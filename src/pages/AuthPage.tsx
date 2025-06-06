import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/authService';
import { useAppDispatch } from '../hooks/store';
import { setToken, setUserProfile } from '../store/slices/userSlice';
import axiosInstance from '../services/axiosService'
import { addTokenInterceptor } from '../services/axiosService';
import '../styles/AuthPage.css';

const AuthPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [regData, setRegData] = useState({ username: '', email: '', password: '', address: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSwitch = () => {
    setMessage('');
    setLoading(false);
    setIsRegister(prev => !prev);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    isRegister
      ? setRegData(prev => ({ ...prev, [name]: value }))
      : setLoginData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      if (isRegister) {
        const resp = await registerUser(regData);
        setMessage(resp.message);
        setTimeout(handleSwitch, 1500);
      } else {
        const resp = await loginUser(loginData);
        
        console.log('Login response:', resp);
        
        // First set the token to decode roles properly
        dispatch(setToken(resp.jwt));
        addTokenInterceptor(axiosInstance);
        
        // Then set the user profile
        dispatch(setUserProfile({
          id: resp.id,
          username: resp.username,
          email: resp.email,
          address: resp.address,
          shoppingCartId: resp.shoppingCartId,
          ordersIds: resp.ordersIds,
          rolesIds: resp.rolesIds
        }));
        
        console.log('About to navigate to dashboard');
        navigate('/dashboard');
      }
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Error en la operación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`auth-container ${isRegister ? 'register-active' : ''}`}>
      {/* Panel de mensaje */}
      <div className="panel panel-left">
        <h2>{isRegister ? '¡Hola, nuevo amigo!' : 'Bienvenido de vuelta!'}</h2>
        <p>
          {isRegister
            ? 'Regístrate para descubrir todas nuestras ofertas y empezar tu aventura.'
            : 'Para mantenerte conectado con nosotros, inicia sesión con tus datos personales.'}
        </p>
        <button className="btn-switch" onClick={handleSwitch}>
          {isRegister ? 'Iniciar Sesión' : 'Registrarse'}
        </button>
      </div>

      {/* Panel de formulario */}
      <div className="panel panel-right">
        <h2>{isRegister ? 'Crear Cuenta' : 'Iniciar Sesión'}</h2>
        <form onSubmit={handleSubmit}>
          {isRegister ? (
            <>
              <div className="form-group">
                <label htmlFor="username">Usuario</label>
                <input type="text" id="username" name="username" value={regData.username} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="email">Correo</label>
                <input type="email" id="email" name="email" value={regData.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="password">Contraseña</label>
                <input type="password" id="password" name="password" value={regData.password} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="address">Dirección</label>
                <input type="text" id="address" name="address" value={regData.address} onChange={handleChange} required />
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <label htmlFor="username">Correo electrónico</label>
                <input type="text" id="username" name="username" value={loginData.username} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="password">Contraseña</label>
                <input type="password" id="password" name="password" value={loginData.password} onChange={handleChange} required />
              </div>
            </>
          )}
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading
              ? 'Procesando...'
              : isRegister
              ? 'Registrarse'
              : 'Entrar'}
          </button>
          {message && <p className="mt-3 text-center text-accent">{message}</p>}
        </form>
      </div>
    </div>
  );
};

export default AuthPage;