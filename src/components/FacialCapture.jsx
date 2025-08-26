import React, { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import {
  Box,
  Button,
  Typography,
  Paper,
  Alert,
  CircularProgress
} from '@mui/material';
import { PhotoCamera, Refresh, Check } from '@mui/icons-material';

const FacialCapture = ({ 
  onCapture, 
  onRetake, 
  isProcessing = false,
  captureButtonText = "Capturar Foto",
  instructions = "Colóquese frente a la cámara"
}) => {
  const webcamRef = useRef(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [cameraError, setCameraError] = useState(false);

  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: "user"
  };

  const handleCapture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
      onCapture?.(imageSrc);
    }
  }, [onCapture]);

  const handleRetake = useCallback(() => {
    setCapturedImage(null);
    onRetake?.();
  }, [onRetake]);

  const handleUserMediaError = useCallback(() => {
    setCameraError(true);
  }, []);

  if (isProcessing) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
        <CircularProgress size={60} sx={{ mb: 2 }} />
        <Typography variant="h6">
          Procesando reconocimiento facial...
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Por favor espere mientras comparamos su imagen
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ textAlign: 'center', p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Verificación Facial
      </Typography>
      
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        {instructions}
      </Typography>

      <Paper elevation={3} sx={{ p: 2, display: 'inline-block', mb: 3 }}>
        {cameraError ? (
          <Alert severity="error" sx={{ width: 640, height: 480, display: 'flex', alignItems: 'center' }}>
            Error al acceder a la cámara. Verifique los permisos de su navegador.
          </Alert>
        ) : capturedImage ? (
          <Box>
            <img 
              src={capturedImage} 
              alt="Foto capturada"
              style={{ 
                width: '100%', 
                maxWidth: 640, 
                height: 480, 
                objectFit: 'cover',
                borderRadius: 8
              }}
            />
          </Box>
        ) : (
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            videoConstraints={videoConstraints}
            onUserMediaError={handleUserMediaError}
            style={{ 
              width: '100%', 
              maxWidth: 640,
              borderRadius: 8
            }}
          />
        )}
      </Paper>

      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
        {capturedImage ? (
          <>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleRetake}
              size="large"
            >
              Tomar Otra Foto
            </Button>
            <Button
              variant="contained"
              startIcon={<Check />}
              onClick={() => onCapture?.(capturedImage)}
              size="large"
              color="success"
            >
              Confirmar Foto
            </Button>
          </>
        ) : (
          <Button
            variant="contained"
            startIcon={<PhotoCamera />}
            onClick={handleCapture}
            disabled={cameraError}
            size="large"
          >
            {captureButtonText}
          </Button>
        )}
      </Box>

      {cameraError && (
        <Alert severity="warning" sx={{ mt: 2, maxWidth: 640, mx: 'auto' }}>
          Para usar esta funcionalidad, debe permitir el acceso a su cámara en el navegador.
        </Alert>
      )}
    </Box>
  );
};

export default FacialCapture;
