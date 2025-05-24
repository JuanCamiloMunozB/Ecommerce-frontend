import { Modal, Button } from 'react-bootstrap';

type DeleteProductModalProps = {
  showDeleteModal: boolean;
  setShowDeleteModal: (show: boolean) => void;
  product: { name: string };
  handleConfirmDelete: () => void;
  isDeleting: boolean;
};

const DeleteProductModal = ({
  showDeleteModal,
  setShowDeleteModal,
  product,
  handleConfirmDelete,
  isDeleting,
}: DeleteProductModalProps) => {
  return (
    // Modal de confirmación para eliminar
    <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
      <Modal.Header style={{ background: '#fff' }}>
        <Modal.Title style={{ color: '#cc444b' }}>Confirmar eliminación</Modal.Title>
        <button 
          type="button" 
          className="btn-close" 
          onClick={() => setShowDeleteModal(false)}
          aria-label="Close"
        ></button>
      </Modal.Header>
      <Modal.Body style={{ background: '#fff' }}>
        <p>¿Estás seguro de que deseas eliminar el producto <strong>{product.name}</strong>?</p>
        <p className="text-danger">Esta acción no se puede deshacer.</p>
      </Modal.Body>
      <Modal.Footer style={{ background: '#fff' }}>
        <Button 
          variant="outline-secondary" 
          onClick={() => setShowDeleteModal(false)}
        >
          Cancelar
        </Button>
        <Button 
          style={{
            backgroundColor: "#cc444b",
            borderColor: "#cc444b"
          }}
          onClick={handleConfirmDelete}
          disabled={isDeleting}
        >
          {isDeleting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Eliminando...
            </>
          ) : (
            <>
              <i className="bi bi-trash me-1"></i>
              Eliminar
            </>
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default DeleteProductModal;
