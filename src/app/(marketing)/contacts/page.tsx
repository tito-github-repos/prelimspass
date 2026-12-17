'use client';


import React from 'react';
import './contacts.css';
import { useRouter } from 'next/navigation';

import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Stack,
  Typography,
} from '@mui/material';

import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

const ContactPage = () => {
 const router = useRouter();

  return (
    <Box className="contact-page">
      
        {/* TOP SECTION */}
        <Grid
          container
          spacing={6}
          alignItems="center"
          className="contact-top-section"
        >
          {/* LEFT CONTENT */}
          <Grid size = {{xs: 12, md: 6}}>
            <Box className="contact-left-content">
              <Typography variant="h3" className="contact-title">
                CONTACT US
              </Typography>

              <Box className="title-line" />

              <Typography className="contact-subtitle">
                We are here to help you prepare for UPSC Exams
              </Typography>

              <Typography className="contact-description">
                Have questions or need guidance? Our team is ready to provide
                expert mentorship, preparation strategy, and personalized
                support to help you succeed in the UPSC Civil Services Examination
                with confidence.
              </Typography>

              {/* FEATURES */}
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                className="feature-stack"
              >
                <Card className="feature-card">
                  <CardContent>
                    <SupportAgentIcon className="feature-icon" />

                    <Typography className="feature-title">
                      Expert Guidance
                    </Typography>

                    <Typography className="feature-text">
                      Personalized UPSC mentorship
                    </Typography>
                  </CardContent>
                </Card>

                <Card className="feature-card">
                  <CardContent>
                    <LocationOnIcon className="feature-icon" />

                    <Typography className="feature-title">
                      Strategy Support
                    </Typography>

                    <Typography className="feature-text">
                      Smart preparation planning
                    </Typography>
                  </CardContent>
                </Card>
              </Stack>

              {/* BUTTON */}
              <Button
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                className="journey-btn"
               onClick={() => router.push('/login')}
              >
                Start Your UPSC Journey
              </Button>
            </Box>
          </Grid>

          {/* RIGHT IMAGE */}
          <Grid size = {{xs: 12, md: 6}}>
            <Box className="contact-image-wrapper">
              <img
                src="/Images/contact-us.png"
                alt="Contact Us"
                className="contact-image"
              />
            </Box>
          </Grid>
        </Grid>

        {/* BOTTOM SECTION */}
        <Grid container spacing={4}>
          {/* MAP */}
          <Grid size = {{xs: 12, md: 6}}>
            <Card className="map-card">
              <iframe
                title="office-location"
                src="https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d3887.111917626962!2d80.17557677367259!3d13.02854436363032!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1sB4%2C%20Lumiers%20Enclave%2C%20%235%2F1092%2C%20Giri%20Nagar%20Main%20Road%2C%20Ramapuram%2C%20Chennai%20-%20600089!5e0!3m2!1sen!2sin!4v1797505762623!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </Card>
          </Grid>

          {/* CONTACT INFO */}  
          <Grid size = {{xs: 12, md: 6}}>
            <Card className="info-card">
              <Typography className="info-title">
                Contact Information
              </Typography>

              <Stack spacing={4}>
                {/* Payment */}
                {/* <Box className="info-item">
                  <PhoneIcon className="info-icon" />

                  <Box>
                    <Typography className="info-heading">
                      Payment (GPay)
                    </Typography>

                    <Typography className="info-text">
                      +91 9499953257
                    </Typography>
                  </Box>
                </Box> */}

                {/* Enquiry */}
                <Box className="info-item">
                  <SupportAgentIcon className="info-icon" />

                  <Box>
                    <Typography className="info-heading">
                      For Enquiry (WhatsApp)
                    </Typography>

                    <Typography className="info-text">
                      <a
                        href="https://wa.me/919499953257"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Chat on WhatsApp with +91 9499953257"
                        style={{ color: "inherit", textDecoration: "underline" }}
                      >
                        +91 9499953257
                      </a>
                      {" , "}
                      <a
                        href="https://wa.me/919344271134"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Chat on WhatsApp with +91 9344271134"
                        style={{ color: "inherit", textDecoration: "underline" }}
                      >
                        +91 9344271134
                      </a>
                    </Typography>
                  </Box>
                </Box>

                {/* Email */}
                <Box className="info-item">
                  <EmailIcon className="info-icon" />

                  <Box>
                    <Typography className="info-heading">
                      Email
                    </Typography>

                    <Typography className="info-text">
                      <a
                        href="mailto:prelimspass@gmail.com"
                        style={{ color: "inherit", textDecoration: "underline" }}
                      >
                        prelimspass@gmail.com
                      </a>
                    </Typography>
                  </Box>
                </Box>

                {/* Location */}
                <Box className="info-item">
                  <LocationOnIcon className="info-icon" />

                  <Box>
                    <Typography className="info-heading">
                      Chennai Office
                    </Typography>

                    <Typography className="info-text">
                      B4, Lumiers Enclave,
                      <br />
                      #5/1092, Giri Nagar Main Road,
                      <br />
                      Ramapuram, Chennai - 600089
                    </Typography>
                  </Box>
                </Box>

                {/* Timing */}
<Box className="info-item">
  <AccessTimeIcon className="info-icon" />

  <Box>
    <Typography className="info-heading">
      Timing
    </Typography>

    <Typography className="info-text">
      Mon – Fri | 9:00 AM – 6:00 PM
    </Typography>
  </Box>
</Box>
              </Stack>
            </Card>
          </Grid>
        </Grid>
     
    </Box>
  );
};

export default ContactPage;