import { render, screen, waitFor } from '@testing-library/react';
import Home from './Home';
import { BASE_URL } from '../../config/apiConfig';

global.fetch = jest.fn(() =>
Promise.resolve({
    json: () => Promise.resolve({
         message: `${BASE_URL}/invoice_in_pipeline`
    })
})
);

test('render API data', async() =>{
    render(<Home />);
    await waitFor(() =>{  expect(screen.getByText(`${BASE_URL}/invoice_in_pipeline`)).toBeInTheDocument();
});
});