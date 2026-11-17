import React from 'react';
import { configure, render, cleanup } from '@testing-library/react';
import { TypeFormField } from './TypeFormField';
import { typeforms } from '../__mocks__/typeforms';
import { sdk as mockSdk } from '../__mocks__/sdk';
import { expect, vi } from 'vitest';
import { beforeEach, describe, it } from 'node:test';

configure({
  testIdAttribute: 'data-test-id',
});

describe('TypeFormField', () => {
  beforeEach(() => {
    mockSdk.cma.appActionCall.createWithResult.mockResolvedValue({
      sys: { status: 'succeeded', result: { status: 200, body: typeforms } },
    });
  });
  
  it('should render successfully when the user is signed in', async () => {
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(() => 'some token'),
      },
      writable: true,
    });
    const component = render(<TypeFormField sdk={mockSdk} />);
    await component.findByText(/Choose a typeform/);
    expect(component.container).toMatchSnapshot();
  });

  it('should render the auth button when the user is not authenticated', async () => {
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(() => null),
      },
      writable: true,
    });
    const component = render(<TypeFormField sdk={mockSdk} />);
    await component.getByLabelText('typeform-auth');
    expect(component.container).toMatchSnapshot();
  });

  it('should render the error screen if something goes wrong', async () => {
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(() => 'token'),
      },
      writable: true,
    });

    mockSdk.cma.appActionCall.createWithResult.mockResolvedValue({
      sys: { status: 'succeeded', result: { status: 500, body: { message: 'Some error' } } },
    });

    const component = render(<TypeFormField sdk={mockSdk} />);
    await component.findByText(/^We could not fetch your typeforms/);
    expect(component.container).toMatchSnapshot();
  });
});
