import { useAppSelector } from '../../hooks/store';

const DashboardPage = () => {
  const { roles } = useAppSelector(state => state.user);
  console.log('Roles del usuario:', roles);

  return (
    <div className="container py-5">
      <h1 className="text-accent mb-4">Bienvenido al Dashboard</h1>
      {roles.includes('admin') ? (
        <p>Este contenido es exclusivo para administradores.</p>
      ) : (
        <p>Este contenido es visible para usuarios normales.</p>
      )}
    </div>
  );
};

export default DashboardPage;
