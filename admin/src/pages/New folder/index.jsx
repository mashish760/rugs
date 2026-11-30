// src/pages/PermissionDenied.js
import React from 'react';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const PermissionDenied = () => {
  const navigate = useNavigate();
  
  return (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <h1>Permission Denied</h1>
      <p>You don't have permission to access this page.</p>
      <Button 
        variant="contained" 
        color="primary"
        onClick={() => navigate(-1)} // Go back to previous page
      >
        Go Back
      </Button>
      <Button 
        variant="outlined" 
        color="primary"
        onClick={() => navigate('/dashboard')} // Go to dashboard
        style={{ marginLeft: '10px' }}
      >
        Go to Dashboard
      </Button>
    </div>
  );
};

export default PermissionDenied;