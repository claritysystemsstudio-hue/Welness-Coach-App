import React from 'react';
import { render, screen } from '@testing-library/react-native';
import App from '../App';

jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');

describe('Navigation tabs', () => {
  it('renders all bottom tabs', async () => {
    render(<App />);
    expect(await screen.findByLabelText('Home, tab')).toBeTruthy();
    expect(await screen.findByLabelText('Plans, tab')).toBeTruthy();
    expect(await screen.findByLabelText('Profile, tab')).toBeTruthy();
    expect(await screen.findByLabelText('Settings, tab')).toBeTruthy();
  });
});
