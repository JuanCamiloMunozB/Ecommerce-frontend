import React, { useState, useEffect, useCallback } from 'react';
import { Alert, Badge, Button, Collapse } from 'react-bootstrap';
import { getActivePromotions, getPromotionsByCategory, type Promotion } from '../../services/promotionService';
import AddPromotionModal from './AddPromotionModal';
import type { Category } from '../../types/interfaces';

interface PromotionsBannerProps {
  categoryId?: number;
  categoryName?: string;
  isAdmin?: boolean;
  categories?: Category[];
  onPromotionCreated?: () => void;
}

const PromotionsBanner: React.FC<PromotionsBannerProps> = ({ 
  categoryId, 
  categoryName, 
  isAdmin = false,
  categories = [],
  onPromotionCreated
}) => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  const promotionsPerPage = 3;
  const totalPages = Math.ceil(promotions.length / promotionsPerPage);
  const startIndex = currentPage * promotionsPerPage;
  const endIndex = startIndex + promotionsPerPage;
  const currentPromotions = promotions.slice(startIndex, endIndex);

  const fetchPromotions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let promotionsData: Promotion[];
      if (categoryId) {
        // Obtener promociones específicas de la categoría
        promotionsData = await getPromotionsByCategory(categoryId);
      } else {
        // Obtener todas las promociones activas
        promotionsData = await getActivePromotions();
      }

      setPromotions(promotionsData);
      setCurrentPage(0); // Reset page when promotions change
    } catch (err) {
      console.error('Error fetching promotions:', err);
      setError('No se pudieron cargar las promociones');
    } finally {
      setLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    fetchPromotions();
  }, [fetchPromotions]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const handlePromotionCreated = () => {
      fetchPromotions(); // Recargar promociones
      if (onPromotionCreated) {
        onPromotionCreated(); // Callback adicional si es necesario
      }
    };

    const goToPreviousPage = () => {
      setCurrentPage(prev => Math.max(0, prev - 1));
    };

    const goToNextPage = () => {
      setCurrentPage(prev => Math.min(totalPages - 1, prev + 1));
    };

  if (loading) {
    return (
      <div className="mb-4">
        <Alert variant="light" className="border-0 shadow-sm">
          <div className="d-flex align-items-center">
            <div className="spinner-border spinner-border-sm me-2" style={{ color: "#cc444b" }}></div>
            <span>Cargando promociones...</span>
          </div>
        </Alert>
      </div>
    );
  }

  if (error || promotions.length === 0) {
    // Si es admin y no hay promociones, mostrar opción para crear
    if (isAdmin && promotions.length === 0) {
      return (
        <div className="mb-4">
          <Alert 
            variant="light" 
            className="border-0 shadow-sm"
            style={{ 
              backgroundColor: "#ffffff",
              border: "1px solid #ffebec"
            }}
          >
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center">
                <i className="bi bi-tag me-2" style={{ color: "#cc444b", fontSize: "1.2rem" }}></i>
                <span className="text-muted">
                  {categoryId ? `No hay promociones activas en ${categoryName}` : 'No hay promociones activas'}
                </span>
              </div>
              <Button
                size="sm"
                onClick={() => setShowAddModal(true)}
                style={{
                  backgroundColor: "#cc444b",
                  borderColor: "#cc444b"
                }}
              >
                <i className="bi bi-plus-circle me-1"></i>
                Crear Promoción
              </Button>
            </div>

            <AddPromotionModal
              show={showAddModal}
              onHide={() => setShowAddModal(false)}
              categories={categories}
              selectedCategoryId={categoryId}
              onPromotionCreated={handlePromotionCreated}
            />
          </Alert>
        </div>
      );
    }
    return null; // No mostrar nada si hay error o no hay promociones (para no-admin)
  }

  return (
    <div className="mb-4">
      <Alert 
        variant="light" 
        className="border-0 shadow-sm"
        style={{ 
          backgroundColor: "#ffffff",
          border: "1px solid #ffebec"
        }}
      >
        {/* Header del banner */}
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div className="d-flex align-items-center">
            <i className="bi bi-tag-fill me-2" style={{ color: "#cc444b", fontSize: "1.2rem" }}></i>
            <h6 className="mb-0 fw-bold" style={{ color: "#cc444b" }}>
              {categoryId ? `Promociones en ${categoryName}` : 'Promociones activas'}
            </h6>
            <Badge bg="danger" className="ms-2">
              {promotions.length} {promotions.length === 1 ? 'oferta' : 'ofertas'}
            </Badge>
          </div>
          
          <div className="d-flex align-items-center gap-2">
            {isAdmin && (
              <Button
                size="sm"
                variant="outline-danger"
                onClick={() => setShowAddModal(true)}
                onMouseOver={(e) => {
                  const target = e.currentTarget as HTMLButtonElement;
                  target.style.backgroundColor = "#cc444b";
                  target.style.color = "#ffffff";
                }}
                onMouseOut={(e) => {
                  const target = e.currentTarget as HTMLButtonElement;
                  target.style.backgroundColor = "transparent";
                  target.style.color = "#cc444b";
                }}
                style={{
                  borderColor: "#cc444b",
                  color: "#cc444b"
                }}
              >
                <i className="bi bi-plus-circle me-1"></i>
                Agregar
              </Button>
            )}
            
            <Button
              variant="link"
              size="sm"
              onClick={() => setIsCollapsed(!isCollapsed)}
              style={{ 
                color: "#cc444b", 
                textDecoration: 'none',
                padding: '0.25rem 0.5rem'
              }}
            >
              <i className={`bi ${isCollapsed ? 'bi-chevron-down' : 'bi-chevron-up'}`}></i>
            </Button>
          </div>
        </div>

        {/* Contenido colapsable */}
        <Collapse in={!isCollapsed}>
          <div>
            <div className="row g-3">
              {currentPromotions.map((promotion) => (
                <div key={promotion.id} className="col-md-4">
                  <div 
                    className="p-3 rounded border"
                    style={{ 
                      backgroundColor: "#ffffff",
                      borderColor: "#cc444b",
                      borderWidth: "2px"
                    }}
                  >
                    <div className="d-flex align-items-center mb-2">
                      <Badge 
                        style={{ 
                          backgroundColor: "#cc444b",
                          fontSize: "0.9rem"
                        }}
                      >
                        {promotion.discountPercentage}% OFF
                      </Badge>
                      <small className="text-muted ms-2">{promotion.categoryName}</small>
                    </div>
                    
                    <h6 className="mb-2 fw-bold" style={{ color: "#333" }}>
                      {promotion.name}
                    </h6>
                    
                    <div className="d-flex justify-content-between align-items-center">
                      <small className="text-muted">
                        <i className="bi bi-calendar3 me-1"></i>
                        Hasta {formatDate(promotion.endDate)}
                      </small>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Navegación con flechas cuando hay más de 3 promociones */}
            {promotions.length > promotionsPerPage && (
              <div className="d-flex justify-content-between align-items-center mt-3">
                <Button
                  variant="link"
                  size="sm"
                  onClick={goToPreviousPage}
                  disabled={currentPage === 0}
                  style={{
                    color: currentPage === 0 ? "#ccc" : "#cc444b",
                    textDecoration: 'none',
                    cursor: currentPage === 0 ? 'not-allowed' : 'pointer'
                  }}
                >
                  <i className="bi bi-chevron-left me-1"></i>
                  Anterior
                </Button>

                <div className="d-flex align-items-center gap-2">
                  <small className="text-muted">
                    Página {currentPage + 1} de {totalPages}
                  </small>
                  <div className="d-flex gap-1">
                    {Array.from({ length: totalPages }, (_, index) => (
                      <button
                        key={index}
                        className="btn btn-sm p-0"
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          border: 'none',
                          backgroundColor: index === currentPage ? '#cc444b' : '#e9ecef',
                          cursor: 'pointer'
                        }}
                        onClick={() => setCurrentPage(index)}
                      />
                    ))}
                  </div>
                </div>

                <Button
                  variant="link"
                  size="sm"
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages - 1}
                  style={{
                    color: currentPage === totalPages - 1 ? "#ccc" : "#cc444b",
                    textDecoration: 'none',
                    cursor: currentPage === totalPages - 1 ? 'not-allowed' : 'pointer'
                  }}
                >
                  Siguiente
                  <i className="bi bi-chevron-right ms-1"></i>
                </Button>
              </div>
            )}

            {!isAdmin && (
              <div className="mt-3 pt-2" style={{ borderTop: "1px solid #ffebec" }}>
                <small className="text-muted">
                  <i className="bi bi-lightbulb me-1"></i>
                  Los descuentos se aplicarán automáticamente al momento de realizar tu compra
                </small>
              </div>
            )}
          </div>
        </Collapse>
      </Alert>

      {/* Modal para agregar promoción */}
      <AddPromotionModal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        categories={categories}
        selectedCategoryId={categoryId}
        onPromotionCreated={handlePromotionCreated}
      />
    </div>
  );
};

export default PromotionsBanner;