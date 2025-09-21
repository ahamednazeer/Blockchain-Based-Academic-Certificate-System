import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  Avatar,
  alpha,
  Fade,
  Slide
} from '@mui/material';
import {
  AdminPanelSettings,
  School,
  VerifiedUser,
  QrCodeScanner,
  Security,
  Business,
  TrendingUp,
  Speed,
  Shield,
  Public,
  CheckCircle,
  ArrowForward,
  Star
} from '@mui/icons-material';

function LandingPage() {
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  const userTypes = [
    {
      title: 'Administrator',
      description: 'Issue, manage, and revoke academic certificates with full control',
      icon: <AdminPanelSettings sx={{ fontSize: 56 }} />,
      features: ['Issue Certificates', 'Bulk Upload', 'Revoke Certificates', 'User Management', 'Analytics Dashboard'],
      path: '/login',
      buttonText: 'Admin Portal',
      gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)',
      color: '#6366f1',
      stats: '500+ Certificates Issued'
    },
    {
      title: 'Student',
      description: 'Access, download, and share your verified academic credentials',
      icon: <School sx={{ fontSize: 56 }} />,
      features: ['View Certificates', 'Download PDF', 'Share Credentials', 'Blockchain Proof', 'Profile Management'],
      path: '/student/login',
      buttonText: 'Student Portal',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 50%, #0e7490 100%)',
      color: '#06b6d4',
      stats: '1000+ Students Registered'
    },
    {
      title: 'Employer/Verifier',
      description: 'Instantly verify the authenticity of any academic certificate',
      icon: <VerifiedUser sx={{ fontSize: 56 }} />,
      features: ['Instant Verification', 'QR Code Scanning', 'Student Lookup', 'Revocation Check', 'Bulk Verification'],
      path: '/employer/verify',
      buttonText: 'Start Verification',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #f97316 50%, #ea580c 100%)',
      color: '#f59e0b',
      stats: '2000+ Verifications Done'
    }
  ];

  const features = [
    {
      icon: <Security sx={{ fontSize: 48 }} />,
      title: 'Blockchain Security',
      description: 'Immutable records stored on Ethereum blockchain ensure certificates cannot be forged or tampered with.',
      color: '#6366f1'
    },
    {
      icon: <Speed sx={{ fontSize: 48 }} />,
      title: 'Instant Verification',
      description: 'Verify any certificate in seconds using QR codes, certificate IDs, or student wallet addresses.',
      color: '#06b6d4'
    },
    {
      icon: <Public sx={{ fontSize: 48 }} />,
      title: 'Global Access',
      description: 'Access your certificates from anywhere in the world. No geographical restrictions or limitations.',
      color: '#f59e0b'
    },
    {
      icon: <Shield sx={{ fontSize: 48 }} />,
      title: 'Privacy Protected',
      description: 'Your personal data is encrypted and protected. Only authorized parties can access certificate details.',
      color: '#10b981'
    }
  ];

  const stats = [
    { number: '2,500+', label: 'Certificates Issued', icon: <CheckCircle /> },
    { number: '1,200+', label: 'Students Registered', icon: <School /> },
    { number: '500+', label: 'Institutions', icon: <Business /> },
    { number: '99.9%', label: 'Uptime', icon: <TrendingUp /> }
  ];

  return (
    <Box sx={{ overflow: 'hidden' }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1e293b 0%, #334155 25%, #475569 50%, #64748b 75%, #94a3b8 100%)',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          px: { xs: 2, sm: 3 },
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="1"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(45deg, rgba(99, 102, 241, 0.1) 0%, rgba(6, 182, 212, 0.1) 50%, rgba(245, 158, 11, 0.1) 100%)',
          }
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Fade in={loaded} timeout={1000}>
            <Box textAlign="center" sx={{ color: 'white', py: { xs: 4, md: 8 } }}>
              <Typography 
                variant="h1" 
                component="h1" 
                gutterBottom 
                sx={{ 
                  fontWeight: 800,
                  fontSize: { xs: '2.2rem', sm: '3rem', md: '4rem', lg: '4.5rem' },
                  mb: { xs: 2, md: 4 },
                  textShadow: '0 4px 20px rgba(0,0,0,0.3)',
                  lineHeight: { xs: 1.2, md: 1.1 }
                }}
              >
                Academic Certificates
                <br />
                <Box component="span" sx={{ color: '#fbbf24' }}>
                  Reimagined
                </Box>
              </Typography>
              
              <Typography 
                variant="h4" 
                sx={{ 
                  mb: { xs: 4, md: 6 }, 
                  fontWeight: 300,
                  fontSize: { xs: '1.1rem', sm: '1.3rem', md: '1.5rem' },
                  opacity: 0.9,
                  maxWidth: { xs: '100%', sm: '600px', md: '800px' },
                  mx: 'auto',
                  lineHeight: { xs: 1.4, md: 1.5 },
                  px: { xs: 1, sm: 2 }
                }}
              >
                Secure, transparent, and instantly verifiable academic credentials powered by blockchain technology
              </Typography>

              <Box sx={{ 
                mb: { xs: 5, md: 8 },
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'center',
                alignItems: 'center',
                gap: { xs: 2, sm: 3 }
              }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/employer/verify')}
                  sx={{
                    background: 'linear-gradient(45deg, #f59e0b 30%, #f97316 90%)',
                    color: 'white',
                    px: { xs: 4, md: 5 },
                    py: { xs: 1.5, md: 2 },
                    fontSize: { xs: '1rem', md: '1.1rem' },
                    fontWeight: 600,
                    borderRadius: 3,
                    boxShadow: '0 8px 32px rgba(245, 158, 11, 0.3)',
                    minWidth: { xs: '200px', sm: 'auto' },
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 12px 40px rgba(245, 158, 11, 0.4)',
                    }
                  }}
                >
                  Verify Certificate
                </Button>
                
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate('/login')}
                  sx={{
                    borderColor: 'white',
                    color: 'white',
                    px: { xs: 4, md: 5 },
                    py: { xs: 1.5, md: 2 },
                    fontSize: { xs: '1rem', md: '1.1rem' },
                    fontWeight: 600,
                    borderRadius: 3,
                    borderWidth: 2,
                    minWidth: { xs: '200px', sm: 'auto' },
                    '&:hover': {
                      borderColor: 'white',
                      backgroundColor: alpha('#ffffff', 0.1),
                      transform: 'translateY(-2px)',
                    }
                  }}
                >
                  Get Started
                </Button>
              </Box>

              <Box 
                display="flex" 
                justifyContent="center" 
                alignItems="center"
                gap={{ xs: 1.5, sm: 2 }} 
                flexWrap="wrap"
                sx={{ px: { xs: 1, sm: 0 } }}
              >
                <Chip 
                  icon={<Security sx={{ color: 'white !important' }} />} 
                  label="Blockchain Secured" 
                  sx={{ 
                    backgroundColor: alpha('#ffffff', 0.2),
                    color: 'white',
                    fontWeight: 600,
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    height: { xs: 28, sm: 32 },
                    '& .MuiChip-icon': { color: 'white' }
                  }} 
                />
                <Chip 
                  icon={<QrCodeScanner sx={{ color: 'white !important' }} />} 
                  label="QR Code Verification" 
                  sx={{ 
                    backgroundColor: alpha('#ffffff', 0.2),
                    color: 'white',
                    fontWeight: 600,
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    height: { xs: 28, sm: 32 },
                    '& .MuiChip-icon': { color: 'white' }
                  }} 
                />
                <Chip 
                  icon={<Business sx={{ color: 'white !important' }} />} 
                  label="Institution Ready" 
                  sx={{ 
                    backgroundColor: alpha('#ffffff', 0.2),
                    color: 'white',
                    fontWeight: 600,
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    height: { xs: 28, sm: 32 },
                    '& .MuiChip-icon': { color: 'white' }
                  }} 
                />
              </Box>
            </Box>
          </Fade>
        </Container>
      </Box>

      {/* Stats Section */}
      <Box sx={{ py: { xs: 6, md: 10 }, backgroundColor: '#f8fafc' }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 3, md: 4 }} justifyContent="center">
            {stats.map((stat, index) => (
              <Grid item xs={6} sm={3} key={index}>
                <Slide in={loaded} direction="up" timeout={1000 + index * 200}>
                  <Box 
                    textAlign="center" 
                    sx={{ 
                      py: { xs: 2, md: 3 },
                      px: { xs: 1, md: 2 }
                    }}
                  >
                    <Avatar
                      sx={{
                        width: { xs: 56, md: 72 },
                        height: { xs: 56, md: 72 },
                        mx: 'auto',
                        mb: { xs: 1.5, md: 2 },
                        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                        boxShadow: '0 8px 32px rgba(99, 102, 241, 0.2)',
                      }}
                    >
                      {stat.icon}
                    </Avatar>
                    <Typography 
                      variant="h3" 
                      sx={{ 
                        fontWeight: 800, 
                        color: '#1a202c', 
                        mb: { xs: 0.5, md: 1 },
                        fontSize: { xs: '1.8rem', sm: '2.2rem', md: '2.5rem' }
                      }}
                    >
                      {stat.number}
                    </Typography>
                    <Typography 
                      variant="body1" 
                      color="text.secondary" 
                      sx={{ 
                        fontWeight: 500,
                        fontSize: { xs: '0.9rem', md: '1rem' },
                        lineHeight: 1.4
                      }}
                    >
                      {stat.label}
                    </Typography>
                  </Box>
                </Slide>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* User Types Section */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 }, px: { xs: 2, sm: 3 } }}>
        <Box textAlign="center" sx={{ mb: { xs: 6, md: 10 } }}>
          <Typography 
            variant="h2" 
            component="h2" 
            gutterBottom 
            sx={{ 
              fontWeight: 700, 
              color: '#1a202c',
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
              mb: { xs: 2, md: 3 }
            }}
          >
            Choose Your Portal
          </Typography>
          <Typography 
            variant="h5" 
            color="text.secondary" 
            sx={{ 
              maxWidth: { xs: '100%', sm: '500px', md: '600px' }, 
              mx: 'auto',
              fontSize: { xs: '1.1rem', sm: '1.2rem', md: '1.25rem' },
              lineHeight: 1.5,
              px: { xs: 1, sm: 0 }
            }}
          >
            Access the platform based on your role and start managing or verifying certificates
          </Typography>
        </Box>

        <Grid container spacing={{ xs: 3, md: 4 }} justifyContent="center">
          {userTypes.map((userType, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Slide in={loaded} direction="up" timeout={1200 + index * 200}>
                <Card 
                  sx={{ 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column',
                    borderRadius: 4,
                    overflow: 'hidden',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    border: '1px solid',
                    borderColor: alpha(userType.color, 0.1),
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: `0 20px 40px ${alpha(userType.color, 0.2)}`,
                      borderColor: alpha(userType.color, 0.3),
                    }
                  }}
                >
                  <Box
                    sx={{
                      background: userType.gradient,
                      p: { xs: 2.5, md: 3 },
                      textAlign: 'center',
                      color: 'white'
                    }}
                  >
                    <Avatar
                      sx={{
                        width: { xs: 70, md: 80 },
                        height: { xs: 70, md: 80 },
                        mx: 'auto',
                        mb: { xs: 1.5, md: 2 },
                        backgroundColor: alpha('#ffffff', 0.2),
                        color: 'white',
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                      }}
                    >
                      {userType.icon}
                    </Avatar>
                    <Typography 
                      variant="h4" 
                      component="h3" 
                      gutterBottom 
                      sx={{ 
                        fontWeight: 700,
                        fontSize: { xs: '1.3rem', md: '1.5rem' },
                        mb: { xs: 1, md: 1.5 }
                      }}
                    >
                      {userType.title}
                    </Typography>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        opacity: 0.9, 
                        mb: { xs: 1.5, md: 2 },
                        fontSize: { xs: '0.9rem', md: '1rem' },
                        lineHeight: 1.5,
                        px: { xs: 0.5, md: 0 }
                      }}
                    >
                      {userType.description}
                    </Typography>
                    <Chip
                      icon={<Star />}
                      label={userType.stats}
                      sx={{
                        backgroundColor: alpha('#ffffff', 0.2),
                        color: 'white',
                        fontWeight: 600,
                        fontSize: { xs: '0.8rem', md: '0.875rem' },
                        height: { xs: 28, md: 32 }
                      }}
                    />
                  </Box>
                  
                  <CardContent sx={{ flexGrow: 1, p: { xs: 2.5, md: 3 } }}>
                    <Box>
                      {userType.features.map((feature, featureIndex) => (
                        <Box 
                          key={featureIndex} 
                          sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            mb: { xs: 1.2, md: 1.5 }
                          }}
                        >
                          <CheckCircle 
                            sx={{ 
                              color: userType.color, 
                              mr: { xs: 1, md: 1.5 }, 
                              fontSize: { xs: 18, md: 20 },
                              flexShrink: 0
                            }} 
                          />
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontWeight: 500,
                              fontSize: { xs: '0.85rem', md: '0.9rem' },
                              lineHeight: 1.4
                            }}
                          >
                            {feature}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                  
                  <CardActions sx={{ p: { xs: 2.5, md: 3 }, pt: 0 }}>
                    <Button
                      variant="contained"
                      fullWidth
                      size="large"
                      onClick={() => navigate(userType.path)}
                      sx={{
                        background: userType.gradient,
                        py: { xs: 1.2, md: 1.5 },
                        fontSize: { xs: '0.95rem', md: '1rem' },
                        fontWeight: 600,
                        borderRadius: 2,
                        textTransform: 'none',
                        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
                        '&:hover': {
                          background: userType.gradient,
                          filter: 'brightness(1.1)',
                          transform: 'translateY(-1px)',
                          boxShadow: '0 6px 20px rgba(0, 0, 0, 0.15)',
                        }
                      }}
                    >
                      {userType.buttonText}
                    </Button>
                  </CardActions>
                </Card>
              </Slide>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Features Section */}
      <Box sx={{ py: { xs: 8, md: 12 }, backgroundColor: '#f8fafc' }}>
        <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3 } }}>
          <Box textAlign="center" sx={{ mb: { xs: 6, md: 10 } }}>
            <Typography 
              variant="h2" 
              component="h2" 
              gutterBottom 
              sx={{ 
                fontWeight: 700, 
                color: '#1a202c',
                fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                mb: { xs: 2, md: 3 }
              }}
            >
              Why Choose Our Platform?
            </Typography>
            <Typography 
              variant="h5" 
              color="text.secondary" 
              sx={{ 
                maxWidth: { xs: '100%', sm: '500px', md: '600px' }, 
                mx: 'auto',
                fontSize: { xs: '1.1rem', sm: '1.2rem', md: '1.25rem' },
                lineHeight: 1.5,
                px: { xs: 1, sm: 0 }
              }}
            >
              Built with cutting-edge technology to ensure security, reliability, and ease of use
            </Typography>
          </Box>

          <Grid container spacing={{ xs: 3, md: 4 }} justifyContent="center">
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} key={index}>
                <Slide in={loaded} direction="up" timeout={1400 + index * 200}>
                  <Card
                    sx={{
                      p: { xs: 3, md: 4 },
                      height: '100%',
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: alpha(feature.color, 0.1),
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                      '&:hover': {
                        borderColor: alpha(feature.color, 0.3),
                        boxShadow: `0 8px 32px ${alpha(feature.color, 0.15)}`,
                        transform: 'translateY(-4px)',
                      }
                    }}
                  >
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'flex-start',
                      flexDirection: { xs: 'column', sm: 'row' },
                      textAlign: { xs: 'center', sm: 'left' }
                    }}>
                      <Avatar
                        sx={{
                          width: { xs: 56, md: 64 },
                          height: { xs: 56, md: 64 },
                          mr: { xs: 0, sm: 3 },
                          mb: { xs: 2, sm: 0 },
                          mx: { xs: 'auto', sm: 0 },
                          backgroundColor: alpha(feature.color, 0.1),
                          color: feature.color,
                          boxShadow: `0 8px 32px ${alpha(feature.color, 0.2)}`,
                        }}
                      >
                        {feature.icon}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography 
                          variant="h5" 
                          gutterBottom 
                          sx={{ 
                            fontWeight: 600, 
                            color: '#1a202c',
                            fontSize: { xs: '1.2rem', md: '1.3rem' },
                            mb: { xs: 1, md: 1.5 }
                          }}
                        >
                          {feature.title}
                        </Typography>
                        <Typography 
                          variant="body1" 
                          color="text.secondary" 
                          sx={{ 
                            lineHeight: 1.7,
                            fontSize: { xs: '0.95rem', md: '1rem' }
                          }}
                        >
                          {feature.description}
                        </Typography>
                      </Box>
                    </Box>
                  </Card>
                </Slide>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          py: { xs: 8, md: 12 },
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
          color: 'white',
          textAlign: 'center',
          px: { xs: 2, sm: 3 }
        }}
      >
        <Container maxWidth="md">
          <Typography 
            variant="h2" 
            gutterBottom 
            sx={{ 
              fontWeight: 700, 
              mb: { xs: 2, md: 4 },
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' }
            }}
          >
            Ready to Get Started?
          </Typography>
          <Typography 
            variant="h5" 
            sx={{ 
              mb: { xs: 4, md: 6 }, 
              opacity: 0.9, 
              fontWeight: 300,
              fontSize: { xs: '1.1rem', sm: '1.2rem', md: '1.25rem' },
              lineHeight: 1.5,
              maxWidth: { xs: '100%', sm: '500px' },
              mx: 'auto',
              px: { xs: 1, sm: 0 }
            }}
          >
            Join thousands of institutions and students who trust our platform for secure certificate management
          </Typography>
          <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'center',
            alignItems: 'center',
            gap: { xs: 2, sm: 3 }
          }}>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/employer/verify')}
              sx={{
                background: 'linear-gradient(45deg, #f59e0b 30%, #f97316 90%)',
                color: 'white',
                px: { xs: 4, md: 6 },
                py: { xs: 1.5, md: 2 },
                fontSize: { xs: '1.1rem', md: '1.2rem' },
                fontWeight: 600,
                borderRadius: 3,
                minWidth: { xs: '220px', sm: 'auto' },
                boxShadow: '0 8px 32px rgba(245, 158, 11, 0.3)',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 12px 40px rgba(245, 158, 11, 0.4)',
                }
              }}
            >
              Verify a Certificate
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/login')}
              sx={{
                borderColor: 'white',
                color: 'white',
                px: { xs: 4, md: 6 },
                py: { xs: 1.5, md: 2 },
                fontSize: { xs: '1.1rem', md: '1.2rem' },
                fontWeight: 600,
                borderRadius: 3,
                borderWidth: 2,
                minWidth: { xs: '220px', sm: 'auto' },
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: alpha('#ffffff', 0.1),
                  transform: 'translateY(-2px)',
                }
              }}
            >
              Admin Login
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}

export default LandingPage;