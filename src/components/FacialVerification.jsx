import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Chip,
  Divider
} from '@mui/material';
import {
  PersonAdd,
  Verified,
  Cancel,
  Refresh,
  Info
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { validateRUT, formatRUT, normalizeRUTForFile } from '../utils/rutValidation';
import { compareWithReference } from '../services/facialComparison';
import FacialCapture from './FacialCapture';

const FacialVerification = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [rut, setRut] = useState('');
  const [formattedRut, setFormattedRut] = useState('');
  const [capturedImage, setCapturedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [error, setError] = useState('');

  const steps = ['Ingreso RUT', 'Captura Facial', 'Resultado'];

  const exampleRUTs = [
    '12345678-9',
    '98765432-1', 
    '11111111-1',
    '22222222-2'
  ];

  const handleRutChange = (event) => {
    const value = event.target.value;
    setRut(value);
    setFormattedRut(formatRUT(value));
    setError('');
  };

  const handleRutSubmit = () => {
    if (!validateRUT(rut)) {
      setError('RUT inválido. Verifique el formato y dígito verificador.');
      toast.error('RUT inválido');
      return;
    }
    
    setCurrentStep(1);
    setError('');
  };

  const handleImageCapture = async (imageData) => {
    setCapturedImage(imageData);
    setIsProcessing(true);
    
    try {
      // Normalizar RUT para búsqueda de archivo
      const normalizedRut = normalizeRUTForFile(rut);
      
      // Simular delay de procesamiento
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Comparar con imagen de referencia
      const result = await compareWithReference(imageData, normalizedRut);
      
      setVerificationResult(result);
      setCurrentStep(2);
      
      if (result.success && result.isMatch) {
        toast.success(`✅ Verificación exitosa! (${result.similarity}% similitud)`);
      } else if (result.success && !result.isMatch) {
        toast.warning(`❌ Verificación fallida (${result.similarity}% similitud)`);
      } else {
        toast.error(`Error: ${result.error}`);
      }
      
    } catch (error) {
      setError('Error al procesar la imagen: ' + error.message);
      toast.error('Error al procesar la imagen');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setVerificationResult(null);
  };

  const handleReset = () => {
    setCurrentStep(0);
    setRut('');
    setFormattedRut('');
    setCapturedImage(null);
    setVerificationResult(null);
    setError('');
    setIsProcessing(false);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <Typography variant="h5" gutterBottom>
              Ingrese su RUT
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 4 }}>
              Ingrese su RUT para continuar con la verificación facial
            </Typography>

            <TextField
              fullWidth
              label="RUT (ej: 12345678-9)"
              value={rut}
              onChange={handleRutChange}
              error={!!error}
              helperText={error || (formattedRut && formattedRut !== rut ? `Formato: ${formattedRut}` : '')}
              sx={{ mb: 3, maxWidth: 400 }}
              placeholder="12345678-9"
            />

            <Button
              variant="contained"
              size="large"
              onClick={handleRutSubmit}
              disabled={!rut.trim()}
              startIcon={<PersonAdd />}
            >
              Continuar
            </Button>

            {/* RUTs de ejemplo para testing */}
            <Box sx={{ mt: 4 }}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                RUTs de ejemplo para probar:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
                {exampleRUTs.map(exampleRut => (
                  <Chip
                    key={exampleRut}
                    label={exampleRut}
                    variant="outlined"
                    clickable
                    onClick={() => {
                      setRut(exampleRut);
                      setFormattedRut(formatRUT(exampleRut));
                      setError('');
                    }}
                    size="small"
                  />
                ))}
              </Box>
            </Box>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h5" textAlign="center" gutterBottom>
              Verificación Facial
            </Typography>
            <Typography variant="body1" textAlign="center" color="textSecondary" sx={{ mb: 2 }}>
              RUT: <strong>{formattedRut}</strong>
            </Typography>
            
            <FacialCapture
              onCapture={handleImageCapture}
              onRetake={handleRetake}
              isProcessing={isProcessing}
              captureButtonText="Verificar Identidad"
              instructions="Mire directamente a la cámara para verificar su identidad"
            />
            
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Button
                variant="outlined"
                onClick={() => setCurrentStep(0)}
                disabled={isProcessing}
              >
                Cambiar RUT
              </Button>
            </Box>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <Typography variant="h5" gutterBottom>
              Resultado de Verificación
            </Typography>
            
            {verificationResult && (
              <Card sx={{ maxWidth: 600, mx: 'auto', mb: 3 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                    {verificationResult.success && verificationResult.isMatch ? (
                      <>
                        <Verified sx={{ fontSize: 40, color: 'success.main', mr: 1 }} />
                        <Typography variant="h6" color="success.main">
                          VERIFICACIÓN EXITOSA
                        </Typography>
                      </>
                    ) : (
                      <>
                        <Cancel sx={{ fontSize: 40, color: 'error.main', mr: 1 }} />
                        <Typography variant="h6" color="error.main">
                          VERIFICACIÓN FALLIDA
                        </Typography>
                      </>
                    )}
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ textAlign: 'left' }}>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      <strong>RUT:</strong> {formattedRut}
                    </Typography>
                    
                    {verificationResult.success ? (
                      <>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          <strong>Similitud:</strong> {verificationResult.similarity}%
                        </Typography>
                        {verificationResult.usedFlip && (
                          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                            Se usó la versión volteada de la captura para comparar (mirror)
                          </Typography>
                        )}
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          <strong>Umbral requerido:</strong> {verificationResult.threshold}%
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Typography variant="body1" component="span">
                            <strong>Estado:</strong>
                          </Typography>
                          <Chip 
                            label={verificationResult.isMatch ? 'APROBADO' : 'RECHAZADO'}
                            color={verificationResult.isMatch ? 'success' : 'error'}
                            size="small"
                            sx={{ ml: 1 }}
                          />
                        </Box>
                        
                        {/* Información técnica de debugging */}
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                          <strong>Información técnica:</strong>
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, flexWrap: 'wrap', gap: 1 }}>
                          <Typography variant="body2" component="span">
                            <strong>Método:</strong> {verificationResult.method || 'No especificado'}
                          </Typography>
                          {verificationResult.method === 'face-api' && (
                            <Chip 
                              label="Embeddings faciales"
                              color="primary"
                              size="small"
                            />
                          )}
                          {verificationResult.method === 'heuristic' && (
                            <Chip 
                              label="Análisis heurístico"
                              color="warning"
                              size="small"
                            />
                          )}
                        </Box>
                        
                        {verificationResult.distance !== undefined && (
                          <Box sx={{ mb: 1 }}>
                            <Typography variant="body2">
                              <strong>Distancia euclidiana:</strong> {verificationResult.distance}
                            </Typography>
                            <Typography variant="caption" display="block" color="textSecondary">
                              (Valores típicos: &lt;0.6 = misma persona, &gt;0.6 = persona diferente)
                            </Typography>
                            {verificationResult.distance < 0.4 && (
                              <Typography variant="caption" display="block" color="success.main">
                                ✅ Excelente coincidencia
                              </Typography>
                            )}
                            {verificationResult.distance >= 0.4 && verificationResult.distance < 0.6 && (
                              <Typography variant="caption" display="block" color="info.main">
                                ✅ Buena coincidencia
                              </Typography>
                            )}
                            {verificationResult.distance >= 0.6 && (
                              <Typography variant="caption" display="block" color="error.main">
                                ❌ Posible persona diferente
                              </Typography>
                            )}
                          </Box>
                        )}
                        
                        {verificationResult.warning && (
                          <Typography variant="body2" color="warning.main" sx={{ mb: 1 }}>
                            <strong>Advertencia:</strong> {verificationResult.warning}
                          </Typography>
                        )}
                        
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong>Imagen de referencia:</strong> {verificationResult.referenceImagePath}
                        </Typography>
                      </>
                    ) : (
                      <>
                        <Typography variant="body1" color="error.main" sx={{ mb: 1 }}>
                          <strong>Error:</strong> {verificationResult.error}
                        </Typography>
                        {verificationResult.method && (
                          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                            <strong>Método intentado:</strong> {verificationResult.method}
                          </Typography>
                        )}
                        {verificationResult.referenceImagePath && (
                          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                            <strong>Imagen de referencia:</strong> {verificationResult.referenceImagePath}
                          </Typography>
                        )}
                      </>
                    )}
                  </Box>

                  {/* Mostrar imágenes comparadas */}
                  {verificationResult.success && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="body2" gutterBottom>
                        Comparación de imágenes:
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="caption" display="block">
                            Imagen Capturada
                          </Typography>
                          <img 
                            src={capturedImage} 
                            alt="Capturada"
                            style={{ 
                              width: 150, 
                              height: 150, 
                              objectFit: 'cover',
                              borderRadius: 8,
                              border: '2px solid #ddd'
                            }}
                          />
                        </Box>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="caption" display="block">
                            Imagen de Referencia
                          </Typography>
                          <img 
                            src={verificationResult.referenceImagePath} 
                            alt="Referencia"
                            style={{ 
                              width: 150, 
                              height: 150, 
                              objectFit: 'cover',
                              borderRadius: 8,
                              border: '2px solid #ddd'
                            }}
                          />
                        </Box>
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                onClick={() => setCurrentStep(1)}
                startIcon={<Refresh />}
              >
                Intentar de Nuevo
              </Button>
              <Button
                variant="contained"
                onClick={handleReset}
                startIcon={<PersonAdd />}
              >
                Nueva Verificación
              </Button>
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ overflow: 'hidden' }}>
        {/* Header */}
        <Box sx={{ 
          background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
          color: 'white',
          p: 3,
          textAlign: 'center'
        }}>
          <Typography variant="h4" gutterBottom>
            Sistema de Verificación Facial
          </Typography>
          <Typography variant="subtitle1">
            Verificación de identidad mediante reconocimiento biométrico
          </Typography>
        </Box>

        {/* Stepper */}
        <Box sx={{ p: 3, backgroundColor: '#f5f5f5' }}>
          <Stepper activeStep={currentStep} alternativeLabel>
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel>
                  {label}
                  {index === 1 && rut && (
                    <Typography variant="caption" display="block">
                      RUT: {formattedRut}
                    </Typography>
                  )}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* Contenido principal */}
        <Box sx={{ minHeight: 400 }}>
          {renderStepContent()}
        </Box>

        {/* Footer con información */}
        <Box sx={{ p: 2, backgroundColor: '#f5f5f5', borderTop: '1px solid #ddd' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <Info fontSize="small" color="action" />
            <Typography variant="caption" color="textSecondary">
              Sistema de prueba - Para usar fotos reales, agregue archivos JPG en /public/photos/
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Toast notifications */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </Container>
  );
};

export default FacialVerification;
