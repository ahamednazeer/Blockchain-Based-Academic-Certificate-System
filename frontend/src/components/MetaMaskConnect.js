import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Alert,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Link,
} from '@mui/material';
import {
  AccountBalanceWallet as WalletIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Launch as LaunchIcon,
} from '@mui/icons-material';
import metaMaskService from '../utils/metamask';

function MetaMaskConnect({ onWalletConnected, onWalletDisconnected, autoFill = false, targetField = null, buttonText = 'Connect MetaMask' }) {
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('');
  const [network, setNetwork] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showInstallDialog, setShowInstallDialog] = useState(false);

  const checkConnection = useCallback(async () => {
    try {
      const currentAccount = await metaMaskService.getCurrentAccount();
      if (currentAccount) {
        setAccount(currentAccount);
        setIsConnected(true);
        
        const networkInfo = await metaMaskService.getNetworkInfo();
        setNetwork(networkInfo);
        
        const accountBalance = await metaMaskService.getBalance(currentAccount);
        setBalance(accountBalance);

        if (onWalletConnected) {
          onWalletConnected(currentAccount);
        }

        // Auto-fill wallet address if requested
        if (autoFill && targetField && currentAccount) {
          console.log('Auto-filling wallet address:', currentAccount);
          // Trigger the callback to update parent component
          if (onWalletConnected) {
            onWalletConnected(currentAccount);
          }
        }
      }
    } catch (error) {
      console.error('Error checking connection:', error);
    }
  }, [onWalletConnected, autoFill, targetField]);

  const handleDisconnect = useCallback((e) => {
    // Prevent form submission if this button is inside a form
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    const result = metaMaskService.disconnect();
    setIsConnected(false);
    setAccount('');
    setBalance('');
    setNetwork(null);
    setError('');

    if (onWalletDisconnected) {
      onWalletDisconnected();
    }
    
    // Show user feedback about manual disconnect
    console.log('ℹ️ MetaMask disconnect:', result.message);
  }, [onWalletDisconnected]);

  const setupEventListeners = useCallback(() => {
    if (!metaMaskService.isMetaMaskInstalled()) return;

    // Use a more specific event handling approach to avoid conflicts
    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        handleDisconnect();
      } else {
        setAccount(accounts[0]);
        if (onWalletConnected) {
          onWalletConnected(accounts[0]);
        }
      }
    };

    const handleChainChanged = () => {
      // Page will reload automatically
      window.location.reload();
    };

    // Set up listeners with proper cleanup
    try {
      metaMaskService.onAccountsChanged(handleAccountsChanged);
      metaMaskService.onChainChanged(handleChainChanged);
    } catch (error) {
      console.error('Error setting up MetaMask event listeners:', error);
    }

    // Return cleanup function
    return () => {
      try {
        if (window.ethereum && window.ethereum.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      } catch (error) {
        console.error('Error cleaning up MetaMask event listeners:', error);
      }
    };
  }, [onWalletConnected, handleDisconnect]);

  useEffect(() => {
    checkConnection();
    const cleanup = setupEventListeners();
    
    // Return cleanup function
    return cleanup;
  }, [checkConnection, setupEventListeners]);

  const handleConnect = async (e) => {
    // Prevent form submission if this button is inside a form
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (!metaMaskService.isMetaMaskInstalled()) {
      setShowInstallDialog(true);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await metaMaskService.connect();
      
      if (result.success) {
        setAccount(result.account);
        setIsConnected(true);
        
        const networkInfo = await metaMaskService.getNetworkInfo();
        setNetwork(networkInfo);
        
        const accountBalance = await metaMaskService.getBalance(result.account);
        setBalance(accountBalance);

        if (onWalletConnected) {
          onWalletConnected(result.account);
        }
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };



  const handleSwitchNetwork = async (e) => {
    // Prevent form submission if this button is inside a form
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    setLoading(true);
    try {
      await metaMaskService.switchToSepolia();
      // Page will reload after network switch
    } catch (error) {
      setError('Failed to switch network: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!metaMaskService.isMetaMaskInstalled()) {
    return (
      <>
        <Card sx={{ mb: 2, border: '2px solid', borderColor: 'warning.main' }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={2}>
              <ErrorIcon color="warning" />
              <Box flex={1}>
                <Typography variant="h6" gutterBottom>
                  MetaMask Not Detected
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Please install MetaMask to connect your wallet and receive certificates.
                </Typography>
                <Button
                  variant="contained"
                  color="warning"
                  startIcon={<LaunchIcon />}
                  onClick={() => setShowInstallDialog(true)}
                  sx={{ mt: 1 }}
                >
                  Install MetaMask
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>

        <Dialog open={showInstallDialog} onClose={() => setShowInstallDialog(false)}>
          <DialogTitle>Install MetaMask</DialogTitle>
          <DialogContent>
            <Typography gutterBottom>
              MetaMask is required to connect your wallet and receive certificate NFTs.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              1. Visit metamask.io
              <br />
              2. Download and install the browser extension
              <br />
              3. Create or import your wallet
              <br />
              4. Return here to connect
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowInstallDialog(false)}>Cancel</Button>
            <Button
              variant="contained"
              startIcon={<LaunchIcon />}
              onClick={() => window.open('https://metamask.io/', '_blank')}
            >
              Go to MetaMask
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  }

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <WalletIcon color={isConnected ? 'success' : 'action'} />
            <Typography variant="h6">
              MetaMask Wallet
            </Typography>
          </Box>
          
          {isConnected && (
            <Chip
              icon={<CheckCircleIcon />}
              label="Connected"
              color="success"
              variant="outlined"
            />
          )}
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {isConnected ? (
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Connected Account:
            </Typography>
            <Typography variant="body1" sx={{ fontFamily: 'monospace', mb: 2 }}>
              {account}
            </Typography>

            {network && (
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Network:
                </Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <Chip
                    label={network.name || `Chain ${network.chainId}`}
                    color={network.isSupported ? 'success' : 'warning'}
                    size="small"
                  />
                  {!network.isSupported && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={handleSwitchNetwork}
                      disabled={loading}
                    >
                      Switch to Sepolia
                    </Button>
                  )}
                </Box>
              </Box>
            )}

            {balance && (
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Balance:
                </Typography>
                <Typography variant="body1">
                  {parseFloat(balance).toFixed(4)} ETH
                </Typography>
              </Box>
            )}

            <Button
              variant="outlined"
              onClick={handleDisconnect}
              disabled={loading}
              title="This will clear the connection. To fully disconnect, use MetaMask extension."
            >
              Disconnect
            </Button>
          </Box>
        ) : (
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Connect your MetaMask wallet to automatically fill your wallet address and receive certificate NFTs.
            </Typography>
            
            <Button
              variant="contained"
              startIcon={<WalletIcon />}
              onClick={handleConnect}
              disabled={loading}
              sx={{ mt: 2 }}
            >
              {loading ? <CircularProgress size={20} /> : buttonText}
            </Button>
          </Box>
        )}

        {!network?.isSupported && isConnected && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Please switch to Sepolia testnet to use this application.
            <br />
            <Link
              component="button"
              onClick={handleSwitchNetwork}
              sx={{ textDecoration: 'none' }}
            >
              Click here to switch networks
            </Link>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

export default MetaMaskConnect;