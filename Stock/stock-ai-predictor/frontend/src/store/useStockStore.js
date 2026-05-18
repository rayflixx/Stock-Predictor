import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStockStore = create(
  persist(
    (set) => ({
      selectedSymbol: 'AAPL',
      watchlist: ['AAPL', 'RELIANCE.NS', 'HDFCBANK.NS', 'TCS.NS'],
      
      setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol.toUpperCase() }),
      
      addToWatchlist: (symbol) => 
        set((state) => ({
          watchlist: state.watchlist.includes(symbol.toUpperCase()) 
            ? state.watchlist 
            : [...state.watchlist, symbol.toUpperCase()]
        })),
        
      removeFromWatchlist: (symbol) =>
        set((state) => ({
          watchlist: state.watchlist.filter((s) => s !== symbol.toUpperCase())
        })),
        
      isDarkMode: true,
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
    }),
    {
      name: 'stock-store',
    }
  )
);

export default useStockStore;
