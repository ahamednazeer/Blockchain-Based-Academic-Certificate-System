// Mock axios to prevent network calls
jest.mock('axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
  create: () => ({ get: jest.fn(), post: jest.fn() }),
}));
import axios from 'axios';

const mockedAxios = axios;

import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

// Mock the Verify component to avoid issues with useParams
jest.mock('./Verify', () => () => <div>Verify Component</div>);

describe('App Component', () => {
  beforeEach(() => {
    // Reset mocks
    mockedAxios.get.mockClear();
  });

  test('renders AdminDashboard on root path', () => {
    // Mock successful API responses
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes('dashboard')) {
        return Promise.resolve({ data: { issued: 10, revoked: 2, pending: 5 } });
      }
      if (url.includes('certificates')) {
        return Promise.resolve({ data: [] });
      }
      if (url.includes('transactions')) {
        return Promise.resolve({ data: [] });
      }
      return Promise.reject(new Error('Unknown URL'));
    });

    // Ensure URL is root for BrowserRouter
    window.history.pushState({}, '', '/');
    render(<App />);

    // Check if Admin Dashboard title is rendered
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });

  test('renders Verify component on /verify/:certId path', () => {
    // Set URL so App's BrowserRouter matches verify route
    window.history.pushState({}, '', '/verify/123');
    render(<App />);

    expect(screen.getByText('Verify Component')).toBeInTheDocument();
  });
});