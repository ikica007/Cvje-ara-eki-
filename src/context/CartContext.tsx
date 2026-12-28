import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CATEGORY_PRICES } from '../data/prices';
import { dodatoUKorpu } from '../utils/analytics';

// v2: stare korpe (prije promjene cijena dec 2026) se ne učitavaju
const CART_KEY = 'cvjecara_cart_v2';

// Cijenu svake stavke uvijek uzmi iz aktuelnog cjenovnika; stavke bez cijene izbaci
function osvjeziCijene(items: CartItem[]): CartItem[] {
  return items.flatMap((item) => {
    const rest = item.id?.startsWith(`${item.category}-`) ? item.id.slice(item.category.length + 1) : '';
    const m = rest.match(/^(\d+)(?:-|$)/);
    const price = m ? CATEGORY_PRICES[item.category]?.[Number(m[1])]?.price : undefined;
    return price && price > 0 ? [{ ...item, price }] : [];
  });
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

export interface CartItem extends Product {
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  // Očitaj korpu iz localStorage pri prvom učitavanju
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      // Poslije uspješnog plaćanja karticom kupac se vraća sa ?payment=success — korpa kreće prazna
      if (new URLSearchParams(window.location.search).get('payment') === 'success') {
        return [];
      }
      localStorage.removeItem('cvjecara_cart');
      const savedCart = localStorage.getItem(CART_KEY);
      return savedCart ? osvjeziCijene(JSON.parse(savedCart)) : [];
    } catch (error) {
      console.error('Error parsing cart from localStorage:', error);
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Sačuvaj korpu u localStorage svaki put kada se promijeni
  React.useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product) => {
    dodatoUKorpu(product);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
