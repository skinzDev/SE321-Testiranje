import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import HomePage from './HomePage';
import CheckoutPage from './CheckoutPage';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ToastContext } from '../context/ToastContext';

// ===== Mockovanje API servisnog sloja =====
// Umesto da mockujemo nativni fetch, mockujemo sam servisni modul (api.js).
// Time se testira ponašanje React komponente, a ne HTTP sloj.
const mockGetAll = vi.fn();
const mockGetFilters = vi.fn();
const mockNotificationCreate = vi.fn();
const mockOrderCreate = vi.fn();

vi.mock('../services/api', () => ({
  productApi: {
    getAll: (...args) => mockGetAll(...args),
    getFilters: (...args) => mockGetFilters(...args),
  },
  notificationApi: {
    create: (...args) => mockNotificationCreate(...args),
  },
  orderApi: {
    create: (...args) => mockOrderCreate(...args),
  },
}));

// ===== Testni podaci =====
const mockProducts = [
  { id: 1, name: 'Amortizer', brand: 'Monroe', category: 'Vesanje', carBrand: 'Audi', carModel: 'A4', price: 5000, stockQuantity: 10, imageUrl: null },
  { id: 2, name: 'Filter Ulja', brand: 'Bosch', category: 'Filteri', carBrand: 'BMW', carModel: '320d', price: 1200, stockQuantity: 0, imageUrl: null },
];

const mockFilterOptions = {
  categories: ['Vesanje', 'Filteri'],
  brands: ['Monroe', 'Bosch'],
  carBrands: ['Audi', 'BMW'],
};

