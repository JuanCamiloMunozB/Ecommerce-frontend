import React, { useState } from 'react';
import { Button, Container } from 'react-bootstrap';
import UserProfileView from './UserProfileView';
import UserProfileEdit from './UserProfileEdit';

const UserProfile: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
          Mi perfil
        </h4>
        <Button
          style={{
            backgroundColor: isEditing ? "#6c757d" : "#cc444b",
            color: "#ffffff",
            borderColor: isEditing ? "#6c757d" : "#cc444b",
          }}
          onClick={() => setIsEditing(!isEditing)}
          className={`btn-custom ${isEditing ? 'btn-editing' : 'btn-viewing'}`}
        >
          <i className={`bi ${isEditing ? 'bi-eye' : 'bi-pencil'} me-2`}></i>
          {isEditing ? 'Ver perfil' : 'Editar perfil'}
        </Button>
      </div>

      {isEditing ? <UserProfileEdit /> : <UserProfileView />}
    </Container>
  );
};

export default UserProfile;