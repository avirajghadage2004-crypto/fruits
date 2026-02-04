
import React, { useState, useEffect } from 'react';
import { FRUITS } from './data/fruits';
import { Fruit, CartItem, RecipeRecommendation } from './types';
import FruitCard from './components/FruitCard';
import Cart from './components/Cart';
import { getFruitRecipe } from './services/geminiService';

const App: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [recipe, setRecipe] = useState<RecipeRecommendation | null>(null);
  const [isRecipeLoading, setIsRecipeLoading] = useState(false);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', ...new Set(FRUITS.map(f => f.category))];

  const filteredFruits = activeCategory === 'All' 
    ? FRUITS 
    : FRUITS.filter(f => f.category === activeCategory);

  const handleAddToCart = (fruit: Fruit) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === fruit.id);
      if (existing) {
        return prev.map(item => item.id === fruit.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...fruit, quantity: 1 }];
    });
    // On mobile, maybe don't auto-open cart if it's annoying, but here we'll keep it as user feedback
    if (cartItems.length === 0 && window.innerWidth > 768) setIsCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeCartItem = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const generateRecipe = async () => {
    if (cartItems.length === 0) return;
    setIsRecipeLoading(true);
    setIsCartOpen(false);
    try {
      const result = await getFruitRecipe(cartItems.map(i => i.name));
      setRecipe(result);
      setShowRecipeModal(true);
    } catch (err) {
      alert("Something went wrong generating your recipe.");
    } finally {
      setIsRecipeLoading(false);
    }
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Glassy Navigation */}
      <nav className="sticky top-0 z-40 bg-white/40 backdrop-blur-xl border-b border-white/30 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 md:px-8 h-20 md:h-24 flex justify-between items-center">
          <div className="flex items-center gap-2 md:gap-3 group cursor-pointer">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-600 rounded-xl md:rounded-2xl flex items-center justify-center text-white text-xl md:text-2xl shadow-lg shadow-emerald-200 group-active:rotate-12 transition-transform duration-500">
              <i className="fa-solid fa-leaf"></i>
            </div>
            <div className="flex flex-col">
              <span className="text-xl md:text-2xl font-bold tracking-tighter text-stone-900 leading-none">Zest & Bloom</span>
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-emerald-600 mt-1">Premium Retail</span>
            </div>
          </div>
          
          <div className="hidden lg:flex gap-10 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">
            {['Collections', 'Heritage', 'Subscriptions'].map(item => (
              <a key={item} href="#" className="hover:text-stone-900 transition-colors relative group/link">
                {item}
                <span className="absolute -bottom-2 left-0 w-0 h-0.5 bg-emerald-600 group-hover/link:w-full transition-all duration-300"></span>
              </a>
            ))}
          </div>

          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative p-3 bg-white/50 backdrop-blur-md rounded-2xl border border-white hover:bg-white/80 active:scale-90 transition-all shadow-sm"
          >
            <i className="fa-solid fa-bag-shopping text-lg md:text-xl text-stone-800"></i>
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-emerald-600 text-white text-[9px] md:text-[10px] w-5 h-5 md:w-6 md:h-6 flex items-center justify-center rounded-full font-bold shadow-xl border-2 border-white">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Hero Section - Optimized for Mobile */}
      <header className="relative pt-12 md:pt-16 pb-16 md:pb-24 px-6 md:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10 grid lg:grid-cols-2 gap-10 md:gap-16 items-center">
          <div className="animate-reveal text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-100/40 backdrop-blur-sm rounded-full text-[9px] md:text-[10px] font-bold text-emerald-700 uppercase tracking-widest mb-6 md:mb-8 border border-emerald-200">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              Peak Harvest 2024
            </div>
            <h1 className="text-5xl md:text-7xl lg:text-9xl font-bold text-stone-900 leading-[1] mb-6 md:mb-8 tracking-tighter">
              Boutique <br/>
              <span className="text-emerald-600 italic font-serif">Harvest</span>.
            </h1>
            <p className="text-base md:text-xl text-stone-500 mb-8 md:mb-12 leading-relaxed font-light max-w-lg mx-auto lg:mx-0">
              Curating the world’s most exquisite, hand-picked seasonal fruits directly from artisanal orchards.
            </p>
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 md:gap-5">
              <button className="bg-stone-900 text-white px-8 md:px-10 py-4 md:py-5 rounded-[1.5rem] md:rounded-[2rem] font-bold hover:shadow-2xl hover:bg-stone-800 active:scale-95 transition-all flex items-center justify-center gap-3 text-xs md:text-sm tracking-wide">
                Explore Gardens
                <i className="fa-solid fa-chevron-right text-[10px]"></i>
              </button>
              <button className="glass-panel text-stone-600 px-8 md:px-10 py-4 md:py-5 rounded-[1.5rem] md:rounded-[2rem] font-bold hover:bg-white/60 active:scale-95 transition-all text-xs md:text-sm tracking-wide border border-white flex justify-center">
                Our Heritage
              </button>
            </div>
          </div>
          
          <div className="relative animate-reveal delay-2 lg:delay-3 mt-8 lg:mt-0">
            <div className="animate-float relative">
              <img 
                src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&q=80&w=1200" 
                className="w-full h-[300px] md:h-[500px] lg:h-[600px] object-cover rounded-[40px] md:rounded-[60px] shadow-[0_30px_60px_rgba(0,0,0,0.08)] border-[6px] md:border-[12px] border-white/40 backdrop-blur-md" 
                alt="Seasonal Display" 
              />
              {/* Floating Badge - Hidden on very small screens to avoid clutter */}
              <div className="hidden sm:block absolute -bottom-6 -left-6 md:-bottom-10 md:-left-10 glass-panel p-5 md:p-8 rounded-[30px] md:rounded-[40px] shadow-2xl animate-float" style={{animationDelay: '-2s'}}>
                <div className="text-stone-400 text-[8px] md:text-[10px] font-bold uppercase tracking-widest mb-1">Authentic</div>
                <div className="text-xl md:text-3xl font-serif font-bold text-emerald-800">100% Organic <br/>Artisan Grown</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Grid Filter and Feed */}
      <section className="max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-24">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-12 md:mb-16 gap-8">
          <div className="animate-reveal text-center md:text-left">
            <h2 className="text-4xl md:text-5xl font-bold mb-3 md:mb-4 tracking-tight">The Summer Edit</h2>
            <p className="text-stone-400 font-medium text-sm md:text-base">Limited availability, infinite flavor.</p>
          </div>
          
          <div className="w-full md:w-auto flex glass-panel p-1.5 rounded-[1.5rem] md:rounded-[2rem] border border-white overflow-x-auto hide-scrollbar animate-reveal delay-1">
            <div className="flex min-w-full">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-6 md:px-8 py-2.5 md:py-3 rounded-[1.2rem] md:rounded-[1.5rem] text-[10px] md:text-[11px] font-bold tracking-[0.1em] uppercase transition-all duration-300 whitespace-nowrap ${activeCategory === cat ? 'bg-stone-900 text-white shadow-xl scale-105' : 'text-stone-400 hover:text-stone-900 hover:bg-white/40'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {filteredFruits.map((fruit, idx) => (
            <FruitCard key={fruit.id} fruit={fruit} onAddToCart={handleAddToCart} index={idx} />
          ))}
        </div>
      </section>

      {/* Cart Drawer */}
      <Cart 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        items={cartItems} 
        onUpdateQuantity={updateQuantity}
        onRemove={removeCartItem}
        onGetRecipe={generateRecipe}
      />

      {/* Recipe Modal */}
      {showRecipeModal && recipe && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/30 backdrop-blur-md transition-opacity duration-500" onClick={() => setShowRecipeModal(false)} />
          <div className="relative glass-panel w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2rem] md:rounded-[3rem] shadow-2xl animate-scaleIn border border-white/50 hide-scrollbar">
            <div className="p-8 md:p-12">
              <div className="flex justify-between items-start mb-8 md:mb-10">
                <div className="flex-1 pr-8">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500 text-white text-[8px] md:text-[10px] font-bold uppercase tracking-widest rounded-full mb-4 md:mb-6">
                    <i className="fa-solid fa-sparkles"></i>
                    AI Vision
                  </div>
                  <h2 className="text-3xl md:text-5xl font-bold text-stone-900 mb-4 leading-tight">{recipe.title}</h2>
                  <div className="flex flex-wrap gap-4 md:gap-6">
                     <div className="text-stone-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                      <i className="fa-solid fa-clock-rotate-left"></i>
                      {recipe.prepTime}
                    </div>
                    <div className="text-stone-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                      <i className="fa-solid fa-utensils"></i>
                      Gourmet
                    </div>
                  </div>
                </div>
                <button onClick={() => setShowRecipeModal(false)} className="w-10 h-10 md:w-12 md:h-12 bg-white/50 flex items-center justify-center rounded-full hover:bg-white active:scale-90 transition-all border border-white/50">
                  <i className="fa-solid fa-xmark text-lg"></i>
                </button>
              </div>

              <div className="grid md:grid-cols-12 gap-8 md:gap-12">
                <div className="md:col-span-5">
                  <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600 mb-6 md:mb-8 flex items-center gap-3">
                    <span className="w-6 h-px bg-emerald-200"></span>
                    Ingredients
                  </h4>
                  <ul className="space-y-4 md:space-y-6">
                    {recipe.ingredients.map((ing, i) => (
                      <li key={i} className="flex items-start gap-3 text-stone-600 text-xs md:text-sm font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0"></span>
                        {ing}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="md:col-span-7">
                  <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600 mb-6 md:mb-8 flex items-center gap-3">
                    <span className="w-6 h-px bg-emerald-200"></span>
                    Preparation
                  </h4>
                  <ol className="space-y-6 md:space-y-8">
                    {recipe.instructions.map((step, i) => (
                      <li key={i} className="relative pl-10 md:pl-12 text-stone-700 text-xs md:text-sm leading-relaxed font-medium">
                        <span className="absolute left-0 top-0 w-7 h-7 md:w-8 md:h-8 glass-panel border border-stone-100 flex items-center justify-center rounded-xl md:rounded-2xl text-[9px] font-bold text-stone-500">
                          {i + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-12 md:mt-16 pt-8 md:pt-12 border-t border-white/30 flex flex-col sm:flex-row justify-between items-center gap-6">
                <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest text-center sm:text-left italic">Crafted by Zest & Bloom Digital Sommelier</p>
                <button 
                  onClick={() => window.print()} 
                  className="w-full sm:w-auto bg-stone-900 text-white px-8 py-3 rounded-2xl text-[9px] font-bold uppercase tracking-widest hover:bg-stone-800 active:scale-95 transition-all shadow-lg"
                >
                  Save Recipe
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isRecipeLoading && (
        <div className="fixed inset-0 z-[100] bg-white/60 backdrop-blur-3xl flex flex-col items-center justify-center animate-fadeIn px-6 text-center">
          <div className="relative">
            <div className="w-20 h-20 md:w-24 md:h-24 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
               <i className="fa-solid fa-wand-magic-sparkles text-xl md:text-2xl text-emerald-600 animate-pulse"></i>
            </div>
          </div>
          <h3 className="text-2xl md:text-3xl font-bold text-stone-900 mt-8 mb-2">Curating Excellence</h3>
          <p className="text-stone-400 tracking-[0.3em] font-bold text-[9px] md:text-[10px] uppercase">Orchestrating your culinary inspiration...</p>
        </div>
      )}

      <footer className="max-w-7xl mx-auto px-8 py-16 md:py-20 border-t border-white/30 text-center">
         <div className="text-emerald-600 mb-6 text-2xl md:text-3xl">
           <i className="fa-solid fa-lemon"></i>
         </div>
         <p className="text-stone-400 text-[10px] font-bold uppercase tracking-widest px-4 leading-relaxed">&copy; 2024 Zest & Bloom Boutique. <br className="sm:hidden" />Ethically Sourced. Artfully Delivered.</p>
      </footer>

      {/* Floating Cart for Mobile */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 lg:hidden">
        <button 
          onClick={() => setIsCartOpen(true)}
          className={`bg-emerald-600 text-white px-8 py-4 rounded-full shadow-2xl flex items-center gap-3 font-bold transition-all duration-300 active:scale-95 ${totalItems > 0 ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`}
        >
          <i className="fa-solid fa-basket-shopping"></i>
          <span className="text-sm">View Basket ({totalItems})</span>
        </button>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95) translate3d(0, 10px, 0); }
          to { opacity: 1; transform: scale(1) translate3d(0, 0, 0); }
        }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        .animate-scaleIn { animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </div>
  );
};

export default App;