// ===== Helper za renderovanje =====
describe('Testiranje Frontenda - HomePage i Poručivanje (Zadatak 4)', () => {
  let mockAddToCart;
  let mockToastSuccess;
  let mockToastError;
  let mockClearCart;

  beforeEach(() => {
    vi.clearAllMocks();

    mockAddToCart = vi.fn();
    mockToastSuccess = vi.fn();
    mockToastError = vi.fn();
    mockClearCart = vi.fn();

    // Podrazumevano ponašanje API mock-ova
    mockGetAll.mockResolvedValue(mockProducts);
    mockGetFilters.mockResolvedValue(mockFilterOptions);
    mockNotificationCreate.mockResolvedValue({ id: 1 });
    mockOrderCreate.mockResolvedValue({ id: 100, status: 'CREATED' });
  });

  const renderHomePage = () => {
    return render(
      <MemoryRouter>
        <AuthContext.Provider value={{ user: null, isEmployee: () => false, isAdmin: () => false }}>
          <CartContext.Provider value={{ addToCart: mockAddToCart, items: [], getTotal: () => 0, clearCart: mockClearCart }}>
            <ToastContext.Provider value={{ success: mockToastSuccess, error: mockToastError }}>
              <HomePage />
            </ToastContext.Provider>
          </CartContext.Provider>
        </AuthContext.Provider>
      </MemoryRouter>
    );
  };

  const renderCheckoutPage = () => {
    const mockItems = [{ product: mockProducts[0], quantity: 1 }];
    return render(
      <MemoryRouter initialEntries={['/checkout']}>
        <AuthContext.Provider value={{ user: null }}>
          <CartContext.Provider value={{ items: mockItems, getTotal: () => 5000, clearCart: mockClearCart }}>
            <ToastContext.Provider value={{ success: mockToastSuccess, error: mockToastError }}>
              <CheckoutPage />
            </ToastContext.Provider>
          </CartContext.Provider>
        </AuthContext.Provider>
      </MemoryRouter>
    );
  };

  // ===== TEST 1: Prikaz artikala nakon učitavanja =====
  it('1. prikaz svih artikala nakon uspešnog učitavanja', async () => {
    renderHomePage();

    // Proveravamo da se oba artikla prikazuju nakon asinhronog učitavanja
    await waitFor(() => {
      expect(screen.getByText('Amortizer')).toBeInTheDocument();
      expect(screen.getByText('Filter Ulja')).toBeInTheDocument();
    });

    // API je pozvan bez filtera
    expect(mockGetAll).toHaveBeenCalledWith({});
    expect(mockGetFilters).toHaveBeenCalled();
  });

  // ===== TEST 2: Filtriranje artikala =====
  it('2. filtriranje artikala prema proizvođaču vozila, modelu ili kategoriji dela', async () => {
    renderHomePage();
    await waitFor(() => expect(screen.getByText('Amortizer')).toBeInTheDocument());

    // Korisnik bira kategoriju iz filtera
    const categorySelect = screen.getByLabelText('Kategorija');
    fireEvent.change(categorySelect, { target: { value: 'Filteri' } });

    // Korisnik klikne "Pretraži"
    const searchButton = screen.getByText('Pretraži');
    fireEvent.click(searchButton);

    // API je pozvan sa odgovarajućim filterom
    await waitFor(() => {
      expect(mockGetAll).toHaveBeenCalledWith({ category: 'Filteri' });
    });
  });

  // ===== TEST 3: Dodavanje artikla u korpu =====
  it('3. dodavanje dostupnog artikla u korpu', async () => {
    renderHomePage();
    await waitFor(() => expect(screen.getByText('Amortizer')).toBeInTheDocument());

    // Klikćemo na "Dodaj u korpu" za Amortizer (koji je na stanju)
    const addButtons = screen.getAllByText('Dodaj u korpu');
    fireEvent.click(addButtons[0]);

    // Proveravamo da je addToCart pozvan sa ispravnim proizvodom
    expect(mockAddToCart).toHaveBeenCalledWith(mockProducts[0]);
    expect(mockToastSuccess).toHaveBeenCalledWith(expect.stringContaining('dodat u korpu'));
  });

  // ===== TEST 4 & 5: Artikal nije na stanju + "Obavesti me" =====
  it('4. & 5. onemogućavanje dugmeta i prikaz opcije "Obavesti me" kada artikal nije na stanju', async () => {
    renderHomePage();
    await waitFor(() => expect(screen.getByText('Filter Ulja')).toBeInTheDocument());

    // Za artikal koji NIJE na stanju, umesto "Dodaj u korpu" se prikazuje "Obavesti me"
    const notifyButton = screen.getByText('Obavesti me');
    expect(notifyButton).toBeInTheDocument();

    // Klikom se otvara modal za prijavu obaveštenja
    fireEvent.click(notifyButton);
    await waitFor(() => {
      expect(screen.getByText('Prijavi se')).toBeInTheDocument();
    });
  });

  // ===== TEST 6: API greška =====
  it('6. prikaz poruke o grešci kada Spring Boot API nije dostupan', async () => {
    // Simuliramo nedostupnost API-ja
    mockGetAll.mockRejectedValue(new Error('Network error'));

    renderHomePage();

    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith('Greška pri učitavanju artikala');
    });
  });

  // ===== TEST 7: Uspešno slanje porudžbine =====
  it('7. uspešno slanje porudžbine backend aplikaciji (HTTP POST simulacija)', async () => {
    renderCheckoutPage();

    // Popunjavanje forme za gost korisnika
    fireEvent.change(screen.getByLabelText('Ime i prezime *'), { target: { value: 'Petar Petrovic' } });
    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'petar@gmail.com' } });
    fireEvent.change(screen.getByLabelText('Adresa za dostavu *'), { target: { value: 'Glavna 5' } });

    // Submit forme
    const form = screen.getByText('Potvrdi porudžbinu').closest('form');
    await act(async () => {
      fireEvent.submit(form);
    });

    // Proveravamo da je orderApi.create pozvan sa ispravnim podacima
    await waitFor(() => {
      expect(mockOrderCreate).toHaveBeenCalledWith(expect.objectContaining({
        guestName: 'Petar Petrovic',
        guestEmail: 'petar@gmail.com',
        guestAddress: 'Glavna 5',
        paymentMethod: 'CASH_ON_DELIVERY',
        items: [{ productId: 1, quantity: 1 }],
      }));
      expect(mockToastSuccess).toHaveBeenCalledWith('Porudžbina je uspešno kreirana!');
      expect(mockClearCart).toHaveBeenCalled();
    });
  });
});
