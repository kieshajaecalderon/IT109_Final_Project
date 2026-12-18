
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiRequest } from "@/lib/api/client";

export type CartItem = {
  // Menu item ID.
  id: number;

  // Backend cart-line ID.
  cartItemId?: number;

  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  quantity: number;
};

type CartData = {
  cartId?: number;
  canteenId: string;
  canteenName: string;
  items: CartItem[];
  canteenMessage: string;
  runnerMessage: string;
};

type AddItemResult = "added" | "different-canteen";

type ApiCartItem = {
  id: number;
  menu_item_id: number;
  name: string | null;
  image_url: string | null;
  quantity: number;
  unit_price_centavos: number;
  subtotal_centavos: number;
};

type ApiCart = {
  id: number;
  canteen: {
    id: number | string;
    name: string;
  };
  items: ApiCartItem[];
};

type CartResponse = {
  message: string;
  data: ApiCart[];
};

type CartContextType = {
  cart: CartData | null;
  itemCount: number;
  subtotal: number;
  isSyncing: boolean;
  cartError: string;
  clearCartError: () => void;
  retryCartSync: () => void;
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

function mapApiCart(apiCart: ApiCart): CartData {
  return {
    cartId: apiCart.id,
    canteenId: String(apiCart.canteen.id),
    canteenName: apiCart.canteen.name,
    items: apiCart.items.map((item) => ({
      id: item.menu_item_id,
      cartItemId: item.id,
      name: item.name ?? "Menu Item",
      description: "",
      price: item.unit_price_centavos / 100,
      category: "Menu Item",
      image: item.image_url ?? "",
      quantity: item.quantity,
    })),
    canteenMessage: "",
    runnerMessage: "",
  };
}

async function getServerCarts(token: string): Promise<ApiCart[]> {
  const response = await apiRequest<CartResponse>("/carts", { token });
  return response.data ?? [];
}

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token, isLoading: authLoading } = useAuth();

  const [cart, setCart] = useState<CartData | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [cartError, setCartError] = useState("");
  const [syncAttempt, setSyncAttempt] = useState(0);

  // Keep the latest cart available to asynchronous synchronization.
  const cartRef = useRef(cart);
  cartRef.current = cart;

  // Prevent repeated synchronization for the same authenticated session.
  const lastSuccessfulSyncToken = useRef<string | null>(null);

  // Load the saved guest cart.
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

  // Save the cart locally.
  useEffect(() => {
    if (!isLoaded) return;

    if (cart) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [cart, isLoaded]);


  // Synchronize the authenticated customer's cart.
  useEffect(() => {
    if (!isLoaded || authLoading) return;

    if (!token) {
      lastSuccessfulSyncToken.current = null;
      return;
    }

    const authToken = token;

    if (lastSuccessfulSyncToken.current === authToken) return;

    let cancelled = false;

    async function synchronizeCart() {
      setIsSyncing(true);
      setCartError("");

      try {
        const serverCarts = await getServerCarts(authToken);

        if (cancelled) return;

        const guestCart = cartRef.current;

        // Never automatically transfer or replace a guest cart.
        if (guestCart) {
          setCartError(
            serverCarts.length > 0
              ? "Your guest cart is preserved on this device. Your account also has a saved cart. Automatic merging is not supported yet."
              : "Your guest cart is preserved on this device and has not yet been transferred to your account."
          );

          lastSuccessfulSyncToken.current = authToken;
          return;
        }

        // Load an account cart only when there is no guest cart to preserve.
        if (serverCarts.length > 0) {
          setCart(mapApiCart(serverCarts[0]));
        } else {
          setCart(null);
        }

        lastSuccessfulSyncToken.current = authToken;
      } catch (error) {
        if (!cancelled) {
          setCartError(
            error instanceof Error
              ? error.message
              : "Unable to synchronize your cart. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setIsSyncing(false);
        }
      }
    }

    void synchronizeCart();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, authLoading, token, syncAttempt]);


  // Refresh the active cart from Laravel while preserving existing images.
  const refreshServerCart = useCallback(
  async (preferredCanteenId: string) => {
    if (!token) return;

    const authToken = token;
    const serverCarts = await getServerCarts(authToken);

    const matchingCart = serverCarts.find(
      (serverCart) =>
        String(serverCart.canteen.id) === preferredCanteenId
    );

    if (!matchingCart) {
      setCart(null);
      return;
    }

    const refreshedCart = mapApiCart(matchingCart);

    setCart((currentCart) => {
      const previousItems = currentCart?.items ?? [];

      return {
        ...refreshedCart,
        items: refreshedCart.items.map((serverItem) => {
          const existingItem = previousItems.find(
            (previousItem) =>
              previousItem.id === serverItem.id
          );

          return {
            ...serverItem,
            image:
              serverItem.image?.trim() ||
              existingItem?.image?.trim() ||
              "",
          };
        }),
        canteenMessage:
          currentCart?.canteenMessage ?? "",
        runnerMessage:
          currentCart?.runnerMessage ?? "",
      };
    });
  },
  [token]
);
  // Add a menu item.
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
                ? {
                    ...cartItem,
                    quantity: cartItem.quantity + 1,
                  }
                : cartItem
            ),
          };
        }

        return {
          ...currentCart,
          items: [...currentCart.items, { ...item, quantity: 1 }],
        };
      });

      if (token) {
        const authToken = token;

        void (async () => {
          setCartError("");

          try {
            await apiRequest(`/carts/${canteenId}/items`, {
              method: "POST",
              token: authToken,
              body: JSON.stringify({
                menu_item_id: item.id,
                quantity: 1,
              }),
            });

            await refreshServerCart(canteenId);
          } catch (error) {
            setCartError(
              error instanceof Error
                ? error.message
                : "Unable to add this item to your account cart."
            );
          }
        })();
      }

      return "added";
    },
    [cart, token, refreshServerCart]
  );

  // Replace the cart with an item from another canteen.
  const replaceCart = useCallback(
    (
      item: Omit<CartItem, "quantity">,
      canteenId: string,
      canteenName: string
    ) => {
      const previousCart = cart;

      setCart({
        canteenId,
        canteenName,
      items: [{ ...item, quantity: 1 }],
        canteenMessage: "",
        runnerMessage: "",
      });

      if (token) {
        const authToken = token;

        void (async () => {
          setCartError("");

          try {
            if (previousCart?.cartId) {
              await apiRequest(`/carts/${previousCart.cartId}`, {
                method: "DELETE",
                token: authToken,
              });
            }

            await apiRequest(`/carts/${canteenId}/items`, {
              method: "POST",
              token: authToken,
              body: JSON.stringify({
                menu_item_id: item.id,
                quantity: 1,
              }),
            });

            await refreshServerCart(canteenId);
          } catch (error) {
            setCartError(
              error instanceof Error
                ? error.message
                : "Unable to replace your cart on the server."
            );
          }
        })();
      }
    },
    [cart, token, refreshServerCart]
  );

  // Save customer messages locally.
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

  // Update an item's quantity.
  const updateQuantity = useCallback(
    (itemId: number, quantity: number) => {
      if (quantity < 1) return;

      const currentItem = cart?.items.find(
        (item) => item.id === itemId
      );

      if (!currentItem) return;

      setCart((currentCart) => {
        if (!currentCart) return null;

        return {
          ...currentCart,
          items: currentCart.items.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          ),
        };
      });

      if (token && cart?.cartId && currentItem.cartItemId) {
        const authToken = token;
        const currentCartId = cart.cartId;
        const currentCanteenId = cart.canteenId;
        const cartLineId = currentItem.cartItemId;

        void (async () => {
          setCartError("");

          try {
            await apiRequest(
              `/carts/${currentCartId}/items/${cartLineId}`,
              {
                method: "PATCH",
                token: authToken,
                body: JSON.stringify({ quantity }),
              }
            );

            await refreshServerCart(currentCanteenId);
          } catch (error) {
            setCartError(
              error instanceof Error
                ? error.message
                : "Unable to update the item quantity."
            );
          }
        })();
      }
    },
    [cart, token, refreshServerCart]
  );

  // Remove an item.
  const removeItem = useCallback(
    (itemId: number) => {
      const currentItem = cart?.items.find(
        (item) => item.id === itemId
      );

      if (!currentItem || !cart) return;

      const currentCart = cart;

      setCart((existingCart) => {
        if (!existingCart) return null;

        const remainingItems = existingCart.items.filter(
          (item) => item.id !== itemId
        );

        if (remainingItems.length === 0) return null;

        return {
          ...existingCart,
          items: remainingItems,
        };
      });

      if (
        token &&
        currentCart.cartId &&
        currentItem.cartItemId
      ) {
        const authToken = token;

        void (async () => {
          setCartError("");

          try {
            await apiRequest(
              `/carts/${currentCart.cartId}/items/${currentItem.cartItemId}`,
              {
                method: "DELETE",
                token: authToken,
              }
            );

            await refreshServerCart(currentCart.canteenId);
          } catch (error) {
            setCartError(
              error instanceof Error
                ? error.message
                : "Unable to remove this item."
            );
          }
        })();
      }
    },
    [cart, token, refreshServerCart]
  );

  // Clear the active cart.
  const clearCart = useCallback(() => {
    const currentCart = cart;

    setCart(null);

    if (token && currentCart?.cartId) {
      const authToken = token;

      void (async () => {
        setCartError("");

        try {
          await apiRequest(`/carts/${currentCart.cartId}`, {
            method: "DELETE",
            token: authToken,
          });
        } catch (error) {
          setCartError(
            error instanceof Error
              ? error.message
              : "Unable to clear your account cart."
          );
        }
      })();
    }
  }, [cart, token]);

  // Dismiss the current cart error.
  const clearCartError = useCallback(() => {
    setCartError("");
  }, []);

  // Manually retry authenticated cart synchronization.
  const retryCartSync = useCallback(() => {
    if (!token) return;

    lastSuccessfulSyncToken.current = null;
    setCartError("");
    setSyncAttempt((current) => current + 1);
  }, [token]);

  const itemCount = useMemo(
    () =>
      cart?.items.reduce(
        (total, item) => total + item.quantity,
        0
      ) ?? 0,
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
      isSyncing,
      cartError,
      clearCartError,
      retryCartSync,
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
      isSyncing,
      cartError,
      clearCartError,
      retryCartSync,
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
