
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  quantity: number;
};

type CartData = {
  canteenId: string;
  canteenName: string;
  items: CartItem[];
  canteenMessage: string;
  runnerMessage: string;
};

type AddItemResult = "added" | "different-canteen";

type CartContextType = {
  cart: CartData | null;
  itemCount: number;
  subtotal: number;
  addItem: (
    item: Omit<CartItem, "quantity">,
    canteenId: string,
    canteenName: string
  ) => AddItemResult;
  replaceCart: (
    item: Omit<CartItem, "quantity">,
    canteenId: string,
    canteenName: string
  ) => void;
  updateMessages: (
    canteenMessage: string,
    runnerMessage: string
  ) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  removeItem: (itemId: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "canteenhub-cart";

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cart, setCart] = useState<CartData | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved cart from browser storage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEY);

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart) as CartData;

        setCart({
          ...parsedCart,
          canteenMessage: parsedCart.canteenMessage ?? "",
          runnerMessage: parsedCart.runnerMessage ?? "",
        });
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save cart whenever it changes
  useEffect(() => {
    if (!isLoaded) return;

    if (cart) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [cart, isLoaded]);

  const addItem = useCallback(
    (
      item: Omit<CartItem, "quantity">,
      canteenId: string,
      canteenName: string
    ): AddItemResult => {
      if (cart && cart.canteenId !== canteenId) {
        return "different-canteen";
      }

      setCart((currentCart) => {
        if (!currentCart) {
          return {
            canteenId,
            canteenName,
            items: [{ ...item, quantity: 1 }],
            canteenMessage: "",
            runnerMessage: "",
          };
        }

        const existingItem = currentCart.items.find(
          (cartItem) => cartItem.id === item.id
        );

        if (existingItem) {
          return {
            ...currentCart,
            items: currentCart.items.map((cartItem) =>
              cartItem.id === item.id
                ? { ...cartItem, quantity: cartItem.quantity + 1 }
                : cartItem
            ),
          };
        }

        return {
          ...currentCart,
          items: [...currentCart.items, { ...item, quantity: 1 }],
        };
      });

      return "added";
    },
    [cart]
  );

  // Replace the existing cart with an item from another canteen
  const replaceCart = useCallback(
    (
      item: Omit<CartItem, "quantity">,
      canteenId: string,
      canteenName: string
    ) => {
      setCart({
        canteenId,
        canteenName,
        items: [{ ...item, quantity: 1 }],
        canteenMessage: "",
        runnerMessage: "",
      });
    },
    []
  );

  // Save customer messages
  const updateMessages = useCallback(
    (canteenMessage: string, runnerMessage: string) => {
      setCart((currentCart) => {
        if (!currentCart) return null;

        return {
          ...currentCart,
          canteenMessage,
          runnerMessage,
        };
      });
    },
    []
  );

  const updateQuantity = useCallback(
    (itemId: number, quantity: number) => {
      if (quantity < 1) return;

      setCart((currentCart) => {
        if (!currentCart) return null;

        return {
          ...currentCart,
          items: currentCart.items.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          ),
        };
      });
    },
    []
  );

  const removeItem = useCallback((itemId: number) => {
    setCart((currentCart) => {
      if (!currentCart) return null;

      const remainingItems = currentCart.items.filter(
        (item) => item.id !== itemId
      );

      if (remainingItems.length === 0) return null;

      return {
        ...currentCart,
        items: remainingItems,
      };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart(null);
  }, []);

  const itemCount = useMemo(
    () => cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0,
    [cart]
  );

  const subtotal = useMemo(
    () =>
      cart?.items.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      ) ?? 0,
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      itemCount,
      subtotal,
      addItem,
      replaceCart,
      updateMessages,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      cart,
      itemCount,
      subtotal,
      addItem,
      replaceCart,
      updateMessages,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside a CartProvider");
  }

  return context;
}
