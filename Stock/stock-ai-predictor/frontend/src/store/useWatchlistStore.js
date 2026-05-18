import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useWatchlistStore = create(
  persist(
    (set) => ({
      watchlist: ['AAPL', 'MSFT', 'TSLA'],
      addStock: (symbol) => 
        set((state) => {
          if (state.watchlist.includes(symbol)) return state;
          return { watchlist: [...state.watchlist, symbol] };
        }),
      removeStock: (symbol) => 
        set((state) => ({
          watchlist: state.watchlist.filter((s) => s !== symbol),
        })),
    }),
    {
      name: 'stock-watchlist',
    }
  )
);
