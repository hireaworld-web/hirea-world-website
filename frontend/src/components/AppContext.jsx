"use client";

import { createContext, useContext, useEffect, useState } from "react";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [bag, setBag] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [comingSoonOpen, setComingSoonOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    try {
      const savedBag = localStorage.getItem("hirea_bag");
      const savedWish = localStorage.getItem("hirea_wishlist");
      if (savedBag) setBag(JSON.parse(savedBag));
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // ignore storage read error
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("hirea_bag", JSON.stringify(bag));
    } catch {
      // ignore
    }
  }, [bag]);

  useEffect(() => {
    try {
      localStorage.setItem("hirea_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const addToBag = (item) => {
    setBag((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) => (p.id === item.id ? { ...p, qty: p.qty + 1 } : p));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setBagOpen(true);
  };

  const removeFromBag = (id) => {
    setBag((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleWishlist = (item) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === item.id);
      if (exists) return prev.filter((p) => p.id !== item.id);
      return [...prev, item];
    });
  };

  return (
    <AppContext.Provider
      value={{
        bag,
        wishlist,
        bagOpen,
        setBagOpen,
        searchOpen,
        setSearchOpen,
        comingSoonOpen,
        setComingSoonOpen,
        contactOpen,
        setContactOpen,
        addToBag,
        removeFromBag,
        toggleWishlist,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

