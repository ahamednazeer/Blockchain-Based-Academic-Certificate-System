// Mock axios (inline factory so Jest doesn't import ESM axios)
jest.mock('axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
  create: () => ({ get: jest.fn(), post: jest.fn() }),
}));
import axios from 'axios';

const mockedAxios = axios;

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Verify from './Verify';

// Mock useParams
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => ({ certId: '123' }),
}));

describe('Verify Component', () => {
  beforeEach(() => {
    mockedAxios.get.mockClear();
  });

  test('displays loading initially', () => {
    render(
      <BrowserRouter>
        <Verify />
      </BrowserRouter>
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('displays certificate data when loaded successfully', async () => {
    const mockCertData = {
      is_valid: true,
      student_name: 'John Doe',
      degree: 'Bachelor of Science',
      year: '2023',
      status: 'Issued',
      ipfs_hash: 'QmExampleHash',
      qr_code: 'base64encodedimage',
    };

    // Align with backend shape: { certificate: {...} }
    mockedAxios.get.mockResolvedValue({ data: { certificate: mockCertData } });

    render(
      <BrowserRouter>
        <Verify />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Certificate Verification')).toBeInTheDocument();
    });

    const hasText = (t) => (_content, el) => el && el.textContent && el.textContent.replace(/\s+/g, ' ').trim() === t;
    expect(screen.getByText(hasText('Valid: Yes'))).toBeInTheDocument();
    expect(screen.getByText(hasText('Student: John Doe'))).toBeInTheDocument();
    expect(screen.getByText(hasText('Degree: Bachelor of Science'))).toBeInTheDocument();
    expect(screen.getByText(hasText('Year: 2023'))).toBeInTheDocument();
    expect(screen.getByText(hasText('Status: Issued'))).toBeInTheDocument();
    expect(screen.getByText(hasText('IPFS Hash: QmExampleHash'))).toBeInTheDocument();
  });

  test('displays error message when certificate not found', async () => {
    mockedAxios.get.mockRejectedValue(new Error('Not found'));

    render(
      <BrowserRouter>
        <Verify />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Certificate not found.')).toBeInTheDocument();
    });
  });
});